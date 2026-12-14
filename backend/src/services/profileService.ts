
import pool from "../config/database.js";

import {
  UpdateProfileInput,
  UpdatePaymentMethodInput,
  UserProfileResponse,
} from "../types/profileTypes.js";

// Retrieve a user's profile.
export const getUserProfile = async (
  userId: string
): Promise<UserProfileResponse> => {
  const result = await pool.query(
    `SELECT id, name, surname, email, contact_number,
            address, role, card_brand, card_last_four, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error("User profile not found.");
  }

  return result.rows[0] as UserProfileResponse;
};

// Update a user's personal information.
export const updateUserProfile = async (
  userId: string,
  profileData: UpdateProfileInput
): Promise<UserProfileResponse> => {
  const {
    name,
    surname,
    email,
    contact_number,
    address,
  } = profileData;

  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         surname = $2,
         email = $3,
         contact_number = $4,
         address = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING id, name, surname, email, contact_number,
               address, role, card_brand, card_last_four, created_at`,
    [
      name.trim(),
      surname.trim(),
      normalizedEmail,
      contact_number.trim(),
      address.trim(),
      userId,
    ]
  );

  if (result.rows.length === 0) {
    throw new Error("User profile not found.");
  }

  return result.rows[0] as UserProfileResponse;
};

// Update a user's saved payment method reference.
export const updatePaymentMethod = async (
  userId: string,
  paymentData: UpdatePaymentMethodInput
): Promise<UserProfileResponse> => {
  const {
    card_brand,
    card_last_four,
    payment_method_reference,
  } = paymentData;

  if (!/^\d{4}$/.test(card_last_four)) {
    throw new Error("Card last four digits must contain exactly four numbers.");
  }

  if (!payment_method_reference.trim()) {
    throw new Error("A valid payment method reference is required.");
  }

  const result = await pool.query(
    `UPDATE users
     SET card_brand = $1,
         card_last_four = $2,
         payment_method_reference = $3,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING id, name, surname, email, contact_number,
               address, role, card_brand, card_last_four, created_at`,
    [
      card_brand.trim(),
      card_last_four,
      payment_method_reference.trim(),
      userId,
    ]
  );

  if (result.rows.length === 0) {
    throw new Error("User profile not found.");
  }

  return result.rows[0] as UserProfileResponse;
};
