
export interface UpdateProfileInput {
  name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
}

export interface UpdatePaymentMethodInput {
  card_brand: string;
  card_last_four: string;
  payment_method_reference: string;
}

export interface UserProfileResponse {
  id: string;
  name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
  role: "customer" | "admin";
  card_brand: string | null;
  card_last_four: string | null;
  created_at: Date;
}
