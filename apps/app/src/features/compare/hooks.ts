import type { HistoryRange } from '@app/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys, useOptimisticMutation } from '@/lib/api/query';

export const useProductSearch = (q: string, barcode?: string) =>
  useQuery({
    queryKey: queryKeys.search(q, barcode),
    queryFn: () => api.searchProducts({ q, barcode }),
    placeholderData: keepPreviousData,
  });

export const useComparison = (productId: string) =>
  useQuery({
    queryKey: queryKeys.comparison(productId),
    queryFn: () => api.getComparison(productId),
  });

export const usePriceHistory = (productId: string, range: HistoryRange) =>
  useQuery({
    queryKey: queryKeys.history(productId, range),
    queryFn: () => api.getHistory(productId, range),
    // Keep the old chart on screen while another range loads.
    placeholderData: keepPreviousData,
  });

export const useToggleWatch = (productId: string) =>
  useOptimisticMutation<void, unknown>({
    key: queryKeys.comparison(productId),
    mutationFn: () => api.toggleWatch({ productId }),
    alsoInvalidate: [queryKeys.watch, queryKeys.home],
  });

export const useSetPriceAlert = (productId: string) =>
  useOptimisticMutation<{ belowAgorot: number }, unknown>({
    key: queryKeys.history(productId),
    mutationFn: ({ belowAgorot }) => api.setPriceAlert({ productId, belowAgorot }),
  });
