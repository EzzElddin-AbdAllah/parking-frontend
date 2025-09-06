
'use client';

import React, { useEffect, ReactNode } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';

interface StoreProviderProps {
  children: ReactNode;
}

export const StoreProvider: React.FC<StoreProviderProps> = ({ children }) => {

  useEffect(() => {

    const uiStore = useUIStore.getState();

    const authStore = useAuthStore.getState();

    if (authStore.token && authStore.tokenExpiry) {
      const now = Date.now();
      if (now > authStore.tokenExpiry) {

        authStore.logout();
      }
    }

    uiStore.clearLoading();
    uiStore.clearError();
    uiStore.clearSuccess();
  }, []);

  return <>{children}</>;
};
