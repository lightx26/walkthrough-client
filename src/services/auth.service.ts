import apiClient from "@/lib/axios";
import type { AuthResponse } from "@/types/auth";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const authService = {
  async loginWithGitHub(code: string): Promise<AuthResponse> {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>("/v1/auth/github", { code });
    return data.data;
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>("/v1/auth/refresh", { refreshToken });
    return data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/v1/auth/logout");
  },
};
