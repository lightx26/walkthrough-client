export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface GitHubLoginRequest {
  code: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
