import { Router } from "express";

import {
  getCustomerCart,
  addItemToCart,
  editCartItem,
  deleteCartItem,
  emptyCustomerCart,
} from "../controllers/cartController.js";

import { authenticateUser } from "../middleware/authMiddleware.js";

const router = Router();

// All cart routes require an authenticated customer.
router.use(authenticateUser);

// Retrieve the customer's cart.
router.get("/", getCustomerCart);

// Add an item to the cart.
router.post("/items", addItemToCart);

// Update an item in the cart.
router.put("/items/:id", editCartItem);

// Remove an item from the cart.
router.delete("/items/:id", deleteCartItem);

// Clear the entire cart.
router.delete("/clear", emptyCustomerCart);

export default router;