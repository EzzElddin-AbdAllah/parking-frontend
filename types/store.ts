
import { User, Zone, Gate, Category } from './api';

export interface UIState {

  isLoading: boolean;
  loadingMessage: string;

  error: string | null;
  errorMessage: string | null;

  success: string | null;
  successMessage: string | null;

  isModalOpen: boolean;
  modalType: string | null;
  modalData: unknown;

  isSidebarOpen: boolean;

  theme: 'light' | 'dark';

  currentScreen: 'gate' | 'checkpoint' | 'admin' | 'login';

  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  duration?: number; // Auto-dismiss duration in ms
  persistent?: boolean; // Don't auto-dismiss
}

export interface AuthState {

  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;

  isLoggingIn: boolean;
  isLoggingOut: boolean;

  token: string | null;
  tokenExpiry: number | null;

  authError: string | null;
}


export interface UIActions {

  setLoading: (isLoading: boolean, message?: string) => void;
  clearLoading: () => void;

  setError: (error: string, message?: string) => void;
  clearError: () => void;

  setSuccess: (success: string, message?: string) => void;
  clearSuccess: () => void;

  openModal: (type: string, data?: unknown) => void;
  closeModal: () => void;

  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;

  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;

  setCurrentScreen: (screen: 'gate' | 'checkpoint' | 'admin' | 'login') => void;

  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export interface AuthActions {

  login: (user: User, token: string, expiry: number) => void;
  logout: () => void;
  setLoggingIn: (isLoggingIn: boolean) => void;
  setLoggingOut: (isLoggingOut: boolean) => void;

  setToken: (token: string, expiry: number) => void;
  clearToken: () => void;

  setAuthError: (error: string) => void;
  clearAuthError: () => void;
}

export type UIStore = UIState & UIActions;
export type AuthStore = AuthState & AuthActions;
