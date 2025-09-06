import { WEBSOCKET_URL, WS_STATUS } from '@/types';
import { WebSocketStatus, ClientMessage, ServerMessage } from '@/types';
import { ApiError } from './apiClient';

type MessageHandler = (message: ServerMessage) => void;
type StatusHandler = (status: WebSocketStatus) => void;
type ErrorHandler = (error: ApiError) => void;

const MAX_RECONNECT_ATTEMPTS = 5;
const INITIAL_RECONNECT_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = MAX_RECONNECT_ATTEMPTS;
  private reconnectDelay = INITIAL_RECONNECT_DELAY;
  private maxReconnectDelay = MAX_RECONNECT_DELAY;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private messageHandlers = new Set<MessageHandler>();
  private statusHandlers = new Set<StatusHandler>();
  private errorHandlers = new Set<ErrorHandler>();
  private subscribedGates = new Set<string>();
  private isManualDisconnect = false;
  private isOnline = true;

  constructor() {
    this.connect();
    this.setupOnlineOfflineListeners();
  }

  private setupOnlineOfflineListeners(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.updateStatus(WS_STATUS.CONNECTING);
        this.connect();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.updateStatus(WS_STATUS.DISCONNECTED);
        if (this.ws) {
          this.ws.close();
        }
      });
    }
  }

  private connect(): void {
    if (!this.isOnline) {
      this.updateStatus(WS_STATUS.DISCONNECTED);
      return;
    }

    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) {
      return;
    }

    this.updateStatus(WS_STATUS.CONNECTING);

    try {
      this.ws = new WebSocket(WEBSOCKET_URL);
      this.setupEventListeners();
    } catch (error) {
      this.updateStatus(WS_STATUS.ERROR);
      this.scheduleReconnect();
    }
  }

  private setupEventListeners(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.reconnectDelay = INITIAL_RECONNECT_DELAY;
      this.updateStatus(WS_STATUS.CONNECTED);

      this.resubscribeToGates();
    };

    this.ws.onmessage = (event) => {
      try {
        const message: ServerMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        const apiError = new ApiError(
          'Failed to parse WebSocket message',
          0,
          'WEBSOCKET_PARSE_ERROR',
          error
        );
        this.notifyError(apiError);
      }
    };

    this.ws.onclose = (event) => {
      this.updateStatus(WS_STATUS.DISCONNECTED);

      if (!this.isManualDisconnect && !event.wasClean) {
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (error) => {
      this.updateStatus(WS_STATUS.ERROR);

      const apiError = new ApiError(
        'WebSocket connection error',
        0,
        'WEBSOCKET_ERROR',
        error
      );
      this.notifyError(apiError);
    };
  }

  private handleMessage(message: ServerMessage): void {
    this.messageHandlers.forEach(handler => {
      try {
        handler(message);
      } catch (error) {
        const apiError = new ApiError(
          'Error processing WebSocket message',
          0,
          'WEBSOCKET_HANDLER_ERROR',
          error
        );
        this.notifyError(apiError);
      }
    });
  }

  private notifyError(error: ApiError): void {
    this.errorHandlers.forEach(handler => {
      try {
        handler(error);
      } catch (handlerError) {
      }
    });
  }

  private updateStatus(status: WebSocketStatus): void {
    this.statusHandlers.forEach(handler => {
      try {
        handler(status);
      } catch (error) {
      }
    });
  }

  private scheduleReconnect(): void {
    if (this.isManualDisconnect || this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), this.maxReconnectDelay);

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private resubscribeToGates(): void {
    this.subscribedGates.forEach(gateId => {
      this.sendMessage({ type: 'subscribe', payload: { gateId } });
    });
  }

  private sendMessage(message: ClientMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  public subscribeToGate(gateId: string): void {
    this.subscribedGates.add(gateId);
    this.sendMessage({ type: 'subscribe', payload: { gateId } });
  }

  public unsubscribeFromGate(gateId: string): void {
    this.subscribedGates.delete(gateId);
    this.sendMessage({ type: 'unsubscribe', payload: { gateId } });
  }

  public onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);

    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  public onStatusChange(handler: StatusHandler): () => void {
    this.statusHandlers.add(handler);

    return () => {
      this.statusHandlers.delete(handler);
    };
  }

  public getStatus(): WebSocketStatus {
    if (!this.ws) return WS_STATUS.DISCONNECTED;

    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return WS_STATUS.CONNECTING;
      case WebSocket.OPEN:
        return WS_STATUS.CONNECTED;
      case WebSocket.CLOSING:
      case WebSocket.CLOSED:
        return WS_STATUS.DISCONNECTED;
      default:
        return WS_STATUS.ERROR;
    }
  }

  public isConnected(): boolean {
    return this.isOnline && this.ws?.readyState === WebSocket.OPEN;
  }

  public onError(handler: ErrorHandler): () => void {
    this.errorHandlers.add(handler);

    return () => {
      this.errorHandlers.delete(handler);
    };
  }

  public disconnect(): void {
    this.isManualDisconnect = true;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.updateStatus(WS_STATUS.DISCONNECTED);
  }

  public reconnect(): void {
    this.isManualDisconnect = false;
    this.reconnectAttempts = 0;
    this.disconnect();
    this.connect();
  }

  public destroy(): void {
    this.disconnect();
    this.messageHandlers.clear();
    this.statusHandlers.clear();
    this.subscribedGates.clear();
  }
}

export const websocketService = new WebSocketService();