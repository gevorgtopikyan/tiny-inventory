import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Store, CreateStoreInput, UpdateStoreInput } from '@/types/store';
import type { PaginatedResponse } from '@/types/api';

export function useStores(page = 1, limit = 10) {
  return useQuery<PaginatedResponse<Store>>({
    queryKey: ['stores', page, limit],
    queryFn: async () => {
      const { data } = await api.get('/stores', { params: { page, limit } });
      return data;
    },
  });
}

export function useStore(id: string) {
  return useQuery<Store>({
    queryKey: ['stores', id],
    queryFn: async () => {
      const { data } = await api.get(`/stores/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateStoreInput) => {
      const response = await api.post('/stores', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });
}

export function useUpdateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateStoreInput }) => {
      const response = await api.patch(`/stores/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      queryClient.invalidateQueries({ queryKey: ['stores', variables.id] });
    },
  });
}

export function useDeleteStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/stores/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });
}

export function useStoreInventory(id: string) {
  return useQuery({
    queryKey: ['stores', id, 'inventory'],
    queryFn: async () => {
      const { data } = await api.get(`/stores/${id}/inventory-summary`);
      return data;
    },
    enabled: !!id,
  });
}
