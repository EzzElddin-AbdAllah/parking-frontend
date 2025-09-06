
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { websocketService } from '@/services/websocket';
import { crossTabSync } from '@/services/crossTabSync';
import { WebSocketStatus, AdminUpdateMessage } from '@/types';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/useApi';
import { useUIStore } from '@/store/uiStore';

interface WebSocketContextValue {
  status: WebSocketStatus;
  isConnected: boolean;
  subscribeToGate: (gateId: string) => void;
  unsubscribeFromGate: (gateId: string) => void;
  reconnect: () => void;
  disconnect: () => void;
}

const WebSocketContext = createContext<WebSocketContextValue | undefined>(undefined);

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const [status, setStatus] = useState<WebSocketStatus>(websocketService.getStatus());
  const [isConnected, setIsConnected] = useState(websocketService.isConnected());
  const queryClient = useQueryClient();
  const { addNotification } = useUIStore();

  useEffect(() => {
    crossTabSync.setQueryClient(queryClient);
  }, [queryClient]);

  useEffect(() => {
    const unsubscribe = websocketService.onStatusChange((newStatus) => {
      setStatus(newStatus);
      setIsConnected(newStatus === 'connected');

      if (newStatus === 'connected') {
        addNotification({
          type: 'success',
          title: 'WebSocket Connected',
          message: 'Real-time updates are now active',
          duration: 3000,
        });
      } else if (newStatus === 'disconnected') {
        addNotification({
          type: 'warning',
          title: 'WebSocket Disconnected',
          message: 'Real-time updates are paused',
          duration: 5000,
        });
      } else if (newStatus === 'error') {
        addNotification({
          type: 'error',
          title: 'WebSocket Error',
          message: 'Connection failed, attempting to reconnect...',
          duration: 7000,
        });
      }
    });

    return unsubscribe;
  }, [addNotification]);

  const invalidateZoneQueries = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.zones() });
    queryClient.invalidateQueries({ queryKey: queryKeys.parkingStateReport });
  }, [queryClient]);

  const invalidateQueriesByType = useCallback((targetType: string) => {
    switch (targetType) {
      case 'zone':
        invalidateZoneQueries();
        break;
      case 'gate':
        queryClient.invalidateQueries({ queryKey: queryKeys.gates });
        break;
      case 'category':
        queryClient.invalidateQueries({ queryKey: queryKeys.categories });
        break;
      case 'subscription':
        queryClient.invalidateQueries({ queryKey: queryKeys.adminSubscriptions });
        break;
      default:

        queryClient.invalidateQueries();
    }
  }, [queryClient, invalidateZoneQueries]);

  useEffect(() => {
    const unsubscribe = websocketService.onMessage((message) => {

      crossTabSync.broadcastWebSocketMessage(message);

      switch (message.type) {
        case 'zone-update':

          invalidateZoneQueries();

          crossTabSync.invalidateCache(queryKeys.zones());
          crossTabSync.invalidateCache(queryKeys.parkingStateReport);
          break;

        case 'admin-update':

          const adminMessage = message as AdminUpdateMessage;
          const { targetType } = adminMessage.payload;
          invalidateQueriesByType(targetType);

          crossTabSync.invalidateCache(queryKeys[`admin${targetType.charAt(0).toUpperCase() + targetType.slice(1)}` as keyof typeof queryKeys]);
          break;
      }
    });

    return unsubscribe;
  }, [invalidateZoneQueries, invalidateQueriesByType]);

  useEffect(() => {
    const unsubscribe = crossTabSync.on('cache-invalidate', (event) => {
      const { queryKey } = event.payload;
      queryClient.invalidateQueries({ queryKey });
    });

    return unsubscribe;
  }, [queryClient]);

  useEffect(() => {
    const unsubscribe = crossTabSync.on('websocket-message', (event) => {
      const message = event.payload;

      switch (message.type) {
        case 'zone-update':
          invalidateZoneQueries();
          break;
        case 'admin-update':
          const adminMessage = message as AdminUpdateMessage;
          const { targetType } = adminMessage.payload;
          invalidateQueriesByType(targetType);
          break;
      }
    });

    return unsubscribe;
  }, [invalidateZoneQueries, invalidateQueriesByType]);

  const subscribeToGate = (gateId: string) => {
    websocketService.subscribeToGate(gateId);
  };

  const unsubscribeFromGate = (gateId: string) => {
    websocketService.unsubscribeFromGate(gateId);
  };

  const reconnect = () => {
    websocketService.reconnect();
  };

  const disconnect = () => {
    websocketService.disconnect();
  };

  const value: WebSocketContextValue = {
    status,
    isConnected,
    subscribeToGate,
    unsubscribeFromGate,
    reconnect,
    disconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocketContext = (): WebSocketContextValue => {
  const context = useContext(WebSocketContext);

  if (context === undefined) {
    throw new Error('useWebSocketContext must be used within a WebSocketProvider');
  }

  return context;
};
