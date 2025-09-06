
import { useUIStore, useAuthStore } from '@/store';
import { useCallback } from 'react';
import { User } from '@/types';

export const useUI = () => {
  const {
    isLoading,
    loadingMessage,
    error,
    errorMessage,
    success,
    successMessage,
    isModalOpen,
    modalType,
    modalData,
    isSidebarOpen,
    theme,
    currentScreen,
    notifications,
    setLoading,
    clearLoading,
    setError,
    clearError,
    setSuccess,
    clearSuccess,
    openModal,
    closeModal,
    toggleSidebar,
    setSidebarOpen,
    setTheme,
    toggleTheme,
    setCurrentScreen,
    addNotification,
    removeNotification,
    clearNotifications,
  } = useUIStore();

  const showError = useCallback((message: string, title = 'Error') => {
    setError(title, message);
    addNotification({
      type: 'error',
      title,
      message,
      duration: 5000,
    });
  }, [setError, addNotification]);

  const showSuccess = useCallback((message: string, title = 'Success') => {
    setSuccess(title, message);
    addNotification({
      type: 'success',
      title,
      message,
      duration: 3000,
    });
  }, [setSuccess, addNotification]);

  const showWarning = useCallback((message: string, title = 'Warning') => {
    addNotification({
      type: 'warning',
      title,
      message,
      duration: 4000,
    });
  }, [addNotification]);

  const showInfo = useCallback((message: string, title = 'Info') => {
    addNotification({
      type: 'info',
      title,
      message,
      duration: 3000,
    });
  }, [addNotification]);

  const clearAll = useCallback(() => {
    clearLoading();
    clearError();
    clearSuccess();
    clearNotifications();
  }, [clearLoading, clearError, clearSuccess, clearNotifications]);

  return {

    isLoading,
    loadingMessage,
    error,
    errorMessage,
    success,
    successMessage,
    isModalOpen,
    modalType,
    modalData,
    isSidebarOpen,
    theme,
    currentScreen,
    notifications,

    setLoading,
    clearLoading,
    setError,
    clearError,
    setSuccess,
    clearSuccess,
    openModal,
    closeModal,
    toggleSidebar,
    setSidebarOpen,
    setTheme,
    toggleTheme,
    setCurrentScreen,
    addNotification,
    removeNotification,
    clearNotifications,

    showError,
    showSuccess,
    showWarning,
    showInfo,
    clearAll,
  };
};

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isAdmin,
    isLoggingIn,
    isLoggingOut,
    token,
    tokenExpiry,
    authError,
    login,
    logout,
    setLoggingIn,
    setLoggingOut,
    setToken,
    clearToken,
    setAuthError,
    clearAuthError,
  } = useAuthStore();

  const isTokenExpired = useCallback(() => {
    if (!token || !tokenExpiry) return true;
    return Date.now() > tokenExpiry;
  }, [token, tokenExpiry]);

  const hasRole = useCallback((role: string) => {
    return user?.role === role;
  }, [user?.role]);

  const hasPermission = useCallback((permission: string) => {

    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'employee' && ['read', 'write'].includes(permission)) return true;
    return false;
  }, [user]);

  return {

    user,
    isAuthenticated,
    isAdmin,
    isLoggingIn,
    isLoggingOut,
    token,
    tokenExpiry,
    authError,

    login,
    logout,
    setLoggingIn,
    setLoggingOut,
    setToken,
    clearToken,
    setAuthError,
    clearAuthError,

    isTokenExpired,
    hasRole,
    hasPermission,
  };
};

