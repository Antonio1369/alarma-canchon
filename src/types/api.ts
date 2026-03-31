export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

export interface RefreshRequest {
  refresh: string;
}

export interface RefreshResponse {
  access: string;
}

export interface SirenStatus {
  id: number;
  status: boolean;
  name?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SirenUpdateRequest {
  status: boolean;
}
