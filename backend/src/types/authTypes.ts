
export interface RegisterUserInput {
  name: string;
  surname: string;
  email: string;
  password: string;
  contact_number: string;
  address: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  name: string;
  surname: string;
  email: string;
  contact_number: string;
  address: string;
  role: "customer" | "admin";
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: "customer" | "admin";
  
}
