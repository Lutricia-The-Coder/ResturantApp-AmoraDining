import { Router } from "express";

import {
  getCategories,
  getAllFoodItems,
  getCategoryFoodItems,
  getFoodItem,
  addFoodCategory,
  addFoodItem,
  editFoodItem,
  removeFoodItem,
    getAllAdminFoodItemsController,
} from "../controllers/foodController.js";

import {
  authenticateUser,
  authorizeAdmin,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes: customers can browse the menu without logging in.
router.get("/categories", getCategories);
router.get("/items", getAllFoodItems);
// Admin-only route: retrieve all food items, including unavailable items.
router.get(
  "/admin/items",
  authenticateUser,
  authorizeAdmin,
  getAllAdminFoodItemsController
);
router.get("/categories/:categoryId/items", getCategoryFoodItems);
router.get("/items/:id", getFoodItem);

// Admin-only routes: authentication and admin authorization required.
router.post(
  "/categories",
  authenticateUser,
  authorizeAdmin,
  addFoodCategory
);

router.post(
  "/items",
  authenticateUser,
  authorizeAdmin,
  addFoodItem
);

router.put(
  "/items/:id",
  authenticateUser,
  authorizeAdmin,
  editFoodItem
);

router.delete(
  "/items/:id",
  authenticateUser,
  authorizeAdmin,
  removeFoodItem
);

export default router;