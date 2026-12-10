import type { WatchList } from '@app/types';
import { useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys, useOptimisticMutation } from '@/lib/api/query';

export const useWatchList = () =>
  useQuery({ queryKey: queryKeys.watch, queryFn: api.getWatchList });

export const useSetWatchReminder = () =>
  useOptimisticMutation<{ id: string; reminderSet: boolean }, WatchList>({
    key: queryKeys.watch,
    mutationFn: api.setWatchReminder,
    apply: (data, { id, reminderSet }) => ({
      items: data.items.map((w) => (w.id === id ? { ...w, reminderSet } : w)),
    }),
  });
