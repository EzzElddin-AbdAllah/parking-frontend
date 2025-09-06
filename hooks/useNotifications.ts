'use client';

import React from 'react';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconAlertTriangle, IconInfoCircle } from '@tabler/icons-react';

export interface NotificationOptions {
  title?: string;
  message: string;
  duration?: number;
  autoClose?: boolean;
  withCloseButton?: boolean;
  onClose?: () => void;
  onOpen?: () => void;
}

export const useNotifications = () => {
  const showSuccess = (options: NotificationOptions) => {
    notifications.show({
      id: `success-${Date.now()}`,
      title: options.title || 'Success',
      message: options.message,
      color: 'green',
      icon: React.createElement(IconCheck, { size: 16 }),
      autoClose: options.autoClose !== false ? (options.duration ?? 4000) : false,
      withCloseButton: options.withCloseButton ?? true,
      onClose: options.onClose,
      onOpen: options.onOpen,
    });
  };

  const showError = (options: NotificationOptions) => {
    notifications.show({
      id: `error-${Date.now()}`,
      title: options.title || 'Error',
      message: options.message,
      color: 'red',
      icon: React.createElement(IconX, { size: 16 }),
      autoClose: options.autoClose !== false ? (options.duration ?? 6000) : false,
      withCloseButton: options.withCloseButton ?? true,
      onClose: options.onClose,
      onOpen: options.onOpen,
    });
  };

  const showWarning = (options: NotificationOptions) => {
    notifications.show({
      id: `warning-${Date.now()}`,
      title: options.title || 'Warning',
      message: options.message,
      color: 'yellow',
      icon: React.createElement(IconAlertTriangle, { size: 16 }),
      autoClose: options.autoClose !== false ? (options.duration ?? 5000) : false,
      withCloseButton: options.withCloseButton ?? true,
      onClose: options.onClose,
      onOpen: options.onOpen,
    });
  };

  const showInfo = (options: NotificationOptions) => {
    notifications.show({
      id: `info-${Date.now()}`,
      title: options.title || 'Information',
      message: options.message,
      color: 'blue',
      icon: React.createElement(IconInfoCircle, { size: 16 }),
      autoClose: options.autoClose !== false ? (options.duration ?? 4000) : false,
      withCloseButton: options.withCloseButton ?? true,
      onClose: options.onClose,
      onOpen: options.onOpen,
    });
  };

  const showLoading = (options: Omit<NotificationOptions, 'duration' | 'autoClose'>) => {
    const id = `loading-${Date.now()}`;
    notifications.show({
      id,
      title: options.title || 'Loading',
      message: options.message,
      color: 'blue',
      loading: true,
      autoClose: false,
      withCloseButton: false,
      onClose: options.onClose,
      onOpen: options.onOpen,
    });
    return id;
  };

  const updateNotification = (id: string, options: Partial<NotificationOptions> & { type: 'success' | 'error' | 'warning' | 'info' }) => {
    const iconMap = {
      success: React.createElement(IconCheck, { size: 16 }),
      error: React.createElement(IconX, { size: 16 }),
      warning: React.createElement(IconAlertTriangle, { size: 16 }),
      info: React.createElement(IconInfoCircle, { size: 16 }),
    };

    const colorMap = {
      success: 'green',
      error: 'red',
      warning: 'yellow',
      info: 'blue',
    };

    notifications.update({
      id,
      title: options.title,
      message: options.message,
      color: colorMap[options.type],
      icon: iconMap[options.type],
      autoClose: options.autoClose !== false ? (options.duration ?? 4000) : false,
      withCloseButton: options.withCloseButton ?? true,
      loading: false,
    });
  };

  const hideNotification = (id: string) => {
    notifications.hide(id);
  };

  const hideAll = () => {
    notifications.clean();
  };

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showLoading,
    updateNotification,
    hideNotification,
    hideAll,
  };
};