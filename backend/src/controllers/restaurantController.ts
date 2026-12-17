
import { Request, Response } from 'express';

import {
  getRestaurant,
  updateRestaurant,
} from '../services/restaurantService.js';

// Retrieve restaurant information.
export const getRestaurantInfo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const restaurant = await getRestaurant();

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'Restaurant information not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Restaurant information retrieved successfully.',
      restaurant,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve restaurant information.',
    });
  }
};

// Update restaurant information.
export const updateRestaurantInfo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      description,
      address,
      contact_number,
      email,
      image_url,
    } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({
        success: false,
        message: 'Restaurant name is required.',
      });
      return;
    }

    const restaurant = await updateRestaurant({
      name: name.trim(),
      description: description ?? null,
      address: address ?? null,
      contact_number: contact_number ?? null,
      email: email ?? null,
      image_url: image_url ?? null,
    });

    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: 'Restaurant information not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Restaurant information updated successfully.',
      restaurant,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: 'Unable to update restaurant information.',
    });
  }
};