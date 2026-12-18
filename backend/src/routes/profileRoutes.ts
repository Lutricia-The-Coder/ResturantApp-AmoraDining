
import { Router } from "express";

import { authenticateUser } from "../middleware/authMiddleware.js";

import {
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";

const router = Router();

// All profile routes require authentication.
router.use(authenticateUser);

// Retrieve the logged-in user's profile.
router.get("/", getProfile);

// Update personal profile information.
router.put("/", updateProfile);

export default router;
