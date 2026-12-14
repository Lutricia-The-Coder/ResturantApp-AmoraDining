
import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Create the Express application
const app = express();

// Set the server port
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Amora Dining API!",
  });
});

// Health check route
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Amora Dining API is running.",
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Amora Dining API running on http://localhost:${PORT}`);
});
