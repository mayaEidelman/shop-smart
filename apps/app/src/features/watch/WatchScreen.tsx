import type { WatchItem } from '@app/types';
import {
  Chip,
  colors,
  Columns,
  Grid,
  ListGroup,
  PressableRow,
  Sparkline,
  Text,
  TextLink,
} from '@app/ui';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { useAddProductToList } from '@/features/lists/hooks';
import { QueryView } from '@/features/shell/QueryView';
import { GroupTitle, PageTitle, Screen } from '@/features/shell/Screen';
import { price, t, tp, type MessageKey } from '@/i18n';

import { useSetWatchReminder, useWatchList } from './hooks';
import { longSignal, matchesFilter, shortSignal, signalTone, type WatchFilter } from './signals';

const filters: WatchFilter[] = ['all', 'dropped', 'inflated', 'wait'];

const openHistory = (productId: string) =>
  router.push({ pathname: '/product/[id]/history', params: { id: productId } });

/** Price watch: products the user tracks, with drops, inflated sales and buy-or-wait advice. */
export default function WatchScreen() {
  const watch = useWatchList();
  const [filter, setFilter] = useState<WatchFilter>('all');

  return (
    <Screen title={t('tabs.watch')}>
      <QueryView query={watch}>
        {({ items }) => {
          const visible = items.filter((item) => matchesFilter(item, filter));
          const updates = visible.filter((item) => item.isNew);
          const tracked = visible.filter((item) => !item.isNew);
          return (
            <>
              <PageTitle
                title={t('watch.title')}
                subtitle={t('watch.subtitle', {
                  products: tp('count.products', items.length),
                  updates: items.filter((item) => item.isNew).length,
                })}
              />

              <View
                accessibilityLabel={t('watch.filter.label')}
                style={{
                  marginTop: 8,
                  marginHorizontal: 16,
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                {filters.map((value) => (
                  <Chip
                    key={value}
                    label={t(`watch.filter.${value}` as MessageKey)}
                    selected={filter === value}
                    onPress={() => setFilter(value)}
                  />
                ))}
              </View>

              {visible.length === 0 ? (
                <Text size={14} color="textMuted" style={{ padding: 20 }}>
                  {t('watch.empty')}
                </Text>
              ) : null}

              <Columns weights={[3, 2]} gap={16}>
                {updates.length > 0 ? (
                  <View>
                    <GroupTitle label={t('watch.newUpdates')} />
                    <Grid style={{ marginHorizontal: 16 }}>
                      {updates.map((item) => (
                        <UpdateCard key={item.id} item={item} />
                      ))}
                    </Grid>
                  </View>
                ) : null}
                {tracked.length > 0 ? (
                  <View>
                    <GroupTitle label={t('watch.tracked')} />
                    <ListGroup radius="lg" style={{ marginHorizontal: 16 }}>
                      {tracked.map((item) => (
                        <TrackedRow key={item.id} item={item} />
                      ))}
                    </ListGroup>
                  </View>
                ) : null}
              </Columns>
            </>
          );
        }}
      </QueryView>
    </Screen>
  );
}

function UpdateCard({ item }: { item: WatchItem }) {
  const addToList = useAddProductToList();
  const setReminder = useSetWatchReminder();
  const [added, setAdded] = useState(false);
  const tone = signalTone[item.signal.type];

  let action: ReactNode;
  if (item.signal.type === 'belowTarget') {
    action = (
      <TextLink
        label={added ? t('watch.addedToList') : t('watch.addToList')}
        weight={600}
        onPress={() => {
          addToList.mutate({ productId: item.productId });
          setAdded(true);
        }}
      />
    );
  } else if (item.signal.type === 'waitForSale') {
    action = (
      <TextLink
        label={item.reminderSet ? t('watch.reminded') : t('watch.remind')}
        weight={600}
        color="blue"
        onPress={() => setReminder.mutate({ id: item.id, reminderSet: !item.reminderSet })}
      />
    );
  } else {
    action = (
      <TextLink
        label={t('watch.toChart')}
        weight={600}
        onPress={() => openHistory(item.productId)}
      />
    );
  }

  return (
    <View
      style={{
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        // The design's colored stripe sits on the right, which is the start side in RTL.
        borderStartWidth: 4,
        borderStartColor: colors[tone.accent],
        gap: 6,
        flexGrow: 1,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 8,
        }}
      >
        <Text accessibilityRole="header" size={14} weight={600} style={{ flex: 1 }}>
          {item.productName}
        </Text>
        <Text size={15} weight={700} color={item.signal.type === 'belowTarget' ? 'green' : 'text'}>
          {price(item.priceAgorot)}
        </Text>
      </View>
      <Text size={12} lineHeight={17} color="textSecondary">
        {longSignal(item)}
      </Text>
      <View style={{ flexDirection: 'row' }}>{action}</View>
    </View>
  );
}

function TrackedRow({ item }: { item: WatchItem }) {
  return (
    <PressableRow
      onPress={() => openHistory(item.productId)}
      accessibilityLabel={`${item.productName}. ${shortSignal(item)}. ${price(item.priceAgorot)}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 9,
        paddingHorizontal: 14,
      }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text size={14} weight={600}>
          {item.productName}
        </Text>
        <Text size={12} color="textMuted">
          {shortSignal(item)}
        </Text>
      </View>
      <Sparkline values={item.sparkline} width={48} height={20} />
      {/* flex-end is the left edge in RTL on every platform (textAlign is not). */}
      <View style={{ minWidth: 60, alignItems: 'flex-end' }}>
        <Text size={14} weight={700}>
          {price(item.priceAgorot)}
        </Text>
      </View>
    </PressableRow>
  );
}
