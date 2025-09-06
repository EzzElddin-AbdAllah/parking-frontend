
export interface ApiError {
  status: 'error';
  message: string;
  errors?: Record<string, string[]>;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  status?: 'success' | 'error';
  message?: string;
}

export interface User {
  id: string;
  username: string;
  name?: string;
  role: 'admin' | 'employee';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  rateNormal: number;
  rateSpecial: number;
}

export interface Gate {
  id: string;
  name: string;
  zoneIds: string[];
  location: string;
}

export interface Zone {
  id: string;
  name: string;
  categoryId: string;
  gateIds: string[];
  totalSlots: number;

  occupied: number;
  free: number;
  reserved: number;
  availableForVisitors: number;
  availableForSubscribers: number;
  rateNormal: number;
  rateSpecial: number;
  open: boolean;
}

export interface Car {
  plate: string;
  brand: string;
  model: string;
  color: string;
}

export interface Subscription {
  id: string;
  userName: string;
  active: boolean;
  category: string;
  cars: Car[];
  startsAt: string;
  expiresAt: string;
  currentCheckins: Array<{
    ticketId: string;
    zoneId: string;
    checkinAt: string;
  }>;
}

export interface Ticket {
  id: string;
  type: 'visitor' | 'subscriber';
  zoneId: string;
  gateId: string;
  checkinAt: string;
  checkoutAt?: string | null;
}

export interface CheckinRequest {
  gateId: string;
  zoneId: string;
  type: 'visitor' | 'subscriber';
  subscriptionId?: string;
}

export interface CheckinResponse {
  ticket: Ticket;
  zoneState: Zone;
}

export interface CheckoutRequest {
  ticketId: string;
  forceConvertToVisitor?: boolean;
}

export interface BreakdownItem {
  from: string;
  to: string;
  hours: number;
  rateMode: 'normal' | 'special';
  rate: number;
  amount: number;
}

export interface CheckoutResponse {
  ticketId: string;
  checkinAt: string;
  checkoutAt: string;
  durationHours: number;
  breakdown: BreakdownItem[];
  amount: number;
  zoneState: Zone;
}

export interface RushHour {
  id: string;
  weekDay: number;
  from: string;
  to: string;
}

export interface Vacation {
  id: string;
  name: string;
  from: string;
  to: string;
}

export interface ParkingStateReport {
  zoneId: string;
  name: string;
  totalSlots: number;
  occupied: number;
  free: number;
  reserved: number;
  availableForVisitors: number;
  availableForSubscribers: number;
  subscriberCount: number;
  open: boolean;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  rateNormal: number;
  rateSpecial: number;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  rateNormal?: number;
  rateSpecial?: number;
}

export interface CreateGateRequest {
  name: string;
  zoneIds: string[];
  location: string;
}

export interface UpdateGateRequest {
  name?: string;
  zoneIds?: string[];
  location?: string;
}

export interface CreateZoneRequest {
  name: string;
  categoryId: string;
  gateIds: string[];
  totalSlots: number;
  open?: boolean;
}

export interface UpdateZoneRequest {
  name?: string;
  categoryId?: string;
  gateIds?: string[];
  totalSlots?: number;
  open?: boolean;
}

export interface ZoneOpenRequest {
  open: boolean;
}

export interface CreateSubscriptionRequest {
  userName: string;
  category: string;
  cars: Car[];
  startsAt: string;
  expiresAt: string;
}

export interface UpdateSubscriptionRequest {
  userName?: string;
  active?: boolean;
  category?: string;
  cars?: Car[];
  startsAt?: string;
  expiresAt?: string;
}

export interface CreateRushHourRequest {
  weekDay: number;
  from: string;
  to: string;
}

export interface UpdateRushHourRequest {
  weekDay?: number;
  from?: string;
  to?: string;
}

export interface CreateVacationRequest {
  name: string;
  from: string;
  to: string;
}

export interface UpdateVacationRequest {
  name?: string;
  from?: string;
  to?: string;
}

export interface CreateUserRequest {
  username: string;
  name: string;
  role: 'admin' | 'employee';
  password: string;
}

export interface UpdateUserRequest {
  username?: string;
  name?: string;
  role?: 'admin' | 'employee';
  password?: string;
}

export interface ZoneQueryParams {
  gateId?: string;
}

export interface TicketQueryParams {
  status?: 'checkedin' | 'checkedout';
}