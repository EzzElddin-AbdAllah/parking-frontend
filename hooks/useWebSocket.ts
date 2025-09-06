
import { useEffect, useRef, useState, useCallback } from 'react';
import { websocketService } from '@/services/websocket';
import { WebSocketStatus, ServerMessage, ZoneUpdateMessage, AdminUpdateMessage } from '@/types';

interface UseWebSocketOptions {
  gateId?: string;
  onZoneUpdate?: (message: ZoneUpdateMessage) => void;
  onAdminUpdate?: (message: AdminUpdateMessage) => void;
  autoConnect?: boolean;
}

interface UseWebSocketReturn {
  status: WebSocketStatus;
  isConnected: boolean;
  subscribeToGate: (gateId: string) => void;
  unsubscribeFromGate: (gateId: string) => void;
  reconnect: () => void;
  disconnect: () => void;
}

export const useWebSocket = (options: UseWebSocketOptions = {}): UseWebSocketReturn => {
  const {
    gateId,
    onZoneUpdate,
    onAdminUpdate,
    autoConnect = true,
  } = options;

  const [status, setStatus] = useState<WebSocketStatus>(websocketService.getStatus());
  const isConnected = websocketService.isConnected();
  const onZoneUpdateRef = useRef(onZoneUpdate);
  const onAdminUpdateRef = useRef(onAdminUpdate);

  useEffect(() => {
    onZoneUpdateRef.current = onZoneUpdate;
  }, [onZoneUpdate]);

  useEffect(() => {
    onAdminUpdateRef.current = onAdminUpdate;
  }, [onAdminUpdate]);

  useEffect(() => {
    const unsubscribe = websocketService.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = websocketService.onMessage((message: ServerMessage) => {
      switch (message.type) {
        case 'zone-update':
          onZoneUpdateRef.current?.(message as ZoneUpdateMessage);
          break;
        case 'admin-update':
          onAdminUpdateRef.current?.(message as AdminUpdateMessage);
          break;
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (gateId && autoConnect) {
      websocketService.subscribeToGate(gateId);

      return () => {
        websocketService.unsubscribeFromGate(gateId);
      };
    }
  }, [gateId, autoConnect]);

  useEffect(() => {
    return () => {
      if (gateId) {
        websocketService.unsubscribeFromGate(gateId);
      }
    };
  }, [gateId]);

  const subscribeToGate = useCallback((newGateId: string) => {
    websocketService.subscribeToGate(newGateId);
  }, []);

  const unsubscribeFromGate = useCallback((newGateId: string) => {
    websocketService.unsubscribeFromGate(newGateId);
  }, []);

  const reconnect = useCallback(() => {
    websocketService.reconnect();
  }, []);

  const disconnect = useCallback(() => {
    websocketService.disconnect();
  }, []);

  return {
    status,
    isConnected,
    subscribeToGate,
    unsubscribeFromGate,
    reconnect,
    disconnect,
  };
};

export const useWebSocketStatus = (): { status: WebSocketStatus; isConnected: boolean } => {
  const [status, setStatus] = useState<WebSocketStatus>(websocketService.getStatus());
  const isConnected = websocketService.isConnected();

  useEffect(() => {
    const unsubscribe = websocketService.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    return unsubscribe;
  }, []);

  return { status, isConnected };
};
