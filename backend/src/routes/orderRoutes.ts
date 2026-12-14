
import { Router } from "express";
import {
  checkout,
  getMyOrders,
  getMyOrderById,
} from "../controllers/orderController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = Router();

// All order routes require authentication.
router.use(authenticateUser);

// Create an order from the customer's cart.
router.post("/checkout", checkout);

// Retrieve the customer's order history.
router.get("/", getMyOrders);

// Retrieve one order by its ID.
router.get("/:id", getMyOrderById);

export default router;
