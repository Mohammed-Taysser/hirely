/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { loginApi, refreshTokenApi, registerApi } from '@/lib/api/auth.api';
import { ApiError, configureApiAuth } from '@/lib/api/http';
import type { UserDto } from '@/lib/api/users.api';
import { getCurrentUserApi } from '@/lib/api/users.api';

export type UserRole = 'user' | 'admin' | 'super-admin';
export type UserTier = 'free' | 'pro' | 'premium';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tier: UserTier;
}

type AuthResult = { success: true } | { success: false; error: string };

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (email: string, password: string, name: string) => Promise<AuthResult>;
  logout: () => void;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCESS_TOKEN_STORAGE_KEY = 'auth_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'auth_refresh_token';

const toRole = (value: unknown): UserRole => {
  if (value === 'super-admin' || value === 'admin' || value === 'user') {
    return value;
  }
  return 'user';
};

const toTier = (value: unknown): UserTier => {
  const planCode = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (planCode === 'PRO') {
    return 'pro';
  }
  if (planCode === 'PLUS' || planCode === 'PREMIUM') {
    return 'premium';
  }
  return 'free';
};

const toPlanCode = (source: unknown): string | undefined => {
  if (!source || typeof source !== 'object') {
    return undefined;
  }

  const directPlanCode = (source as { planCode?: unknown }).planCode;
  if (typeof directPlanCode === 'string') {
    return directPlanCode;
  }

  const plan = (source as { plan?: unknown }).plan;
  if (!plan || typeof plan !== 'object') {
    return undefined;
  }

  const nestedPlanCode = (plan as { code?: unknown }).code;
  return typeof nestedPlanCode === 'string' ? nestedPlanCode : undefined;
};

const mapApiUserToAuthUser = (
  input: Pick<UserDto, 'id' | 'name' | 'email'> & {
    role?: unknown;
    plan?: unknown;
    planCode?: unknown;
  },
): User => ({
  id: input.id,
  name: input.name,
  email: input.email,
  role: toRole(input.role),
  tier: toTier(input.planCode ?? toPlanCode(input.plan)),
});

const toAuthFailure = (error: unknown): AuthResult => {
  if (error instanceof ApiError) {
    return { success: false, error: error.message };
  }
  if (error instanceof Error && error.message) {
    return { success: false, error: error.message };
  }
  return { success: false, error: 'Authentication failed' };
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const accessTokenRef = useRef<string | null>(null);

  const setTokens = (accessToken: string, refreshToken: string) => {
    accessTokenRef.current = accessToken;
    localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  };

  const clearSession = () => {
    accessTokenRef.current = null;
    setUser(null);
    localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  };

  useEffect(() => {
    configureApiAuth(() => accessTokenRef.current);
    const rotateToken = async (refreshToken: string) => {
      const tokenResult = await refreshTokenApi(refreshToken);
      setTokens(tokenResult.accessToken, tokenResult.refreshToken);
    };

    const bootstrap = async () => {
      const storedAccessToken = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
      const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);

      if (!storedAccessToken && !storedRefreshToken) {
        setIsLoading(false);
        return;
      }

      try {
        if (storedAccessToken) {
          accessTokenRef.current = storedAccessToken;
          const profile = await getCurrentUserApi();
          setUser(mapApiUserToAuthUser(profile));
          return;
        }

        if (storedRefreshToken) {
          await rotateToken(storedRefreshToken);
          const profile = await getCurrentUserApi();
          setUser(mapApiUserToAuthUser(profile));
        }
      } catch {
        if (!storedRefreshToken) {
          clearSession();
          return;
        }

        try {
          await rotateToken(storedRefreshToken);
          const profile = await getCurrentUserApi();
          setUser(mapApiUserToAuthUser(profile));
        } catch {
          clearSession();
        }
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const result = await loginApi({ email, password });
      setTokens(result.accessToken, result.refreshToken);
      setUser(mapApiUserToAuthUser(result.user));
      return { success: true };
    } catch (error) {
      return toAuthFailure(error);
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<AuthResult> => {
    try {
      const result = await registerApi({ email, password, name });
      setTokens(result.accessToken, result.refreshToken);
      setUser(mapApiUserToAuthUser(result.user));
      return { success: true };
    } catch (error) {
      return toAuthFailure(error);
    }
  };

  const logout = () => {
    clearSession();
  };

  const isSuperAdmin = () => user?.role === 'super-admin';
  const isAdmin = () => user?.role === 'admin' || user?.role === 'super-admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
        isSuperAdmin,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
