import { Button, colors, Text } from '@app/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { t } from '@/i18n';

/** Renders loading and error states for a query, and children once data is there. */
export function QueryView<T>({
  query,
  children,
}: {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>;

  if (query.isError) {
    return (
      <View style={{ padding: 32, alignItems: 'center', gap: 12 }}>
        <Text size={14} color="textSecondary">
          {t('common.error')}
        </Text>
        <Button
          label={t('common.retry')}
          variant="outline"
          height={44}
          fontSize={14}
          onPress={() => void query.refetch()}
        />
      </View>
    );
  }

  return (
    <View
      style={{ padding: 48, alignItems: 'center' }}
      accessibilityLabel={t('common.loading')}
      accessibilityRole="progressbar"
    >
      <ActivityIndicator color={colors.green} />
    </View>
  );
}
