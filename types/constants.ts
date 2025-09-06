export const API_BASE_URL = 'http://localhost:3000/api/v1';
export const WEBSOCKET_URL = 'ws://localhost:3000/api/v1/ws';

export const USER_ROLES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
} as const;

export const TICKET_TYPES = {
  VISITOR: 'visitor',
  SUBSCRIBER: 'subscriber',
} as const;

export const RATE_MODES = {
  NORMAL: 'normal',
  SPECIAL: 'special',
} as const;

export const WS_MESSAGE_TYPES = {
  SUBSCRIBE: 'subscribe',
  UNSUBSCRIBE: 'unsubscribe',
  ZONE_UPDATE: 'zone-update',
  ADMIN_UPDATE: 'admin-update',
} as const;

export const WS_STATUS = {
  CONNECTING: 'connecting',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  ERROR: 'error',
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again.',
} as const;

export const UI_CONSTANTS = {
  DEBOUNCE_DELAY: 500,
  PRINT_WINDOW_WIDTH: 600,
  PRINT_WINDOW_HEIGHT: 800,
  SCROLL_AREA_HEIGHT: 300,
  TICKET_MAX_WIDTH: 400,
  TICKET_PADDING: 20,
} as const;