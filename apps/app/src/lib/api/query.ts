import type { HistoryRange } from '@app/types';
import { QueryClient, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
  });
}

/** Every query key in the app, so invalidations can't drift from reads. */
export const queryKeys = {
  home: ['home'] as const,
  search: (q: string, barcode?: string) => ['search', q, barcode ?? ''] as const,
  comparison: (productId: string) => ['comparison', productId] as const,
  history: (productId: string, range?: HistoryRange) =>
    range ? (['history', productId, range] as const) : (['history', productId] as const),
  lists: ['lists'] as const,
  list: (listId: string) => ['list', listId] as const,
  watch: ['watch'] as const,
  wallet: ['wallet'] as const,
  storeSettings: ['storeSettings'] as const,
  basket: (listId: string) => ['basket', listId] as const,
};

/**
 * A mutation that updates the cached data right away (when `apply` is given),
 * rolls back on error, and refetches the affected queries when done.
 */
export function useOptimisticMutation<TVars, TData>(options: {
  key: QueryKey;
  mutationFn: (vars: TVars) => Promise<unknown>;
  apply?: (data: TData, vars: TVars) => TData;
  alsoInvalidate?: QueryKey[];
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: options.mutationFn,
    onMutate: async (vars: TVars) => {
      if (!options.apply) return { previous: undefined };
      await queryClient.cancelQueries({ queryKey: options.key });
      const previous = queryClient.getQueryData<TData>(options.key);
      if (previous !== undefined) {
        queryClient.setQueryData<TData>(options.key, options.apply(previous, vars));
      }
      return { previous };
    },
    onError: (_error, _vars, result) => {
      if (result?.previous !== undefined) queryClient.setQueryData(options.key, result.previous);
    },
    onSettled: () =>
      Promise.all(
        [options.key, ...(options.alsoInvalidate ?? [])].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
