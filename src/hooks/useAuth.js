import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const {
    user, token, isAuthenticated, isLoading, error, unverifiedEmail,
    login, logout, clearError, register, verify, resendCode
  } = useAuthStore();

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => clearError(), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, clearError]);

  return {
    user, token, isAuthenticated, isLoading, error, unverifiedEmail,
    login, logout, clearError, register, verify, resendCode
  };
};
