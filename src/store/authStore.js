import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/auth.api';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      unverifiedEmail: null, // Store email for verification flow

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.login(credentials);
          const { token, data } = response;

          set({
            user: data,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            unverifiedEmail: null,
          });

          localStorage.setItem('pharmacy_auth_token', token);
          localStorage.setItem('pharmacy_auth_user', JSON.stringify(data));

          return { success: true };
        } catch (error) {
          const errorData = error.response?.data;
          if (errorData?.is_verified === false) {
            // Account not verified - store email for verification
            set({
              isLoading: false,
              unverifiedEmail: errorData.email,
              error: 'Compte non vérifié. Veuillez vérifier votre email.',
            });
            return { success: false, error: 'not_verified', email: errorData.email };
          }
          set({
            isLoading: false,
            error: error.message || 'Erreur de connexion',
          });
          return { success: false, error: error.message };
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.register(data);
          const { token, refreshToken, data: userData } = response;

          // Auto-login after registration
          set({
            user: userData,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            unverifiedEmail: null,
          });

          localStorage.setItem('pharmacy_auth_token', token);
          localStorage.setItem('pharmacy_auth_user', JSON.stringify(userData));

          return { success: true, data: userData };
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || 'Erreur d\'inscription',
          });
          return { success: false, error: error.message };
        }
      },

      verify: async (email, code) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.verify(email, code);
          const { token, data } = response;

          set({
            user: data,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            unverifiedEmail: null,
          });

          localStorage.setItem('pharmacy_auth_token', token);
          localStorage.setItem('pharmacy_auth_user', JSON.stringify(data));

          return { success: true };
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || 'Erreur de vérification',
          });
          return { success: false, error: error.message };
        }
      },

      resendCode: async (email) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.resendCode(email);
          set({ isLoading: false, error: null });
          return { success: true, code: response.verificationCode };
        } catch (error) {
          set({
            isLoading: false,
            error: error.message || 'Erreur lors du renvoi',
          });
          return { success: false, error: error.message };
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
          unverifiedEmail: null,
        });
        localStorage.removeItem('pharmacy_auth_token');
        localStorage.removeItem('pharmacy_auth_user');
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'pharmacy-auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
