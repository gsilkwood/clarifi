import { useCallback } from 'react';
import { useAuthStore } from '@/stores/authStore';
import api from '@/lib/api';
import { LoginRequest } from '@/types';

export const useAuth = () => {
  const { user, accessToken, setAuth, clearAuth, setLoading, setError } = useAuthStore();

  const login = useCallback(
    async (credentials: LoginRequest) => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.post('/api/auth/login', credentials);
        setAuth(response.data);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error?.message || 'Login failed';
        setError(message);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [setAuth, setLoading, setError]
  );

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const isAuthenticated = useCallback(() => {
    return !!accessToken && !!user;
  }, [accessToken, user]);

  return {
    user,
    accessToken,
    login,
    logout,
    isAuthenticated: isAuthenticated(),
  };
};
