import { api } from "@/lib/api/http";

export type AuthUserDto = {
  id: string;
  name: string;
  email: string;
  role?: string;
  isVerified?: boolean;
};

export type AuthResponseDto = {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
};

export const loginApi = (input: { email: string; password: string }) =>
  api.post<AuthResponseDto, { email: string; password: string }>("/auth/login", input, {
    auth: false,
  });

export const registerApi = (input: {
  name: string;
  email: string;
  password: string;
}) =>
  api.post<AuthResponseDto, { name: string; email: string; password: string }>(
    "/auth/register",
    input,
    { auth: false },
  );

export const refreshTokenApi = (refreshToken: string) =>
  api.post<{ accessToken: string; refreshToken: string }, { refreshToken: string }>(
    "/auth/refresh-token",
    { refreshToken },
    { auth: false },
  );

export const switchUserApi = (userId: string) =>
  api.post<AuthResponseDto, { userId: string }>("/auth/switch-user", { userId });
