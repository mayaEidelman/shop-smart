import { checkSale, percentChange, saleVerdict, type SaleVerdict } from '@app/core';
import type { HistoryRange, PriceHistory } from '@app/types';
import { Button, Card, colors, Columns, Icon, SegmentedControl, Text } from '@app/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { BackHeader, Screen } from '@/features/shell/Screen';
import { amount, dayMonth, monthOf, price, storeName, t, tp, type MessageKey } from '@/i18n';

import { usePriceHistory, useSetPriceAlert } from './hooks';
import { PriceChart } from './PriceChart';

const ranges: HistoryRange[] = ['1m', '3m', '6m', '1y'];

type Sale = NonNullable<PriceHistory['sale']>;

/** Price history for one product, with the fake-sale check (docs/PLAN.md). */
export default function HistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [range, setRange] = useState<HistoryRange>('3m');
  const history = usePriceHistory(id, range);
  const setAlert = useSetPriceAlert(id);

  const data = history.data;
  const alertSet = data?.alertBelowAgorot !== undefined;
  const alertPrice = data?.alertBelowAgorot ?? data?.suggestedAlertAgorot;

  return (
    <Screen
      title={
        data
          ? `${t('history.title')}${t('common.separator')}${data.product.name}`
          : t('history.title')
      }
      header={
        <BackHeader
          title={t('history.title')}
          subtitle={
            data
              ? t('history.subtitle', { product: data.product.name, store: storeName(data.store) })
              : undefined
          }
          fallback={{ pathname: '/product/[id]', params: { id } }}
        />
      }
      footer={
        alertPrice !== undefined ? (
          <Button
            label={
              alertSet
                ? t('history.alertSet', { price: price(alertPrice) })
                : t('history.alertCta', { price: price(alertPrice) })
            }
            variant={alertSet ? 'outline' : 'dark'}
            height={50}
            fontSize={15}
            disabled={alertSet || setAlert.isPending}
            onPress={() => setAlert.mutate({ belowAgorot: alertPrice })}
          />
        ) : null
      }
    >
      <SegmentedControl
        accessibilityLabel={t('history.range.label')}
        options={ranges.map((value) => ({
          value,
          label: t(`history.range.${value}` as MessageKey),
        }))}
        value={range}
        onChange={setRange}
        style={{ marginTop: 12, marginHorizontal: 16, maxWidth: 480 }}
      />
      <QueryView query={history}>{(h) => <HistoryBody history={h} />}</QueryView>
    </Screen>
  );
}

function HistoryBody({ history }: { history: PriceHistory }) {
  const { sale } = history;
  const current = history.points[history.points.length - 1]!.priceAgorot;

  return (
    <Columns weights={[3, 2]} gap={16}>
      <View>
        <Card
          style={{
            marginTop: 12,
            marginHorizontal: 16,
            paddingTop: 14,
            paddingHorizontal: 16,
            paddingBottom: 10,
          }}
        >
          <PriceChart history={history} />
        </Card>
        <View style={{ marginTop: 12, marginHorizontal: 16, flexDirection: 'row', gap: 8 }}>
          <Stat
            label={sale ? t('history.stat.onSale') : t('history.stat.current')}
            value={price(current)}
          />
          <Stat
            label={t('history.stat.average', {
              range: t(`history.rangeShort.${history.range}` as MessageKey),
            })}
            value={price(history.averageAgorot)}
          />
          {sale ? (
            <Stat
              label={t('history.stat.low30')}
              value={price(sale.lowest30DaysBeforeSaleAgorot)}
            />
          ) : (
            <Stat label={t('history.stat.minimum')} value={price(history.minAgorot)} />
          )}
        </View>
      </View>
      {sale ? (
        <View>
          <SaleCheck history={history} sale={sale} />
          <DeclaredVsReal sale={sale} />
        </View>
      ) : null}
    </Columns>
  );
}

function SaleCheck({ history, sale }: { history: PriceHistory; sale: Sale }) {
  const verdict = saleVerdict({
    salePrice: sale.salePriceAgorot,
    average: history.averageAgorot,
    minimum: history.minAgorot,
    roseBeforeSale: sale.rise !== undefined,
  });
  const warn = sale.rise !== undefined || verdict.label === 'notRealDiscount';

  return (
    <View
      accessibilityLabel={t('history.check.label')}
      style={{
        marginTop: 12,
        marginHorizontal: 16,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: warn ? colors.orangeBorder : colors.border,
      }}
    >
      {sale.rise ? <RiseAlert sale={sale} rise={sale.rise} /> : null}
      <VerdictRow verdict={verdict} history={history} />
    </View>
  );
}

