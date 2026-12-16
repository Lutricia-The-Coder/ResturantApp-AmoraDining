import { Request, Response } from "express";

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cartService.js";

// Retrieve the logged-in customer's cart.
export const getCustomerCart = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const cart = await getCart(userId);

    res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve shopping cart.",
    });
  }
};

// Add an item to the cart.
export const addItemToCart = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const cartItem = await addCartItem(userId, req.body);

    res.status(201).json({
      success: true,
      message: "Item added to cart successfully.",
      cartItem,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to add item to cart.";

    res.status(400).json({
      success: false,
      message,
    });
  }
};

// Update a cart item.
export const editCartItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const cartItemId = req.params.id;

    if (typeof cartItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Cart item ID is required.",
      });
      return;
    }

    const cartItem = await updateCartItem(
      userId,
      cartItemId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully.",
      cartItem,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update cart item.";

    res.status(message === "Cart item not found." ? 404 : 400).json({
      success: false,
      message,
    });
  }
};

// Remove an item from the cart.
export const deleteCartItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const cartItemId = req.params.id;

    if (typeof cartItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Cart item ID is required.",
      });
      return;
    }

    await removeCartItem(userId, cartItemId);

    res.status(200).json({
      success: true,
      message: "Item removed from cart successfully.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to remove cart item.";

    res.status(message === "Cart item not found." ? 404 : 400).json({
      success: false,
      message,
    });
  }
};

// Clear the customer's cart.
export const emptyCustomerCart = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    await clearCart(userId);

    res.status(200).json({
      success: true,
      message: "Shopping cart cleared successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to clear shopping cart.",
    });
  }
};