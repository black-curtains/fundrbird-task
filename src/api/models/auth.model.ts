export interface RegisterPayload {
  email: string;
  password: string;
  displayedName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: {
      id: string | number;
      email: string;
      displayedName?: string;
    };
  };
}
