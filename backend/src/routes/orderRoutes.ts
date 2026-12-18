
import { Router } from "express";
import {
  checkout,
  getMyOrders,
  getMyOrderById,
  verifyPayment,
  getAllCustomerOrders,
  paystackCallback,
} from "../controllers/orderController.js";
import {
  authenticateUser,
  authorizeAdmin,
} from "../middleware/authMiddleware.js";
const router = Router();

// Paystack returns here before the browser opens the installed app.
router.get("/payment/callback", paystackCallback);

// All order routes require authentication.
router.use(authenticateUser);

// Create an order from the customer's cart.
router.post("/checkout", authenticateUser, checkout);

// Verify payment for a specific order.
router.post("/verify-payment", authenticateUser, verifyPayment);

// Retrieve the customer's order history.
router.get("/", authenticateUser, getMyOrders);

// Admin-only: retrieve all customer orders.
router.get(
  "/admin/all",
  authenticateUser,
  authorizeAdmin,
  getAllCustomerOrders
);

// Retrieve one order by its ID.
router.get("/:id", authenticateUser, getMyOrderById);

export default router;
