
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import { AuthTokenPayload } from "../types/authTypes.js";

// Add authenticated user information to Express requests.
declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

// Verify the JWT secret.
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing from the .env file.");
  }

  return secret;
};

// Check whether the user has a valid authentication token.
export const authenticateUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    const decoded = jwt.verify(
      token,
      getJwtSecret()
    ) as AuthTokenPayload;

    req.user = decoded;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

// Allow access only to administrators.
export const authorizeAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Please log in to continue.",
    });
    return;
  }

  try {
    const result = await pool.query<{ role: AuthTokenPayload["role"] }>(
      "SELECT role FROM users WHERE id = $1",
      [req.user.userId]
    );

    const currentUser = result.rows[0];
    if (!currentUser) {
      res.status(401).json({
        success: false,
        message: "The account for this session no longer exists.",
      });
      return;
    }

    const currentRole = currentUser.role;
    req.user.role = currentRole;

    if (currentRole !== "admin") {
      res.status(403).json({
        success: false,
        message: "Access denied. Administrators only.",
      });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};
