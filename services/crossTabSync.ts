
import { QueryClient } from '@tanstack/react-query';

export type CrossTabEventType = 
  | 'cache-invalidate'
  | 'data-update'
  | 'websocket-message'
  | 'ticket-checkin'
  | 'ticket-checkout';

export interface CrossTabEvent {
  type: CrossTabEventType;
  payload: any;
  timestamp: number;
  tabId: string;
}

class CrossTabSyncService {
  private channel: BroadcastChannel;
  private tabId: string;
  private queryClient: QueryClient | null = null;
  private listeners: Map<CrossTabEventType, Set<(event: CrossTabEvent) => void>> = new Map();

  constructor() {
    this.tabId = `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.channel = new BroadcastChannel('parking-system-sync');
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.channel.addEventListener('message', (event) => {
      const crossTabEvent = event.data as CrossTabEvent;

      if (crossTabEvent.tabId === this.tabId) {
        return;
      }

      this.handleCrossTabEvent(crossTabEvent);
    });
  }

  private handleCrossTabEvent(event: CrossTabEvent) {
    const listeners = this.listeners.get(event.type);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(event);
        } catch (error) {

        }
      });
    }
  }

  public setQueryClient(queryClient: QueryClient) {
    this.queryClient = queryClient;
  }

  public broadcast(eventType: CrossTabEventType, payload: any) {
    const event: CrossTabEvent = {
      type: eventType,
      payload,
      timestamp: Date.now(),
      tabId: this.tabId,
    };

    this.channel.postMessage(event);
  }

  public on(eventType: CrossTabEventType, listener: (event: CrossTabEvent) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(listener);

    return () => {
      const listeners = this.listeners.get(eventType);
      if (listeners) {
        listeners.delete(listener);
      }
    };
  }

  public invalidateCache(queryKey: any) {
    this.broadcast('cache-invalidate', { queryKey });
  }

  public broadcastDataUpdate(dataType: string, data: any) {
    this.broadcast('data-update', { dataType, data });
  }

  public broadcastWebSocketMessage(message: any) {
    this.broadcast('websocket-message', message);
  }

  public destroy() {
    this.channel.close();
    this.listeners.clear();
  }
}

export const crossTabSync = new CrossTabSyncService();
