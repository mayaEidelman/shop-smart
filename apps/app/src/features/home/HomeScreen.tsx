import type { BasketResult, ClubPerk, HomeSummary, WatchItem } from '@app/types';
import {
  Card,
  colors,
  Columns,
  Icon,
  IconButton,
  ListGroup,
  PressableRow,
  SectionHeader,
  StatusDot,
  Text,
} from '@app/ui';
import { router } from 'expo-router';
import { View } from 'react-native';

import { useBasketResult } from '@/features/basket/hooks';
import { DEFAULT_LIST_ID } from '@/features/lists/hooks';
import { QueryView } from '@/features/shell/QueryView';
import { Screen } from '@/features/shell/Screen';
import { useWatchList } from '@/features/watch/hooks';
import { shortSignal, signalTone } from '@/features/watch/signals';
import { greeting, monthFull, price, storeName, t, tp } from '@/i18n';

import { useHome } from './hooks';

export default function HomeScreen() {
  const home = useHome();
  const watch = useWatchList();
  const basket = useBasketResult(DEFAULT_LIST_ID);

  return (
    <Screen title={t('tabs.home')}>
      <QueryView query={home}>
        {(data) => (
          <>
            <Header data={data} />
            <SearchBar />
            <Columns weights={[1, 1]}>
              <View>
                <SavingsCard data={data} />
                {basket.data ? <BasketTeaser result={basket.data} /> : null}
              </View>
              <View>
                {watch.data ? <WatchHighlights items={watch.data.items} /> : null}
                <Perks perks={data.perks} />
              </View>
            </Columns>
          </>
        )}
      </QueryView>
    </Screen>
  );
}

