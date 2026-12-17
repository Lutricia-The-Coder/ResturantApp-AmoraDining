
import pool from "../config/database.js";

import {
  FoodCategory,
  FoodItem,
  CreateFoodCategoryInput,
  CreateFoodItemInput,
  UpdateFoodItemInput,
} from "../types/foodTypes.js";

// Retrieve all food categories.
export const getFoodCategories = async (): Promise<FoodCategory[]> => {
  const result = await pool.query(
    `SELECT id, restaurant_id, name, description, created_at
     FROM food_categories
     ORDER BY name ASC`
  );

  return result.rows as FoodCategory[];
};

// Retrieve all available food items.
export const getFoodItems = async (): Promise<FoodItem[]> => {
  const result = await pool.query(
    `SELECT *
     FROM food_items
     WHERE is_available = TRUE
     ORDER BY name ASC`
  );

  return result.rows as FoodItem[];
};


// Retrieve all food items for the admin dashboard.
export const getAllAdminFoodItems = async (): Promise<FoodItem[]> => {
  const result = await pool.query(
    `SELECT *
     FROM food_items
     ORDER BY name ASC`
  );

  return result.rows as FoodItem[];
};

// Retrieve food items belonging to a category.
export const getFoodItemsByCategory = async (
  categoryId: string
): Promise<FoodItem[]> => {
  const result = await pool.query(
    `SELECT *
     FROM food_items
     WHERE category_id = $1
       AND is_available = TRUE
     ORDER BY name ASC`,
    [categoryId]
  );

  return result.rows as FoodItem[];
};

// Retrieve an individual food item.
export const getFoodItemById = async (
  foodItemId: string
): Promise<FoodItem> => {
  const result = await pool.query(
    "SELECT * FROM food_items WHERE id = $1",
    [foodItemId]
  );

  if (result.rows.length === 0) {
    throw new Error("Food item not found.");
  }

  return result.rows[0] as FoodItem;
};

// Create a new food category.
export const createFoodCategory = async (
  categoryData: CreateFoodCategoryInput
): Promise<FoodCategory> => {
  const result = await pool.query(
    `INSERT INTO food_categories
      (restaurant_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [
      categoryData.restaurant_id ?? null,
      categoryData.name.trim(),
      categoryData.description?.trim() ?? null,
    ]
  );

  return result.rows[0] as FoodCategory;
};

// Create a new food item.
export const createFoodItem = async (
  foodData: CreateFoodItemInput
): Promise<FoodItem> => {
  const result = await pool.query(
    `INSERT INTO food_items
      (restaurant_id, category_id, name, description,
       ingredients, price, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      foodData.restaurant_id,
      foodData.category_id,
      foodData.name.trim(),
      foodData.description.trim(),
      foodData.ingredients.trim(),
      foodData.price,
      foodData.image_url ?? null,
    ]
  );

  return result.rows[0] as FoodItem;
};

// Update an existing food item.
export const updateFoodItem = async (
  foodItemId: string,
  foodData: UpdateFoodItemInput
): Promise<FoodItem> => {
  const fields = Object.keys(foodData) as (keyof UpdateFoodItemInput)[];

  if (fields.length === 0) {
    throw new Error("At least one field must be provided.");
  }

  const values: unknown[] = [];
  const updates = fields.map((field, index) => {
    values.push(
      typeof foodData[field] === "string"
        ? (foodData[field] as string).trim()
        : foodData[field]
    );

    return `${field} = $${index + 1}`;
  });

  values.push(foodItemId);

  const result = await pool.query(
    `UPDATE food_items
     SET ${updates.join(", ")},
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  if (result.rows.length === 0) {
    throw new Error("Food item not found.");
  }

  return result.rows[0] as FoodItem;
};

// Delete a food item.
export const deleteFoodItem = async (
  foodItemId: string
): Promise<void> => {
  const result = await pool.query(
    "DELETE FROM food_items WHERE id = $1",
    [foodItemId]
  );

  if (result.rowCount === 0) {
    throw new Error("Food item not found.");
  }
};
