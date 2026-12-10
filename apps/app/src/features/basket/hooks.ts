import type { StoreSettings } from '@app/types';
import { useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys, useOptimisticMutation } from '@/lib/api/query';

export const useStoreSettings = () =>
  useQuery({ queryKey: queryKeys.storeSettings, queryFn: api.getStoreSettings });

export const useBasketResult = (listId: string) =>
  useQuery({ queryKey: queryKeys.basket(listId), queryFn: () => api.optimizeBasket(listId) });

export const useUpdateStoreSettings = () =>
  useOptimisticMutation<api.StoreSettingsPatch, StoreSettings>({
    key: queryKeys.storeSettings,
    mutationFn: api.updateStoreSettings,
    apply: (settings, patch) => ({ ...settings, ...patch }),
  });

export const useToggleStoreChoice = () =>
  useOptimisticMutation<{ storeId: string }, StoreSettings>({
    key: queryKeys.storeSettings,
    mutationFn: api.toggleStoreChoice,
    apply: (settings, { storeId }) => {
      const flip = (choices: StoreSettings['autoStores']) =>
        choices.map((c) => (c.store.id === storeId ? { ...c, selected: !c.selected } : c));
      return {
        ...settings,
        autoStores: flip(settings.autoStores),
        addedStores: flip(settings.addedStores),
      };
    },
  });
