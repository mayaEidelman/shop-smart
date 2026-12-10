import type { Wallet, WalletGroup } from '@app/types';
import { useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys, useOptimisticMutation } from '@/lib/api/query';

export const useWallet = () => useQuery({ queryKey: queryKeys.wallet, queryFn: api.getWallet });

export const useToggleWalletEntry = () =>
  useOptimisticMutation<{ group: WalletGroup; id: string }, Wallet>({
    key: queryKeys.wallet,
    mutationFn: api.toggleWalletEntry,
    apply: (wallet, { group, id }) => ({
      ...wallet,
      [group]: wallet[group].map((entry) =>
        entry.id === id ? { ...entry, active: !entry.active } : entry,
      ),
    }),
  });
