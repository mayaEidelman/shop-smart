import type { ShoppingList } from '@app/types';
import { useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys, useOptimisticMutation } from '@/lib/api/query';

/** List that "add to list" buttons use until the user can pick one. */
export const DEFAULT_LIST_ID = api.WEEKLY_LIST_ID;

export const useLists = () => useQuery({ queryKey: queryKeys.lists, queryFn: api.getLists });

export const useList = (listId: string) =>
  useQuery({ queryKey: queryKeys.list(listId), queryFn: () => api.getList(listId) });

export const useCreateList = () =>
  useOptimisticMutation<{ name: string }, unknown>({
    key: queryKeys.lists,
    mutationFn: api.createList,
  });

export const useSetListQuantity = (listId: string) =>
  useOptimisticMutation<{ itemId: string; quantity: number }, ShoppingList>({
    key: queryKeys.list(listId),
    mutationFn: (vars) => api.setListQuantity({ listId, ...vars }),
    apply: (list, { itemId, quantity }) => ({
      ...list,
      items:
        quantity <= 0
          ? list.items.filter((item) => item.id !== itemId)
          : list.items.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
    }),
    alsoInvalidate: [queryKeys.lists],
  });

export const useAddListItem = (listId: string) =>
  useOptimisticMutation<{ name: string }, ShoppingList>({
    key: queryKeys.list(listId),
    mutationFn: (vars) => api.addListItem({ listId, ...vars }),
    alsoInvalidate: [queryKeys.lists],
  });

export const useAddProductToList = (listId: string = DEFAULT_LIST_ID) =>
  useOptimisticMutation<{ productId: string }, ShoppingList>({
    key: queryKeys.list(listId),
    mutationFn: (vars) => api.addProductToList({ listId, ...vars }),
    alsoInvalidate: [queryKeys.lists],
  });

/** Scan a barcode in a list: find the product and add it. Fails when no product has that barcode. */
export const useAddByBarcode = (listId: string) =>
  useOptimisticMutation<{ barcode: string }, ShoppingList>({
    key: queryKeys.list(listId),
    mutationFn: async ({ barcode }) => {
      const { results } = await api.searchProducts({ barcode });
      const match = results[0];
      if (!match) throw new api.NotFoundError(barcode);
      return api.addProductToList({ listId, productId: match.product.id });
    },
    alsoInvalidate: [queryKeys.lists],
  });
