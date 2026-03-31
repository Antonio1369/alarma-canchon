import axios, { AxiosInstance, AxiosError } from 'axios';
import { LoginRequest, LoginResponse, RefreshResponse, SirenStatus, SirenUpdateRequest } from '../types/api';

const DEFAULT_BASE_URL = 'https://cctv.lacabanitadejesus.edu.pe';
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');

class ApiService {
  private api: AxiosInstance;
  private authApi: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.authApi = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api = axios.create({
      baseURL: BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Cargar tokens desde localStorage
    this.loadTokens();

    // Interceptor para agregar token a las peticiones
    this.api.interceptors.request.use(
      (config: any) => {
        if (this.accessToken && config.headers) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error: any) => Promise.reject(error)
    );

    // Interceptor para manejar errores de autenticación
    this.api.interceptors.response.use(
      (response: any) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // Si es 401 y no es un retry, intentar refrescar el token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newAccessToken = await this.refreshAccessToken();
            if (newAccessToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            // Si falla el refresh, limpiar tokens
            this.clearTokens();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private loadTokens(): void {
    this.accessToken = localStorage.getItem('access_token');
    this.refreshToken = localStorage.getItem('refresh_token');
  }

  private saveTokens(access: string, refresh: string): void {
    this.accessToken = access;
    this.refreshToken = refresh;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  }

  private clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  // LOGIN
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.authApi.post<LoginResponse>('/api/token/', credentials);
      this.saveTokens(response.data.access, response.data.refresh);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Error al iniciar sesión');
      }
      throw error;
    }
  }

  // REFRESH TOKEN
  async refreshAccessToken(): Promise<string | null> {
    if (!this.refreshToken) {
      return null;
    }

    try {
      const response = await this.authApi.post<RefreshResponse>(
        '/api/token/refresh/',
        { refresh: this.refreshToken }
      );

      this.accessToken = response.data.access;
      localStorage.setItem('access_token', response.data.access);
      return response.data.access;
    } catch (error) {
      this.clearTokens();
      return null;
    }
  }

  // GET SIREN STATUS
  async getSirenStatus(): Promise<SirenStatus> {
    try {
      const response = await this.api.get<SirenStatus>('/api/sirens/1/');
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Error al obtener el estado de la sirena');
      }
      throw error;
    }
  }

  // SET SIREN STATUS
  async setSirenStatus(status: boolean): Promise<SirenStatus> {
    try {
      const payload: SirenUpdateRequest = { status };
      const response = await this.api.patch<SirenStatus>('/api/sirens/1/', payload);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Error al actualizar el estado de la sirena');
      }
      throw error;
    }
  }

  // LOGOUT
  logout(): void {
    this.clearTokens();
  }

  // CHECK IF AUTHENTICATED
  isAuthenticated(): boolean {
    return this.accessToken !== null;
  }

  // GET ACCESS TOKEN
  getAccessToken(): string | null {
    return this.accessToken;
  }
}

export const apiService = new ApiService();
