export type AuthUser = {
  id: number;
  name: string;
  email: string;
  cedula: string | null;
  phone: string | null;
  status: string;
  roles: string[];
  created_at: string | null;
};

export type AuthResponse = {
  message: string;
  token: string;
  token_type: string;
  user: AuthUser;
};

export type RegisterPayload = {
  name: string;
  email: string;
  cedula?: string;
  phone?: string;
  password: string;
  password_confirmation: string;
};
