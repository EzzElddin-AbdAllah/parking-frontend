import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AuthStore, User } from '@/types';

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        isAuthenticated: false,
        isAdmin: false,
        isLoggingIn: false,
        isLoggingOut: false,
        token: null,
        tokenExpiry: null,
        authError: null,
        login: (user: User, token: string, expiry: number) => {
          set(
            {
              user,
              isAuthenticated: true,
              isAdmin: user.role === 'admin',
              token,
              tokenExpiry: expiry,
              authError: null,
            },
            false,
            'auth/login'
          );
        },

        logout: () => {
          set(
            {
              user: null,
              isAuthenticated: false,
              isAdmin: false,
              token: null,
              tokenExpiry: null,
              authError: null,
            },
            false,
            'auth/logout'
          );
        },

        setLoggingIn: (isLoggingIn: boolean) => {
          set(
            { isLoggingIn },
            false,
            'auth/setLoggingIn'
          );
        },

        setLoggingOut: (isLoggingOut: boolean) => {
          set(
            { isLoggingOut },
            false,
            'auth/setLoggingOut'
          );
        },

        setToken: (token: string, expiry: number) => {
          set(
            { token, tokenExpiry: expiry },
            false,
            'auth/setToken'
          );
        },

        clearToken: () => {
          set(
            { token: null, tokenExpiry: null },
            false,
            'auth/clearToken'
          );
        },

        setAuthError: (error: string) => {
          set(
            { authError: error },
            false,
            'auth/setAuthError'
          );
        },

        clearAuthError: () => {
          set(
            { authError: null },
            false,
            'auth/clearAuthError'
          );
        },
      }),
      {
        name: 'auth-store',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          isAdmin: state.isAdmin,
          token: state.token,
          tokenExpiry: state.tokenExpiry,
        }),
      }
    ),
    {
      name: 'auth-store',
    }
  )
);
