
import { Request, Response } from "express";
import {
  registerUser,
  loginUser,
} from "../services/authService.js";

// Register a new user.
export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { user, token } = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user,
      token,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed.";

    const statusCode = message.includes("already exists") ? 409 : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// Log in an existing user.

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { user, token } = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user,
      token,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Login failed.";

    const statusCode =
      message === "Invalid email or password." ? 401 : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
