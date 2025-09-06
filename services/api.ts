import { apiClient } from './apiClient';
import {
  LoginRequest,
  LoginResponse,
  Category,
  Gate,
  Zone,
  Ticket,
  Subscription,
  CheckinRequest,
  CheckinResponse,
  CheckoutRequest,
  CheckoutResponse,
  RushHour,
  Vacation,
  ParkingStateReport,
  UpdateCategoryRequest,
  ZoneOpenRequest,
  CreateRushHourRequest,
  CreateVacationRequest,
  ZoneQueryParams,
} from '@/types';

export const authApi = {
  login: (credentials: LoginRequest): Promise<LoginResponse> =>
    apiClient.post('/auth/login', credentials),
};

export const masterApi = {
  getGates: (): Promise<Gate[]> =>
    apiClient.get('/master/gates'),

  getZones: (params?: ZoneQueryParams): Promise<Zone[]> =>
    apiClient.get('/master/zones', { params }),

  getCategories: (): Promise<Category[]> =>
    apiClient.get('/master/categories'),
};

export const subscriptionsApi = {
  getSubscription: (id: string): Promise<Subscription> =>
    apiClient.get(`/subscriptions/${id}`),
};

export const ticketsApi = {
  checkin: (data: CheckinRequest): Promise<CheckinResponse> =>
    apiClient.post('/tickets/checkin', data),

  checkout: (data: CheckoutRequest): Promise<CheckoutResponse> =>
    apiClient.post('/tickets/checkout', data),

  getTicket: (id: string): Promise<Ticket> =>
    apiClient.get(`/tickets/${id}`),
};

export const adminApi = {
  updateCategory: (id: string, data: UpdateCategoryRequest): Promise<Category> =>
    apiClient.put(`/admin/categories/${id}`, data),

  toggleZoneOpen: (id: string, data: ZoneOpenRequest): Promise<Zone> =>
    apiClient.put(`/admin/zones/${id}/open`, data),

  createRushHour: (data: CreateRushHourRequest): Promise<RushHour> =>
    apiClient.post('/admin/rush-hours', data),

  createVacation: (data: CreateVacationRequest): Promise<Vacation> =>
    apiClient.post('/admin/vacations', data),

  getSubscriptions: (): Promise<Subscription[]> =>
    apiClient.get('/admin/subscriptions'),

  getParkingStateReport: (): Promise<ParkingStateReport[]> =>
    apiClient.get('/admin/reports/parking-state'),
};

export const api = {
  auth: authApi,
  master: masterApi,
  subscriptions: subscriptionsApi,
  tickets: ticketsApi,
  admin: adminApi,
};
