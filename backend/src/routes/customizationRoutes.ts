import { Router } from "express";

import {
  getFoodCustomizations,
  addFoodCustomization,
  editFoodCustomization,
  getFoodOptionalIngredients,
  addFoodOptionalIngredient,
} from "../controllers/customizationController.js";

import {
  authenticateUser,
  authorizeAdmin,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes: customers can view customisation options.
router.get(
  "/:foodItemId/options",
  getFoodCustomizations
);

router.get(
  "/:foodItemId/ingredients",
  getFoodOptionalIngredients
);

// Admin-only routes: manage customisation options.
router.post(
  "/options",
  authenticateUser,
  authorizeAdmin,
  addFoodCustomization
);

router.put(
  "/options/:id",
  authenticateUser,
  authorizeAdmin,
  editFoodCustomization
);

// Admin-only route: add optional ingredients.
router.post(
  "/ingredients",
  authenticateUser,
  authorizeAdmin,
  addFoodOptionalIngredient
);

export default router;