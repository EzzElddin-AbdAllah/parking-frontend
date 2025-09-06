
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { crossTabSync } from '@/services/crossTabSync';
import {
  CheckinRequest,
  CheckoutRequest,
  UpdateCategoryRequest,
  ZoneOpenRequest,
  CreateRushHourRequest,
  CreateVacationRequest,
  ZoneQueryParams,
} from '@/types';

export const queryKeys = {
  gates: ['gates'] as const,
  zones: (params?: ZoneQueryParams) => ['zones', params] as const,
  categories: ['categories'] as const,
  subscription: (id: string) => ['subscription', id] as const,
  ticket: (id: string) => ['ticket', id] as const,
  adminSubscriptions: ['admin', 'subscriptions'] as const,
  parkingStateReport: ['admin', 'parking-state-report'] as const,
};

export const useGates = () => {
  return useQuery({
    queryKey: queryKeys.gates,
    queryFn: () => api.master.getGates(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useZones = (params?: ZoneQueryParams) => {
  return useQuery({
    queryKey: queryKeys.zones(params),
    queryFn: () => api.master.getZones(params),
    staleTime: 1 * 60 * 1000,
  });
};

export const useCategories = () => {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => api.master.getCategories(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useSubscription = (id: string, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.subscription(id),
    queryFn: () => api.subscriptions.getSubscription(id),
    enabled: enabled && !!id,
    staleTime: 2 * 60 * 1000,
  });
};

export const useTicket = (id: string, enabled = true) => {
  return useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: () => api.tickets.getTicket(id),
    enabled: enabled && !!id,
    staleTime: 30 * 1000,
  });
};

export const useCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CheckinRequest) => api.tickets.checkin(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.zones() });
      crossTabSync.broadcast('ticket-checkin', response);
    },
  });
};

export const useCheckout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CheckoutRequest) => api.tickets.checkout(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.zones() });
      crossTabSync.broadcast('ticket-checkout', response);
    },
  });
};

export const useParkingStateReport = () => {
  return useQuery({
    queryKey: queryKeys.parkingStateReport,
    queryFn: () => api.admin.getParkingStateReport(),
    staleTime: 30 * 1000,
  });
};

export const useAdminSubscriptions = () => {
  return useQuery({
    queryKey: queryKeys.adminSubscriptions,
    queryFn: () => api.admin.getSubscriptions(),
    staleTime: 2 * 60 * 1000,
  });
};
export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
      api.admin.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories });
    },
  });
};
export const useToggleZoneOpen = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ZoneOpenRequest }) =>
      api.admin.toggleZoneOpen(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.zones() });
    },
  });
};
export const useCreateRushHour = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRushHourRequest) => api.admin.createRushHour(data),
    onSuccess: () => {
    },
  });
};
export const useCreateVacation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateVacationRequest) => api.admin.createVacation(data),
    onSuccess: () => {
    },
  });
};