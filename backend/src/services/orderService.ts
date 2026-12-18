
import pool from "../config/database.js";
import type { PoolClient } from "pg";
import type {CreateOrderInput,OrderResponse, OrderItemResponse, AdminOrderResponse} from "../types/orderTypes.js";
import { initializePaystackPayment } from "./paystackService.js";
import { verifyPaystackPayment } from "./paystackService.js";

export const createOrder = async (
  userId: string,
  orderData: CreateOrderInput
) => {
  const client: PoolClient = await pool.connect();

  let order: any;
  let orderItems: OrderItemResponse[] = [];
  let customerEmail = "";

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

    // Get the customer's email.
    const customerResult = await client.query(
      `SELECT email FROM users WHERE id = $1`,
      [userId]
    );

    if (customerResult.rows.length === 0) {
      throw new Error("Customer account not found.");
    }

    customerEmail = customerResult.rows[0].email;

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

    // Calculate the order total.
    const totalAmount = cartItemsResult.rows.reduce(
      (total, item) =>
        total + Number(item.unit_price) * Number(item.quantity),
      0
    );

    // Create the order with payment still pending.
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
       VALUES ($1, $2, $3, $4, 'pending', 'pending', NULL, NULL, NULL)
       RETURNING *`,
      [
        userId,
        restaurantIds[0],
        orderData.delivery_address,
        totalAmount,
      ]
    );

    order = orderResult.rows[0];

    // Save each food item in the order.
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

    // Save the pending order without clearing the cart.
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  // Initialise payment after the order has been saved.
  
  // Initialise payment after the order has been saved.
  try {
    const payment = await initializePaystackPayment(
      customerEmail,
      Number(order.total_amount),
      order.id
    );

    // Save the Paystack transaction reference.
    const updatedOrderResult = await pool.query(
      `UPDATE orders
       SET payment_reference = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [payment.reference, order.id, userId]
    );

    const updatedOrder = updatedOrderResult.rows[0];

    if (!updatedOrder) {
      throw new Error("Unable to save the payment reference.");
    }

    return {
      ...updatedOrder,
      total_amount: Number(updatedOrder.total_amount),
      items: orderItems,
      authorization_url: payment.authorization_url,
      access_code: payment.access_code,
      reference: payment.reference,
    };
  } catch (error) {
    // Keep the cart, but mark the order's payment as failed.
    await pool.query(
      `UPDATE orders
       SET payment_status = 'failed',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2`,
      [order.id, userId]
    );

    throw error;
  }

}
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

export const verifyCustomerPayment = async (
  userId: string,
  reference: string
) => {
  // Find the order belonging to this customer.
  const orderResult = await pool.query(
    `SELECT * FROM orders
     WHERE payment_reference = $1 AND user_id = $2`,
    [reference, userId]
  );

  if (orderResult.rows.length === 0) {
    throw new Error("Order or payment reference not found.");
  }

  const order = orderResult.rows[0];

  // Avoid verifying an order that has already been paid.
  if (order.payment_status === "paid") {
    return {
      success: true,
      message: "This order has already been paid.",
      orderId: order.id,
      paymentStatus: "paid",
    };
  }

  // Verify the transaction directly with Paystack.
  const payment = await verifyPaystackPayment(reference);

  // Confirm that the payment details match the order.
  if (
    payment.reference !== reference ||
    Number(payment.amount) !==
      Math.round(Number(order.total_amount) * 100) ||
    payment.currency !== "ZAR"
  ) {
    throw new Error("Payment details could not be verified.");
  }

  if (["abandoned", "cancelled", "canceled"].includes(payment.status)) {
    await pool.query(
      `UPDATE orders
       SET payment_status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2 AND payment_status <> 'paid'`,
      [order.id, userId]
    );

    return {
      success: false,
      message: "Payment was cancelled.",
      orderId: order.id,
      paymentStatus: "cancelled",
    };
  }

  // Handle a successful payment.
  if (payment.status === "success") {
    const cardBrand = payment.authorization?.card_type ?? null;

    const cardLastFour =
      payment.authorization?.last4 &&
      /^\d{4}$/.test(payment.authorization.last4)
        ? payment.authorization.last4
        : null;

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Save the successful payment and masked card details.
      await client.query(
        `UPDATE orders
         SET payment_status = 'paid',
             order_status = 'confirmed',
             card_brand = $1,
             card_last_four = $2,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3 AND user_id = $4`,
        [cardBrand, cardLastFour, order.id, userId]
      );

      // Update the customer's saved card display details.
      // Keep existing details if Paystack does not return card information.
      await client.query(
        `UPDATE users
         SET card_brand = COALESCE($1, card_brand),
             card_last_four = COALESCE($2, card_last_four),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3`,
        [cardBrand, cardLastFour, userId]
      );

      // Clear the customer's cart only after successful payment.
      await client.query(
        `DELETE FROM cart_items
         WHERE cart_id = (
           SELECT id FROM carts WHERE user_id = $1
         )`,
        [userId]
      );

      await client.query("COMMIT");

      return {
        success: true,
        message: "Payment successful. Your order is confirmed.",
        orderId: order.id,
        paymentStatus: "paid",
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Any non-successful Paystack result is treated as a failed payment.
  await pool.query(
    `UPDATE orders
     SET payment_status = 'failed',
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 AND user_id = $2 AND payment_status <> 'paid'`,
    [order.id, userId]
  );

  return {
    success: false,
    message: "Payment was unsuccessful. Please try again.",
    orderId: order.id,
    paymentStatus: "failed",
  };
};
// Retrieve all orders for the admin dashboard.
export const getAllOrders = async (): Promise<AdminOrderResponse[]> => {
  const ordersResult = await pool.query(
    `SELECT
       o.*,
       u.name AS customer_name,
       u.surname AS customer_surname,
       u.email AS customer_email
     FROM orders o
     INNER JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`
  );

  const orders: AdminOrderResponse[] = [];

  for (const order of ordersResult.rows) {
    const itemsResult = await pool.query(
      `SELECT *
       FROM order_items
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