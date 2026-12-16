
import { Pool } from "pg";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Check whether the database connection string exists
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from the .env file.");
}

// Create a PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Check the database connection
export const connectDatabase = async (): Promise<void> => {
  try {
    const client = await pool.connect();

    console.log("Connected to Neon PostgreSQL successfully!");

    client.release();
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};

// Export the pool for database queries
export default pool;
