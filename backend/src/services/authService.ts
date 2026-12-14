
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";

import {
  RegisterUserInput,
  LoginUserInput,
  UserProfile,
  AuthTokenPayload,
} from "../types/authTypes.js";

// Get the JWT secret from the environment variables.
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing from the .env file.");
  }

  return secret;
};

// Generate an authentication token.
const generateToken = (user: UserProfile): string => {
  const payload: AuthTokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: "1d",
  });
};

// Register a new customer.
export const registerUser = async (
  userData: RegisterUserInput
): Promise<{ user: UserProfile; token: string }> => {
  const {
    name,
    surname,
    email,
    password,
    contact_number,
    address,
  } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  // Check whether the email is already registered.
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail]
  );

  if (existingUser.rows.length > 0) {
    throw new Error("An account with this email already exists.");
  }

  // Hash the password before saving it.
  const passwordHash = await bcrypt.hash(password, 10);

  // Insert the new user into the database.
  const result = await pool.query(
    `INSERT INTO users
      (name, surname, email, password_hash, contact_number, address)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, surname, email, contact_number, address, role`,
    [
      name.trim(),
      surname.trim(),
      normalizedEmail,
      passwordHash,
      contact_number.trim(),
      address.trim(),
    ]
  );

  const user: UserProfile = result.rows[0];

  const token = generateToken(user);

  return { user, token };
};

// Log in an existing customer.
export const loginUser = async (
  loginData: LoginUserInput
): Promise<{ user: UserProfile; token: string }> => {
  const normalizedEmail = loginData.email.trim().toLowerCase();

  // Find the user by email.
  const result = await pool.query(
    `SELECT id, name, surname, email, password_hash,
            contact_number, address, role
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  if (result.rows.length === 0) {
    throw new Error("Invalid email or password.");
  }

  const databaseUser = result.rows[0];

  // Compare the entered password with the stored password hash.
  const passwordMatches = await bcrypt.compare(
    loginData.password,
    databaseUser.password_hash
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password.");
  }

  // Create a profile without exposing the password hash.
  const user: UserProfile = {
    id: databaseUser.id,
    name: databaseUser.name,
    surname: databaseUser.surname,
    email: databaseUser.email,
    contact_number: databaseUser.contact_number,
    address: databaseUser.address,
    role: databaseUser.role,
  };

  const token = generateToken(user);

  return { user, token };
};
