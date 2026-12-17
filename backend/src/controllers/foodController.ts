
import { Request, Response } from "express";

import {
  getFoodCategories,
  getFoodItems,
  getFoodItemsByCategory,
  getFoodItemById,
  createFoodCategory,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
    getAllAdminFoodItems,
} from "../services/foodService.js";

// Retrieve all food categories.
export const getCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const categories = await getFoodCategories();

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve food categories.",
    });
  }
};

// Retrieve all available food items.
export const getAllFoodItems = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItems = await getFoodItems();

    res.status(200).json({
      success: true,
      foodItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve food items.",
    });
  }
};

// Retrieve all food items for the admin dashboard.
export const getAllAdminFoodItemsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItems = await getAllAdminFoodItems();

    res.status(200).json({
      success: true,
      foodItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve admin food items.",
    });
  }
};


// Retrieve food items by category.
export const getCategoryFoodItems = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
   const categoryId = req.params.categoryId;

if (typeof categoryId !== "string") {
      res.status(400).json({
        success: false,
        message: "Category ID is required.",
      });
      return;
    }

    const foodItems = await getFoodItemsByCategory(categoryId);

    res.status(200).json({
      success: true,
      foodItems,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve food items for this category.",
    });
  }
};

// Retrieve one food item.
export const getFoodItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
   const foodItemId = req.params.id;

if (typeof foodItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Food item ID is required.",
      });
      return;
    }

    const foodItem = await getFoodItemById(foodItemId);

    res.status(200).json({
      success: true,
      foodItem,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to retrieve food item.";

    res.status(message === "Food item not found." ? 404 : 500).json({
      success: false,
      message,
    });
  }
};

// Create a food category.
export const addFoodCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const category = await createFoodCategory(req.body);

    res.status(201).json({
      success: true,
      message: "Food category created successfully.",
      category,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to create food category.",
    });
  }
};

// Create a food item.
export const addFoodItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItem = await createFoodItem(req.body);

    res.status(201).json({
      success: true,
      message: "Food item created successfully.",
      foodItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to create food item.",
    });
  }
};

// Update a food item.
export const editFoodItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItemId = req.params.id;

    if (typeof foodItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Food item ID is required.",
      });
      return;
    }

    const foodItem = await updateFoodItem(foodItemId, req.body);

    res.status(200).json({
      success: true,
      message: "Food item updated successfully.",
      foodItem,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update food item.";

    res.status(message === "Food item not found." ? 404 : 400).json({
      success: false,
      message,
    });
  }
};

// Delete a food item.
export const removeFoodItem = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
   const foodItemId = req.params.id;

if (typeof foodItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Food item ID is required.",
      });
      return;
    }

    await deleteFoodItem(foodItemId);

    res.status(200).json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to delete food item.";

    res.status(message === "Food item not found." ? 404 : 400).json({
      success: false,
      message,
    });
  }
};
