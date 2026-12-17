import { Router } from 'express';

import {
  getRestaurantInfo,
  updateRestaurantInfo,
} from '../controllers/restaurantController.js';

import {
  authenticateUser,
  authorizeAdmin,
} from '../middleware/authMiddleware.js';

const router = Router();

// Retrieve restaurant information.
router.get('/', getRestaurantInfo);

// Update restaurant information (admin only).
router.put(
  '/',
  authenticateUser,
  authorizeAdmin,
  updateRestaurantInfo
);

export default router;