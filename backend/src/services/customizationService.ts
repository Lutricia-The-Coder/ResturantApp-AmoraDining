import pool from "../config/database.js";

import {
  FoodCustomizationOption,
  CreateCustomizationOptionInput,
  UpdateCustomizationOptionInput,
  OptionalIngredient,
  CreateOptionalIngredientInput,
} from "../types/customizationTypes.js";

// Retrieve all available customisation options for a food item.
export const getCustomizationOptions = async (
  foodItemId: string
): Promise<FoodCustomizationOption[]> => {
  const result = await pool.query(
    `SELECT * FROM food_customization_options
     WHERE food_item_id = $1 AND is_available = TRUE
     ORDER BY option_type, name`,
    [foodItemId]
  );

  return result.rows;
};

// Create a customisation option.
export const createCustomizationOption = async (
  optionData: CreateCustomizationOptionInput
): Promise<FoodCustomizationOption> => {
  const result = await pool.query(
    `INSERT INTO food_customization_options (
      food_item_id,
      name,
      description,
      option_type,
      additional_price
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [
      optionData.food_item_id,
      optionData.name,
      optionData.description ?? null,
      optionData.option_type,
      optionData.additional_price,
    ]
  );

  return result.rows[0] as FoodCustomizationOption;
};

// Update a customisation option.
export const updateCustomizationOption = async (
  optionId: string,
  optionData: UpdateCustomizationOptionInput
): Promise<FoodCustomizationOption> => {
  const fields: string[] = [];
  const values: unknown[] = [];
  let parameterIndex = 1;

  Object.entries(optionData).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = $${parameterIndex}`);
      values.push(value);
      parameterIndex++;
    }
  });

  if (fields.length === 0) {
    throw new Error("No fields provided for update.");
  }

  values.push(optionId);

  const result = await pool.query(
    `UPDATE food_customization_options
     SET ${fields.join(", ")}
     WHERE id = $${parameterIndex}
     RETURNING *`,
    values
  );

  if (result.rows.length === 0) {
    throw new Error("Customisation option not found.");
  }

  return result.rows[0] as FoodCustomizationOption;
};

// Retrieve optional ingredients for a food item.
export const getOptionalIngredients = async (
  foodItemId: string
): Promise<OptionalIngredient[]> => {
  const result = await pool.query(
    `SELECT * FROM optional_ingredients
     WHERE food_item_id = $1
     ORDER BY name`,
    [foodItemId]
  );

  return result.rows;
};

// Create an optional ingredient.
export const createOptionalIngredient = async (
  ingredientData: CreateOptionalIngredientInput
): Promise<OptionalIngredient> => {
  const result = await pool.query(
    `INSERT INTO optional_ingredients (
      food_item_id,
      name
    )
    VALUES ($1, $2)
    RETURNING *`,
    [
      ingredientData.food_item_id,
      ingredientData.name,
    ]
  );

  return result.rows[0] as OptionalIngredient;
};