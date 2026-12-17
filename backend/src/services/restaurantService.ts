
import pool from '../config/database.js';

import type {
  Restaurant,
  UpdateRestaurantInput,
} from '../types/restaurantTypes.js';

// Retrieve restaurant information.
export const getRestaurant = async (): Promise<Restaurant | null> => {
  const result = await pool.query(
    `SELECT *
     FROM restaurants
     ORDER BY created_at ASC
     LIMIT 1`
  );

  return result.rows[0] || null;
};

// Update restaurant information.
export const updateRestaurant = async (
  restaurantData: UpdateRestaurantInput
): Promise<Restaurant | null> => {
  const result = await pool.query(
    `UPDATE restaurants
     SET
       name = $1,
       description = $2,
       address = $3,
       contact_number = $4,
       email = $5,
       image_url = $6,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = (
       SELECT id
       FROM restaurants
       ORDER BY created_at ASC
       LIMIT 1
     )
     RETURNING *`,
    [
      restaurantData.name,
      restaurantData.description,
      restaurantData.address,
      restaurantData.contact_number,
      restaurantData.email,
      restaurantData.image_url,
    ]
  );

  return result.rows[0] || null;
};
