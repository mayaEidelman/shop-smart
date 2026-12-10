import type { BasketPlan, BasketResult, BasketStop } from '@app/types';
import { Button, Card, colors, Columns, Grid, Icon, Text } from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { BackHeader, Screen } from '@/features/shell/Screen';
import { amount, km, price, storeName, t, tp } from '@/i18n';

import { useBasketResult } from './hooks';

/** The split-basket result: best plan next to the 1-store and more-stores alternatives. */
export default function BasketResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const basket = useBasketResult(id);
  return (
    <Screen
      title={t('basket.title')}
      header={
        <BackHeader
          title={t('basket.title')}
          subtitle={
            basket.data
              ? t('basket.subtitle', {
                  list: basket.data.listName,
                  products: tp('count.products', basket.data.itemCount),
                })
              : undefined
          }
          fallback={{ pathname: '/list/[id]', params: { id } }}
        />
      }
      footer={
        <>
          <Button label={t('basket.go')} variant="dark" disabled={basket.data?.itemCount === 0} />
          <Button
            label={t('basket.changeStores')}
            variant="link"
            height={40}
            fontSize={14}
            onPress={() => router.push({ pathname: '/list/[id]/stores', params: { id } })}
          />
        </>
      }
    >
      <QueryView query={basket}>
        {(data) =>
          data.itemCount === 0 ? (
            <Text size={14} color="textMuted" style={{ padding: 20 }}>
              {t('basket.empty')}
            </Text>
          ) : (
            <BasketBody result={data} />
          )
        }
      </QueryView>
    </Screen>
  );
}

function BasketBody({ result }: { result: BasketResult }) {
  const [storeCount, setStoreCount] = useState(result.recommendedStoreCount);
  const plan = result.plans.find((p) => p.storeCount === storeCount) ?? result.plans[0]!;
  const singleStore = result.plans.find((p) => p.storeCount === 1);
  const saving = singleStore ? singleStore.totalAgorot - plan.totalAgorot : 0;
  const hasDelivery = plan.stops.some((stop) => stop.store.kind === 'online');
  const stores = tp('count.stores', plan.storeCount);

  return (
    <Columns weights={[2, 3]} gap={16}>
      <View>
        <View
          style={{
            marginTop: 10,
            marginHorizontal: 16,
            padding: 16,
            borderRadius: 18,
            backgroundColor: colors.green,
            gap: 4,
          }}
        >
          <Text size={13} color="onDark" style={{ opacity: 0.9 }}>
            {hasDelivery
              ? t('basket.hero.withDelivery', { stores })
              : t('basket.hero.noDelivery', { stores })}
          </Text>
          <Text size={36} weight={700} color="onDark" lineHeight={42}>
            {price(plan.totalAgorot)}
          </Text>
          <Text size={13} weight={500} color="onDark">
            {saving > 0 ? t('basket.saves', { amount: price(saving) }) : t('basket.singleStore')}
          </Text>
        </View>

        <View
          accessibilityRole="tablist"
          accessibilityLabel={t('basket.plans')}
          style={{ marginTop: 12, marginHorizontal: 16, flexDirection: 'row', gap: 8 }}
        >
          {result.plans.map((p) => (
            <PlanButton
              key={p.storeCount}
              plan={p}
              selected={p.storeCount === plan.storeCount}
              recommended={p.storeCount === result.recommendedStoreCount}
              onPress={() => setStoreCount(p.storeCount)}
            />
          ))}
        </View>

        {result.excluded.map((excluded) => (
          <View
            key={excluded.store.id}
            style={{
              marginTop: 10,
              marginHorizontal: 16,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 12,
              backgroundColor: colors.segmentTrack,
              flexDirection: 'row',
              gap: 10,
              alignItems: 'flex-start',
            }}
          >
            <Icon name="info" size={18} color={colors.textSecondary} />
            <Text size={12} lineHeight={18} color="textSecondary" style={{ flex: 1 }}>
              {t('basket.excluded', {
                store: storeName(excluded.store),
                min: price(excluded.minOrderAgorot, 'auto'),
                fee: price(excluded.deliveryFeeAgorot),
              })}
            </Text>
          </View>
        ))}
      </View>

      <Grid
        wideColumns={plan.stops.length > 1 ? 2 : 1}
        style={{ marginTop: 12, marginHorizontal: 16 }}
      >
        {plan.stops.map((stop, index) => (
          <StopCard key={stop.store.id} stop={stop} number={index + 1} />
        ))}
      </Grid>
    </Columns>
  );
}

function PlanButton({
  plan,
  selected,
  recommended,
  onPress,
}: {
  plan: BasketPlan;
  selected: boolean;
  recommended: boolean;
  onPress: () => void;
}) {
  let note: { text: string; color: 'textMuted' | 'greenDark' | 'orangeText' };
  if (recommended) note = { text: t('basket.best'), color: 'greenDark' };
  else if (!plan.worthIt) note = { text: t('basket.notWorth'), color: 'orangeText' };
  else
    note = {
      text: plan.stops.map((s) => s.store.chainName).join(t('home.basket.joiner')),
      color: 'textMuted',
    };

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          paddingVertical: 10,
          paddingHorizontal: 8,
          borderRadius: 12,
          alignItems: 'center',
          gap: 2,
        },
        selected
          ? { borderWidth: 2, borderColor: colors.green, backgroundColor: colors.greenSoft }
          : { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text size={11} weight={selected ? 600 : 400} color={selected ? 'greenDark' : 'textMuted'}>
        {tp('count.stores', plan.storeCount)}
      </Text>
      <Text size={15} weight={700}>
        {amount(plan.totalAgorot)}
      </Text>
      <Text size={10.5} color={note.color} numberOfLines={1}>
        {note.text}
      </Text>
    </Pressable>
  );
}

function StopCard({ stop, number }: { stop: BasketStop; number: number }) {
  const subtitle = stop.onMyWay
    ? t('basket.stop.onMyWay')
    : [
        t('basket.stop.distance', { km: km(stop.store.distanceMeters) }),
        stop.clubName ? t('basket.stop.club', { club: stop.clubName }) : undefined,
      ]
        .filter(Boolean)
        .join(t('common.separator'));

  return (
    <Card style={{ paddingVertical: 12, paddingHorizontal: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: colors.text,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size={13} weight={700} color="onDark">
            {number}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" size={15} weight={600}>
            {storeName(stop.store)}
          </Text>
          <Text size={12} color="textMuted">
            {subtitle}
          </Text>
        </View>
        <Text size={16} weight={700}>
          {price(stop.subtotalAgorot)}
        </Text>
      </View>
      <Text size={13} lineHeight={19} color="textSecondary">
        {stop.items
          .map((item) =>
            item.quantity > 1
              ? t('basket.item', { name: item.name, quantity: item.quantity })
              : item.name,
          )
          .join(t('common.separator'))}
      </Text>
    </Card>
  );
}
