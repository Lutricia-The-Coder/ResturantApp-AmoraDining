import { Request, Response } from "express";

import {
  getCustomizationOptions,
  createCustomizationOption,
  updateCustomizationOption,
  getOptionalIngredients,
  createOptionalIngredient,
} from "../services/customizationService.js";

// Retrieve customisation options for a food item.
export const getFoodCustomizations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItemId = req.params.foodItemId;

    if (typeof foodItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Food item ID is required.",
      });
      return;
    }

    const options = await getCustomizationOptions(foodItemId);

    res.status(200).json({
      success: true,
      options,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve customisation options.",
    });
  }
};

// Create a customisation option.
export const addFoodCustomization = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const option = await createCustomizationOption(req.body);

    res.status(201).json({
      success: true,
      message: "Customisation option created successfully.",
      option,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to create customisation option.",
    });
  }
};

// Update a customisation option.
export const editFoodCustomization = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const optionId = req.params.id;

    if (typeof optionId !== "string") {
      res.status(400).json({
        success: false,
        message: "Customisation option ID is required.",
      });
      return;
    }

    const option = await updateCustomizationOption(optionId, req.body);

    res.status(200).json({
      success: true,
      message: "Customisation option updated successfully.",
      option,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update option.";

    res.status(message === "Customisation option not found." ? 404 : 400).json({
      success: false,
      message,
    });
  }
};

// Retrieve optional ingredients for a food item.
export const getFoodOptionalIngredients = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const foodItemId = req.params.foodItemId;

    if (typeof foodItemId !== "string") {
      res.status(400).json({
        success: false,
        message: "Food item ID is required.",
      });
      return;
    }

    const ingredients = await getOptionalIngredients(foodItemId);

    res.status(200).json({
      success: true,
      ingredients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve optional ingredients.",
    });
  }
};

// Create an optional ingredient.
export const addFoodOptionalIngredient = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const ingredient = await createOptionalIngredient(req.body);

    res.status(201).json({
      success: true,
      message: "Optional ingredient created successfully.",
      ingredient,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to create optional ingredient.",
    });
  }
};