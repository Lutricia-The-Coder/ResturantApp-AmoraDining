export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  contact_number: string | null;
  email: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpdateRestaurantInput {
  name: string;
  description: string | null;
  address: string | null;
  contact_number: string | null;
  email: string | null;
  image_url: string | null;
}