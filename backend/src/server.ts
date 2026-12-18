
import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDatabase } from "./config/database.js";
import { createDatabaseSchema } from "./config/databaseSchema.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import customizationRoutes from "./routes/customizationRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import restaurantRoutes from './routes/restaurantRoutes.js';

// Load environment variables
dotenv.config();

// Create the Express application
const app = express();

// Set the server port
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes.
app.use("/api/auth", authRoutes);

// Protected user routes.
app.use("/api/users", userRoutes);

// Customer profile routes.
app.use("/api/profile", profileRoutes);

// Food routes.
app.use("/api/food", foodRoutes);

// Customization routes.
app.use("/api/customizations", customizationRoutes);

// Cart routes.
app.use("/api/cart", cartRoutes);

//order routes
app.use("/api/orders", orderRoutes);

// Restaurant routes
app.use('/api/restaurants', restaurantRoutes);

// Welcome route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Amora Dining API!",
  });
});

// Paystack production payment return.
app.get("/api/payment/return", (req: Request, res: Response) => {
  const reference =
    typeof req.query.reference === "string"
      ? req.query.reference
      : typeof req.query.trxref === "string"
        ? req.query.trxref
        : null;

  if (!reference) {
    res.status(400).send("Payment reference is missing.");
    return;
  }

  res.redirect(
    302,
    `amoradining://payment-return?reference=${encodeURIComponent(reference)}`
  );
});
// Health check route
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Amora Dining API is running.",
  });
});

// Start the server
const startServer = async (): Promise<void> => {
  try {
    // Connect to Neon PostgreSQL
    await connectDatabase();

    // Create database tables
    await createDatabaseSchema();

    // Start Express
    app.listen(PORT, () => {
      console.log(
        `Amora Dining API running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Unable to start Amora Dining API:", error);
    process.exit(1);
  }
};

startServer();
