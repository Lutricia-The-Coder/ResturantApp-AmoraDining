
import { Router } from "express";

import { authenticateUser } from "../middleware/authMiddleware.js";

import {
  getProfile,
  updateProfile,
  updatePayment,
} from "../controllers/profileController.js";

const router = Router();

// All profile routes require authentication.
router.use(authenticateUser);

// Retrieve the logged-in user's profile.
router.get("/", getProfile);

// Update personal profile information.
router.put("/", updateProfile);

// Update saved payment method details.
router.put("/payment-method", updatePayment);

export default router;