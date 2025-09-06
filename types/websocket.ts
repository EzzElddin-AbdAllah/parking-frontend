
import { Zone } from './api';

export type WebSocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface SubscribeMessage {
  type: 'subscribe';
  payload: { gateId: string };
}

export interface UnsubscribeMessage {
  type: 'unsubscribe';
  payload: { gateId: string };
}

export type ClientMessage = SubscribeMessage | UnsubscribeMessage;

export interface ZoneUpdateMessage {
  type: 'zone-update';
  payload: Zone;
}

export interface AdminUpdateMessage {
  type: 'admin-update';
  payload: {
    adminId: string;
    action: string;
    targetType: string;
    targetId: string;
    details?: Record<string, unknown>;
    timestamp: string;
  };
}

export type ServerMessage = ZoneUpdateMessage | AdminUpdateMessage;
export type WebSocketMessage = ClientMessage | ServerMessage;