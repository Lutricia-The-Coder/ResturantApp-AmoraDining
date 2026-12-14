
import { Request, Response } from "express";

import {
  getUserProfile,
  updateUserProfile,
  updatePaymentMethod,
} from "../services/profileService.js";

// Get the logged-in user's profile.
export const getProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await getUserProfile(req.user!.userId);

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to retrieve profile.";

    res.status(404).json({
      success: false,
      message,
    });
  }
};

// Update personal profile information.
export const updateProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await updateUserProfile(
      req.user!.userId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update profile.";

    const statusCode = message.includes("duplicate key") ? 409 : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// Update saved payment method information.
export const updatePayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await updatePaymentMethod(
      req.user!.userId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Payment method updated successfully.",
      user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update payment method.";

    res.status(400).json({
      success: false,
      message,
    });
  }
};