function RiseAlert({ sale, rise }: { sale: Sale; rise: NonNullable<Sale['rise']> }) {
  const gapDays = Math.round((Date.parse(sale.startDate) - Date.parse(rise.date)) / 86_400_000);
  const gap =
    gapDays >= 7 && gapDays % 7 === 0 ? tp('count.weeks', gapDays / 7) : tp('count.days', gapDays);
  return (
    <View
      style={{
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: colors.orangeSoft,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
      }}
    >
      <Icon name="warning" color={colors.orange} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text size={15} weight={700} color="orangeDark">
          {t('history.inflated.title')}
        </Text>
        <Text size={13} lineHeight={19} color="orangeInk">
          {t('history.inflated.body', {
            date: dayMonth(rise.date),
            from: price(rise.fromAgorot),
            to: price(rise.toAgorot),
            percent: percentChange(rise.fromAgorot, rise.toAgorot),
            gap,
          })}
        </Text>
      </View>
    </View>
  );
}

/** One row per label from docs/PLAN.md "Fake-sale detection". */
function VerdictRow({ verdict, history }: { verdict: SaleVerdict; history: PriceHistory }) {
  const rangeIn = t(`range.in.${history.range}` as MessageKey);
  const rangeOf = t(`range.of.${history.range}` as MessageKey);
  const percent = verdict.belowAveragePercent;

  switch (verdict.label) {
    case 'greatDeal':
      return (
        <Good title={t('sale.greatDeal.title')} body={t('sale.greatDeal.body', { rangeIn })} />
      );
    case 'realDiscount':
      return (
        <Good
          title={t('sale.realDiscount.title')}
          body={t('sale.realDiscount.body', { percent, rangeOf })}
        />
      );
    case 'inflatedStillGood':
      return <Good title={t('sale.inflatedStillGood.note', { rangeIn })} />;
    case 'inflatedPartial':
      return (
        <Neutral
          text={t('sale.inflatedPartial.note', {
            percent,
            rangeOf,
            month: monthOf(history.minDate),
            amount: amount(verdict.aboveMinimumAgorot),
          })}
        />
      );
    case 'notRealDiscount':
      return (
        <View
          style={{
            paddingVertical: 12,
            paddingHorizontal: 16,
            backgroundColor: colors.orangeSoft,
            gap: 2,
          }}
        >
          <Text size={14} weight={700} color="orangeDark">
            {t('sale.notReal.title')}
          </Text>
          <Text size={13} color="orangeInk">
            {t('sale.notReal.body', { rangeOf })}
          </Text>
        </View>
      );
  }
}

function Good({ title, body }: { title: string; body?: string }) {
  return (
    <View
      style={{
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: colors.greenSoft,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
      }}
    >
      <Icon name="check" color={colors.green} strokeWidth={2.2} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text size={14} weight={600} color="greenDark">
          {title}
        </Text>
        {body ? (
          <Text size={13} color="greenDark">
            {body}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

function Neutral({ text }: { text: string }) {
  return (
    <View
      style={{
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
      }}
    >
      <Icon name="info" color={colors.textSecondary} />
      <Text size={13} lineHeight={19} color="textSecondary" style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}

/** Declared discount vs. the real one (against the lowest price in the 30 days before). */
function DeclaredVsReal({ sale }: { sale: Sale }) {
  const check = checkSale({
    salePrice: sale.salePriceAgorot,
    priceBeforeSale: sale.priceBeforeSaleAgorot,
    lowest30DaysBeforeSale: sale.lowest30DaysBeforeSaleAgorot,
  });
  return (
    <>
      <Card
        radius="md"
        style={{
          marginTop: 12,
          marginHorizontal: 16,
          paddingVertical: 12,
          paddingHorizontal: 14,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text size={13} color="textSecondary">
          {`${t('history.declared')} `}
          <Text
            size={13}
            color="textSecondary"
            strike={check.realPercent !== check.declaredPercent}
          >
            {`${check.declaredPercent}%`}
          </Text>
        </Text>
        <Text size={14} weight={700} color="green">
          {t('history.real', { percent: check.realPercent })}
        </Text>
      </Card>
      <Text size={11} color="textMuted" style={{ marginTop: 6, marginHorizontal: 20 }}>
        {t('history.realNote')}
      </Text>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card radius="md" style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 12 }}>
      <Text size={11} color="textMuted">
        {label}
      </Text>
      <Text size={17} weight={700} style={{ marginTop: 2 }}>
        {value}
      </Text>
    </Card>
  );
}
