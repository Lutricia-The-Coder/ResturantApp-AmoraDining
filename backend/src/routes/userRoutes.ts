
import { Router } from "express";
import { Request, Response } from "express";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = Router();

// Get the currently authenticated user's information.
router.get(
  "/me",
  authenticateUser,
  (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully.",
      user: req.user,
    });
  }
);

export default router;
