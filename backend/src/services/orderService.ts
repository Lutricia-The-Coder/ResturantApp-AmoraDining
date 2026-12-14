
import pool from "../config/database.js";
import type { PoolClient } from "pg";
import type {
  CreateOrderInput,
  OrderResponse,
  OrderItemResponse,
} from "../types/orderTypes.js";

export const createOrder = async (
  userId: string,
  orderData: CreateOrderInput
): Promise<OrderResponse> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get the customer's cart.
    const cartResult = await client.query(
      `SELECT id FROM carts WHERE user_id = $1`,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      throw new Error("Your cart is empty.");
    }

    const cartId = cartResult.rows[0].id;

    // Get cart items and current food item details.
    const cartItemsResult = await client.query(
      `SELECT
         ci.food_item_id,
         ci.quantity,
         ci.customizations,
         ci.unit_price,
         fi.name AS food_name,
         fi.restaurant_id
       FROM cart_items ci
       INNER JOIN food_items fi ON ci.food_item_id = fi.id
       WHERE ci.cart_id = $1 AND fi.is_available = TRUE
       FOR UPDATE OF ci`,
      [cartId]
    );

    if (cartItemsResult.rows.length === 0) {
      throw new Error("Your cart has no available items.");
    }

    // Ensure all items belong to the same restaurant.
    const restaurantIds = [
      ...new Set(
        cartItemsResult.rows.map(
          (item) => item.restaurant_id as string | null
        )
      ),
    ];

    if (restaurantIds.length !== 1 || !restaurantIds[0]) {
      throw new Error(
        "Your cart must contain items from one restaurant."
      );
    }

    // Calculate the total using the stored cart unit prices.
    const totalAmount = cartItemsResult.rows.reduce(
      (total, item) =>
        total + Number(item.unit_price) * Number(item.quantity),
      0
    );

    // Get the customer's saved payment method.
    const paymentResult = await client.query(
      `SELECT card_brand, card_last_four, payment_method_reference
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (paymentResult.rows.length === 0) {
      throw new Error("Customer account not found.");
    }

    const paymentMethod = paymentResult.rows[0];

    if (
      !paymentMethod.payment_method_reference ||
      paymentMethod.payment_method_reference !==
        orderData.payment_method_reference
    ) {
      throw new Error("Invalid payment method.");
    }

    // Create the order.
    const orderResult = await client.query(
      `INSERT INTO orders (
         user_id,
         restaurant_id,
         delivery_address,
         total_amount,
         order_status,
         payment_status,
         payment_reference,
         card_brand,
         card_last_four
       )
       VALUES ($1, $2, $3, $4, 'pending', 'pending', $5, $6, $7)
       RETURNING *`,
      [
        userId,
        restaurantIds[0],
        orderData.delivery_address,
        totalAmount,
        orderData.payment_method_reference,
        paymentMethod.card_brand,
        paymentMethod.card_last_four,
      ]
    );

    const order = orderResult.rows[0];

    // Save each food item in the order.
    const orderItems: OrderItemResponse[] = [];

    for (const item of cartItemsResult.rows) {
      const itemResult = await client.query(
        `INSERT INTO order_items (
           order_id,
           food_item_id,
           food_name,
           quantity,
           unit_price,
           customizations
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          order.id,
          item.food_item_id,
          item.food_name,
          item.quantity,
          item.unit_price,
          JSON.stringify(item.customizations ?? {}),
        ]
      );

      const savedItem = itemResult.rows[0];

      orderItems.push({
        ...savedItem,
        unit_price: Number(savedItem.unit_price),
        subtotal:
          Number(savedItem.unit_price) *
          Number(savedItem.quantity),
      });
    }

    // Clear the cart after successfully saving the order.
    await client.query(
      `DELETE FROM cart_items WHERE cart_id = $1`,
      [cartId]
    );

    await client.query("COMMIT");

    return {
      ...order,
      total_amount: Number(order.total_amount),
      items: orderItems,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getCustomerOrders = async (
  userId: string
): Promise<OrderResponse[]> => {
  const ordersResult = await pool.query(
    `SELECT * FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  const orders: OrderResponse[] = [];

  for (const order of ordersResult.rows) {
    const itemsResult = await pool.query(
      `SELECT * FROM order_items
       WHERE order_id = $1
       ORDER BY id`,
      [order.id]
    );

    const items: OrderItemResponse[] = itemsResult.rows.map(
      (item) => ({
        ...item,
        unit_price: Number(item.unit_price),
        subtotal:
          Number(item.unit_price) * Number(item.quantity),
      })
    );

    orders.push({
      ...order,
      total_amount: Number(order.total_amount),
      items,
    });
  }

  return orders;
};

export const getCustomerOrderById = async (
  userId: string,
  orderId: string
): Promise<OrderResponse | null> => {
  const orderResult = await pool.query(
    `SELECT * FROM orders
     WHERE id = $1 AND user_id = $2`,
    [orderId, userId]
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const order = orderResult.rows[0];

  const itemsResult = await pool.query(
    `SELECT * FROM order_items
     WHERE order_id = $1
     ORDER BY id`,
    [orderId]
  );

  const items: OrderItemResponse[] = itemsResult.rows.map(
    (item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      subtotal:
        Number(item.unit_price) * Number(item.quantity),
    })
  );

  return {
    ...order,
    total_amount: Number(order.total_amount),
    items,
  };
};