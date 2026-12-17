import api from '../../services/api';

import type { Restaurant } from './restaurantTypes';

// Retrieve restaurant information.
export const fetchRestaurant = async (): Promise<Restaurant> => {
  const response = await api.get('/restaurants');
  return response.data.restaurant;
};

// Update restaurant information.
export const updateRestaurant = async (
  restaurantData: Partial<Restaurant>
): Promise<Restaurant> => {
  const response = await api.put('/restaurants', restaurantData);
  return response.data.restaurant;
};