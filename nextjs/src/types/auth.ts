
export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  data: {
    user: AuthUser;
  };
}

export interface LoginResponse {
  message: string;
  data: {
    user: AuthUser;
    token: string;
    token_type: "Bearer";
  };
}

export interface LaravelValidationError {
  message: string;
  errors?: Record<string, string[]>;
}