function Header({ data }: { data: HomeSummary }) {
  return (
    <View
      style={{
        paddingTop: 24,
        paddingHorizontal: 20,
        paddingBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}
    >
      <View style={{ gap: 2 }}>
        <Text size={13} color="textMuted">
          {greeting(data.firstName)}
        </Text>
        <Text accessibilityRole="header" size={26} weight={700} lineHeight={32}>
          {t('home.title')}
        </Text>
      </View>
      <IconButton
        icon="bell"
        variant="surface"
        badge={data.unreadAlerts > 0}
        accessibilityLabel={
          data.unreadAlerts > 0
            ? t('home.alerts', { count: data.unreadAlerts })
            : t('home.alertsNone')
        }
        onPress={() => router.navigate('/watch')}
      />
    </View>
  );
}

function SearchBar() {
  return (
    <View
      style={{
        marginTop: 4,
        marginHorizontal: 16,
        flexDirection: 'row',
        gap: 8,
        maxWidth: 720,
      }}
    >
      <PressableRow
        onPress={() => router.navigate('/compare')}
        accessibilityLabel={t('home.search')}
        style={{
          flex: 1,
          height: 46,
          paddingHorizontal: 14,
          borderRadius: 14,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <Icon name="search" size={18} color={colors.textMuted} />
        <Text size={14} color="textMuted">
          {t('home.search')}
        </Text>
      </PressableRow>
      <IconButton
        icon="barcode"
        variant="surface"
        size={46}
        accessibilityLabel={t('home.scan')}
        onPress={() => router.navigate({ pathname: '/compare', params: { scan: '1' } })}
      />
    </View>
  );
}

function SavingsCard({ data }: { data: HomeSummary }) {
  return (
    <View
      accessibilityLabel={t('home.savings.label')}
      style={{
        marginTop: 12,
        marginHorizontal: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: colors.text,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text size={12} color="onDark" style={{ opacity: 0.8 }}>
          {t('home.savings.title', { month: monthFull(data.savingsMonth) })}
        </Text>
        <Text size={24} weight={700} color="onDark" lineHeight={30}>
          {price(data.basketSavingsAgorot + data.clubSavingsAgorot, 'auto')}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <SavingsPart label={t('home.savings.basket')} agorot={data.basketSavingsAgorot} />
        <SavingsPart label={t('home.savings.clubs')} agorot={data.clubSavingsAgorot} />
      </View>
    </View>
  );
}

function SavingsPart({ label, agorot }: { label: string; agorot: number }) {
  return (
    <View style={{ gap: 2 }}>
      <Text size={12} color="onDark" style={{ opacity: 0.75 }}>
        {label}
      </Text>
      <Text size={14} weight={600} color="onDark">
        {price(agorot, 'auto')}
      </Text>
    </View>
  );
}

function BasketTeaser({ result }: { result: BasketResult }) {
  const plan =
    result.plans.find((p) => p.storeCount === result.recommendedStoreCount) ?? result.plans[0]!;
  const title =
    plan.storeCount === 1
      ? t('home.basket.titleOne', { total: price(plan.totalAgorot) })
      : t('home.basket.title', {
          total: price(plan.totalAgorot),
          stores: tp('count.stores', plan.storeCount),
        });
  return (
    <PressableRow
      onPress={() => router.push({ pathname: '/list/[id]/result', params: { id: result.listId } })}
      style={{
        marginTop: 10,
        marginHorizontal: 16,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: colors.green,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <Text size={12} color="onDark" style={{ opacity: 0.9 }}>
          {t('home.basket.meta', {
            list: result.listName,
            products: tp('count.products', result.itemCount),
          })}
        </Text>
        <Text size={17} weight={700} color="onDark">
          {title}
        </Text>
        <Text size={12} color="onDark" style={{ opacity: 0.9 }}>
          {plan.stops.map((stop) => storeName(stop.store)).join(t('home.basket.joiner'))}
        </Text>
      </View>
      <Icon name="forward" size={20} color={colors.onDark} />
    </PressableRow>
  );
}

function WatchHighlights({ items }: { items: WatchItem[] }) {
  const fresh = items.filter((item) => item.isNew).slice(0, 3);
  if (fresh.length === 0) return null;
  return (
    <>
      <SectionHeader
        title={t('home.watch.title')}
        actionLabel={t('home.watch.all', { count: items.length })}
        onAction={() => router.navigate('/watch')}
      />
      <ListGroup style={{ marginHorizontal: 16 }}>
        {fresh.map((item) => (
          <WatchRow key={item.id} item={item} />
        ))}
      </ListGroup>
    </>
  );
}

function WatchRow({ item }: { item: WatchItem }) {
  const tone = signalTone[item.signal.type];
  return (
    <PressableRow
      accessibilityLabel={`${item.productName}. ${shortSignal(item)}`}
      onPress={() =>
        router.push({ pathname: '/product/[id]/history', params: { id: item.productId } })
      }
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        paddingHorizontal: 14,
      }}
    >
      <StatusDot color={tone.accent} />
      <View style={{ flex: 1, gap: 1 }}>
        <Text size={14} weight={600}>
          {item.productName}
        </Text>
        <Text size={12} color={tone.text}>
          {shortSignal(item)}
        </Text>
      </View>
      <Icon name="forward" size={16} color={colors.green} />
    </PressableRow>
  );
}

function Perks({ perks }: { perks: ClubPerk[] }) {
  return (
    <>
      <SectionHeader
        title={t('home.perks.title')}
        actionLabel={t('home.perks.wallet')}
        onAction={() => router.navigate('/clubs')}
      />
      <View style={{ marginHorizontal: 16, flexDirection: 'row', gap: 8 }}>
        {perks.map((perk) => (
          <Card key={perk.id} radius="lg" style={{ flex: 1, padding: 12, gap: 4 }}>
            <Text size={11} weight={600} color="green">
              {perk.source}
            </Text>
            <Text size={14} weight={600} lineHeight={18}>
              {perk.title}
            </Text>
            <Text size={11} color="textMuted">
              {perk.detail}
            </Text>
          </Card>
        ))}
      </View>
    </>
  );
}
