import { useQuery } from '@tanstack/react-query';

import * as api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/query';

export const useHome = () => useQuery({ queryKey: queryKeys.home, queryFn: api.getHome });
