import type { OfferNote, Product, ProductComparison, StoreOffer } from '@app/types';
import {
  Button,
  colors,
  Columns,
  Icon,
  IconButton,
  ListGroup,
  PressableRow,
  PriceTag,
  SectionHeader,
  Sparkline,
  Text,
} from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DEFAULT_LIST_ID, useAddProductToList } from '@/features/lists/hooks';
import { QueryView } from '@/features/shell/QueryView';
import { BackHeader, Screen } from '@/features/shell/Screen';
import { km, price, storeName, t, timeAgo, unitPriceText } from '@/i18n';

import { useComparison, useToggleWatch } from './hooks';

/** One product's price at every nearby branch, with the user's clubs applied. */
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const comparison = useComparison(id);
  const toggleWatch = useToggleWatch(id);
  const addToList = useAddProductToList(DEFAULT_LIST_ID);
  const [added, setAdded] = useState(false);

  const isWatched = comparison.data?.isWatched ?? false;
  const watchLabel = isWatched ? t('compare.watching') : t('compare.alert');

  return (
    <Screen
      title={comparison.data?.product.name ?? t('compare.title')}
      header={
        <BackHeader
          title={t('compare.title')}
          fallback="/compare"
          trailing={
            <IconButton
              icon="bell"
              accessibilityLabel={watchLabel}
              onPress={() => toggleWatch.mutate()}
            />
          }
        />
      }
      footer={
        comparison.data ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              label={added ? t('compare.addedToList') : t('compare.addToList')}
              variant="dark"
              height={48}
              fontSize={15}
              style={{ flex: 1 }}
              onPress={() => {
                addToList.mutate({ productId: id });
                setAdded(true);
              }}
            />
            <Button
              label={watchLabel}
              variant="outline"
              height={48}
              fontSize={15}
              onPress={() => toggleWatch.mutate()}
            />
          </View>
        ) : null
      }
    >
      <QueryView query={comparison}>{(data) => <Comparison data={data} />}</QueryView>
    </Screen>
  );
}

function offerNoteText(note: OfferNote | undefined): string | undefined {
  if (!note) return undefined;
  switch (note.type) {
    case 'multiBuy':
      return t('offer.multiBuy', { quantity: note.quantity, total: price(note.totalAgorot) });
    case 'clubPercent':
      return t('offer.clubPercent', { club: note.clubName, percent: note.percent });
    case 'clubPrice':
      return t('offer.clubPrice');
  }
}

function Comparison({ data }: { data: ProductComparison }) {
  return (
    <>
      <ProductHeader product={data.product} />
      <Columns weights={[2, 3]} gap={16}>
        <View>
          <BestPrice data={data} />
          <HistoryTeaser data={data} />
        </View>
        <View>
          <SectionHeader
            title={t('compare.nearby')}
            note={t('compare.nearbyNote', { km: km(data.radiusMeters) })}
          />
          <ListGroup style={{ marginHorizontal: 16 }}>
            {data.offers.map((offer, index) => (
              <OfferRow
                key={offer.store.id}
                offer={offer}
                product={data.product}
                isBest={index === 0}
              />
            ))}
          </ListGroup>
          <Text size={12} color="textMuted" style={{ paddingTop: 10, paddingHorizontal: 20 }}>
            {t('compare.updated', { when: timeAgo(data.updatedAt) })}
          </Text>
        </View>
      </Columns>
    </>
  );
}

function ProductHeader({ product }: { product: Product }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 14,
        alignItems: 'center',
        paddingTop: 4,
        paddingHorizontal: 20,
        paddingBottom: 16,
      }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          backgroundColor: colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="bottle" size={30} color={colors.green} strokeWidth={1.6} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text accessibilityRole="header" size={20} weight={700} lineHeight={25}>
          {product.name}
        </Text>
        <Text size={13} color="textMuted">
          {t('compare.productMeta', { package: product.packageLabel, barcode: product.barcode })}
        </Text>
      </View>
    </View>
  );
}

function BestPrice({ data }: { data: ProductComparison }) {
  const best = data.offers[0]!;
  const note = offerNoteText(best.note);
  return (
    <View
      style={{
        marginHorizontal: 16,
        padding: 16,
        borderRadius: 18,
        backgroundColor: colors.green,
        gap: 10,
      }}
    >
      <Text size={13} weight={500} color="onDark" style={{ opacity: 0.9 }}>
        {t('compare.best')}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <View>
          <Text size={34} weight={700} color="onDark" lineHeight={40}>
            {price(best.priceAgorot)}
          </Text>
          <Text size={12} color="onDark" style={{ opacity: 0.85 }}>
            {unitPriceText(best.priceAgorot, data.product.unitType, data.product.unitQuantity)}
          </Text>
        </View>
        <Text size={14} weight={500} color="onDark" style={{ flexShrink: 1 }}>
          {`${storeName(best.store)}${t('common.separator')}${km(best.store.distanceMeters)}`}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {note ? <HeroBadge label={note} /> : null}
        {data.lowestInMonths ? (
          <HeroBadge label={t('compare.lowestInMonths', { months: data.lowestInMonths })} />
        ) : null}
      </View>
    </View>
  );
}

function HeroBadge({ label }: { label: string }) {
  return (
    <View
      style={{
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 999,
        backgroundColor: 'rgba(255,255,255,0.18)',
      }}
    >
      <Text size={12} weight={500} color="onDark">
        {label}
      </Text>
    </View>
  );
}

function HistoryTeaser({ data }: { data: ProductComparison }) {
  return (
    <PressableRow
      onPress={() =>
        router.push({ pathname: '/product/[id]/history', params: { id: data.product.id } })
      }
      style={{
        marginTop: 12,
        marginHorizontal: 16,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <Sparkline
        values={data.history.sparkline}
        width={72}
        height={28}
        color={colors.green}
        strokeWidth={2}
      />
      <View style={{ flex: 1, gap: 2 }}>
        <Text size={14} weight={600}>
          {t('compare.history.title')}
        </Text>
        <Text size={12} color="textMuted">
          {t('compare.history.summary', {
            months: data.history.months,
            avg: price(data.history.averageAgorot),
            min: price(data.history.minAgorot),
          })}
        </Text>
      </View>
      <Icon name="forward" size={18} color={colors.textMuted} />
    </PressableRow>
  );
}

function OfferRow({
  offer,
  product,
  isBest,
}: {
  offer: StoreOffer;
  product: Product;
  isBest: boolean;
}) {
  const note = offerNoteText(offer.note);
  // As in the design: the shelf price is struck through only for club discounts.
  const showShelf =
    offer.shelfPriceAgorot !== offer.priceAgorot && offer.note?.type === 'clubPercent';
  const details = [km(offer.store.distanceMeters), note]
    .filter(Boolean)
    .join(t('common.separator'));
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text size={14} weight={600}>
          {storeName(offer.store)}
        </Text>
        <Text size={12} color="textMuted">
          {details}
        </Text>
      </View>
      <PriceTag
        price={price(offer.priceAgorot)}
        highlight={isBest}
        was={showShelf ? price(offer.shelfPriceAgorot) : undefined}
        wasLabel={t('offer.shelfPrice', { price: price(offer.shelfPriceAgorot) })}
        unit={unitPriceText(offer.priceAgorot, product.unitType, product.unitQuantity)}
      />
    </View>
  );
}
