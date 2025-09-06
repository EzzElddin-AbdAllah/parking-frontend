
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { UIStore, Notification } from '@/types';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({

        isLoading: false,
        loadingMessage: '',
        error: null,
        errorMessage: null,
        success: null,
        successMessage: null,
        isModalOpen: false,
        modalType: null,
        modalData: null,
        isSidebarOpen: false,
        theme: 'light',
        currentScreen: 'login',
        notifications: [],

        setLoading: (isLoading: boolean, message = '') => {
          set(
            { isLoading, loadingMessage: message },
            false,
            'ui/setLoading'
          );
        },

        clearLoading: () => {
          set(
            { isLoading: false, loadingMessage: '' },
            false,
            'ui/clearLoading'
          );
        },

        setError: (error: string, message = '') => {
          set(
            { error, errorMessage: message },
            false,
            'ui/setError'
          );
        },

        clearError: () => {
          set(
            { error: null, errorMessage: null },
            false,
            'ui/clearError'
          );
        },

        setSuccess: (success: string, message = '') => {
          set(
            { success, successMessage: message },
            false,
            'ui/setSuccess'
          );
        },

        clearSuccess: () => {
          set(
            { success: null, successMessage: null },
            false,
            'ui/clearSuccess'
          );
        },

        openModal: (type: string, data = null) => {
          set(
            { isModalOpen: true, modalType: type, modalData: data },
            false,
            'ui/openModal'
          );
        },

        closeModal: () => {
          set(
            { isModalOpen: false, modalType: null, modalData: null },
            false,
            'ui/closeModal'
          );
        },

        toggleSidebar: () => {
          set(
            (state) => ({ isSidebarOpen: !state.isSidebarOpen }),
            false,
            'ui/toggleSidebar'
          );
        },

        setSidebarOpen: (isOpen: boolean) => {
          set(
            { isSidebarOpen: isOpen },
            false,
            'ui/setSidebarOpen'
          );
        },

        setTheme: (theme: 'light' | 'dark') => {
          set(
            { theme },
            false,
            'ui/setTheme'
          );
        },

        toggleTheme: () => {
          set(
            (state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }),
            false,
            'ui/toggleTheme'
          );
        },

        setCurrentScreen: (screen: 'gate' | 'checkpoint' | 'admin' | 'login') => {
          set(
            { currentScreen: screen },
            false,
            'ui/setCurrentScreen'
          );
        },

        addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => {
          const newNotification: Notification = {
            ...notification,
            id: generateId(),
            timestamp: Date.now(),
          };

          set(
            (state) => ({
              notifications: [newNotification, ...state.notifications],
            }),
            false,
            'ui/addNotification'
          );

          if (!newNotification.persistent && newNotification.duration !== 0) {
            const duration = newNotification.duration || 5000; // Default 5 seconds
            setTimeout(() => {
              get().removeNotification(newNotification.id);
            }, duration);
          }
        },

        removeNotification: (id: string) => {
          set(
            (state) => ({
              notifications: state.notifications.filter(n => n.id !== id),
            }),
            false,
            'ui/removeNotification'
          );
        },

        clearNotifications: () => {
          set(
            { notifications: [] },
            false,
            'ui/clearNotifications'
          );
        },
      }),
      {
        name: 'ui-store',
        partialize: (state) => ({
          theme: state.theme,
          currentScreen: state.currentScreen,
        }),
      }
    ),
    {
      name: 'ui-store',
    }
  )
);
