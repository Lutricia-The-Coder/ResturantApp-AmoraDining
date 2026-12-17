import pool from "../config/database.js";

import {
  AddCartItemInput,
  CartResponse,
  UpdateCartItemInput,
} from "../types/cartTypes.js";

// Get or create a customer's cart.
const getOrCreateCart = async (userId: string) => {
  const result = await pool.query(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id)
     DO UPDATE SET updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [userId]
  );

  return result.rows[0];
};

// Calculate the price of selected customisation options.
const calculateCustomizationPrice = async (
  foodItemId: string,
  customizations: Record<string, unknown>
): Promise<number> => {
  let additionalPrice = 0;

  const optionIds = Array.isArray(customizations.optionIds)
    ? customizations.optionIds.filter(
        (id): id is string => typeof id === "string"
      )
    : [];

  if (optionIds.length > 0) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(additional_price), 0) AS total
       FROM food_customization_options
       WHERE food_item_id = $1
       AND id = ANY($2::uuid[])
       AND is_available = TRUE`,
      [foodItemId, optionIds]
    );

    const returnedCount = await pool.query(
      `SELECT COUNT(*) AS count
       FROM food_customization_options
       WHERE food_item_id = $1
       AND id = ANY($2::uuid[])
       AND is_available = TRUE`,
      [foodItemId, optionIds]
    );

    if (Number(returnedCount.rows[0].count) !== optionIds.length) {
      throw new Error("One or more selected customisations are invalid.");
    }

    additionalPrice += Number(result.rows[0].total);
  }

  return additionalPrice;
};

// Retrieve a customer's cart.
export const getCart = async (
  userId: string
): Promise<CartResponse> => {
  const cart = await getOrCreateCart(userId);

  const result = await pool.query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.food_item_id,
       ci.quantity,
       ci.customizations,
       ci.unit_price,
       ci.created_at,
       fi.name AS food_name,
       fi.description,
       fi.image_url,
       fi.price,
       (ci.unit_price * ci.quantity) AS subtotal
     FROM cart_items ci
     JOIN food_items fi ON ci.food_item_id = fi.id
     WHERE ci.cart_id = $1
     ORDER BY ci.created_at DESC`,
    [cart.id]
  );

  const items = result.rows.map((item) => ({
    ...item,
    unit_price: Number(item.unit_price),
    price: Number(item.price),
    subtotal: Number(item.subtotal),
  }));

  const totalAmount = items.reduce(
    (total, item) => total + item.subtotal,
    0
  );

  return {
    id: cart.id,
    user_id: cart.user_id,
    items,
    total_amount: Number(totalAmount.toFixed(2)),
  };
};

// Add a food item to the cart.

// Add a food item to the cart.
export const addCartItem = async (
  userId: string,
  itemData: AddCartItemInput
) => {
  if (!Number.isInteger(itemData.quantity) || itemData.quantity <= 0) {
    throw new Error("Quantity must be a positive integer.");
  }

  const foodResult = await pool.query(
    `SELECT id, price
     FROM food_items
     WHERE id = $1 AND is_available = TRUE`,
    [itemData.food_item_id]
  );

  if (foodResult.rows.length === 0) {
    throw new Error("Food item not found or unavailable.");
  }

  const customizations = itemData.customizations ?? {};

  const additionalPrice = await calculateCustomizationPrice(
    itemData.food_item_id,
    customizations
  );

  const unitPrice =
    Number(foodResult.rows[0].price) + additionalPrice;

  const cart = await getOrCreateCart(userId);

  const existingItem = await pool.query(
    `SELECT id, quantity
     FROM cart_items
     WHERE cart_id = $1
       AND food_item_id = $2
       AND customizations = $3::jsonb
     LIMIT 1`,
    [
      cart.id,
      itemData.food_item_id,
      JSON.stringify(customizations),
    ]
  );

  if (existingItem.rows.length > 0) {
    const result = await pool.query(
      `UPDATE cart_items
       SET quantity = quantity + $1,
           unit_price = $2
       WHERE id = $3
       RETURNING *`,
      [
        itemData.quantity,
        unitPrice,
        existingItem.rows[0].id,
      ]
    );

    return result.rows[0];
  }

  const result = await pool.query(
    `INSERT INTO cart_items (
      cart_id,
      food_item_id,
      quantity,
      customizations,
      unit_price
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [
      cart.id,
      itemData.food_item_id,
      itemData.quantity,
      JSON.stringify(customizations),
      unitPrice,
    ]
  );

  return result.rows[0];
};

// Update a cart item's quantity or customisations.
export const updateCartItem = async (
  userId: string,
  cartItemId: string,
  itemData: UpdateCartItemInput
) => {
  const cart = await getOrCreateCart(userId);

  const existingItem = await pool.query(
    `SELECT ci.*, fi.price
     FROM cart_items ci
     JOIN food_items fi ON ci.food_item_id = fi.id
     WHERE ci.id = $1 AND ci.cart_id = $2`,
    [cartItemId, cart.id]
  );

  if (existingItem.rows.length === 0) {
    throw new Error("Cart item not found.");
  }

  const currentItem = existingItem.rows[0];

  const quantity = itemData.quantity ?? currentItem.quantity;

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive integer.");
  }

  const customizations =
    itemData.customizations ?? currentItem.customizations;

  const additionalPrice = await calculateCustomizationPrice(
    currentItem.food_item_id,
    customizations
  );

  const unitPrice =
    Number(currentItem.price) + additionalPrice;

  const result = await pool.query(
    `UPDATE cart_items
     SET quantity = $1,
         customizations = $2,
         unit_price = $3
     WHERE id = $4 AND cart_id = $5
     RETURNING *`,
    [
      quantity,
      JSON.stringify(customizations),
      unitPrice,
      cartItemId,
      cart.id,
    ]
  );

  return result.rows[0];
};

// Remove one item from the cart.
export const removeCartItem = async (
  userId: string,
  cartItemId: string
): Promise<void> => {
  const cart = await getOrCreateCart(userId);

  const result = await pool.query(
    `DELETE FROM cart_items
     WHERE id = $1 AND cart_id = $2
     RETURNING id`,
    [cartItemId, cart.id]
  );

  if (result.rows.length === 0) {
    throw new Error("Cart item not found.");
  }
};

// Clear all items from a customer's cart.
export const clearCart = async (
  userId: string
): Promise<void> => {
  const cart = await getOrCreateCart(userId);

  await pool.query(
    `DELETE FROM cart_items
     WHERE cart_id = $1`,
    [cart.id]
  );
};