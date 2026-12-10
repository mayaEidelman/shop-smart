import type { ProductSearchResult } from '@app/types';
import { colors, fontFamily, Grid, Icon, IconButton, PressableRow, Text, TextLink } from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { GroupTitle, PageTitle, Screen } from '@/features/shell/Screen';
import { price, t, unitPriceText } from '@/i18n';

import { BarcodeScanner } from './BarcodeScanner';
import { useProductSearch } from './hooks';

/** Compare tab: find a product by name or barcode, then open its price comparison. */
export default function SearchScreen() {
  const params = useLocalSearchParams<{ scan?: string; barcode?: string }>();
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState(params.barcode);
  const [scanning, setScanning] = useState(params.scan === '1');

  // Home's barcode button links here with ?scan=1 (also when this tab is already mounted).
  const [seenScanParam, setSeenScanParam] = useState(params.scan);
  if (params.scan !== seenScanParam) {
    setSeenScanParam(params.scan);
    if (params.scan === '1') setScanning(true);
  }

  const search = useProductSearch(query, barcode);

  const onScanned = (code: string) => {
    setScanning(false);
    setQuery('');
    setBarcode(code);
    router.setParams({ scan: undefined, barcode: code });
  };

  const clearBarcode = () => {
    setBarcode(undefined);
    router.setParams({ barcode: undefined });
  };

  const heading = barcode
    ? t('search.barcodeResult', { barcode })
    : query.trim()
      ? t('search.results')
      : t('search.popular');

  return (
    <Screen title={t('tabs.compare')}>
      <PageTitle title={t('search.title')} subtitle={t('search.subtitle')} />

      <View
        style={{ marginTop: 8, marginHorizontal: 16, flexDirection: 'row', gap: 8, maxWidth: 720 }}
      >
        <View
          style={{
            flex: 1,
            height: 48,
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
          <TextInput
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              if (barcode) clearBarcode();
            }}
            accessibilityLabel={t('search.label')}
            placeholder={t('search.placeholder')}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            autoCorrect={false}
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              fontFamily: fontFamily[400],
              fontSize: 15,
              color: colors.text,
              outlineWidth: 0,
            }}
          />
        </View>
        <IconButton
          icon="barcode"
          variant="surface"
          size={48}
          accessibilityLabel={t('search.scan')}
          onPress={() => setScanning(true)}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingEnd: 20,
        }}
      >
        <GroupTitle label={heading} />
        {barcode ? <TextLink label={t('search.clearBarcode')} onPress={clearBarcode} /> : null}
      </View>

      <QueryView query={search}>
        {(data) =>
          data.results.length === 0 ? (
            <Text size={14} color="textMuted" style={{ paddingHorizontal: 20 }}>
              {barcode
                ? t('search.barcodeNotFound', { barcode })
                : t('search.noResults', { q: query.trim() })}
            </Text>
          ) : (
            <Grid wideColumns={3} style={{ marginHorizontal: 16 }}>
              {data.results.map((result) => (
                <ResultCard key={result.product.id} result={result} />
              ))}
            </Grid>
          )
        }
      </QueryView>

      <BarcodeScanner
        visible={scanning}
        onClose={() => {
          setScanning(false);
          router.setParams({ scan: undefined });
        }}
        onScanned={onScanned}
      />
    </Screen>
  );
}

function ResultCard({ result }: { result: ProductSearchResult }) {
  const { product } = result;
  return (
    <PressableRow
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
      style={{
        padding: 14,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="bottle" size={22} color={colors.green} strokeWidth={1.6} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text size={15} weight={600} numberOfLines={1}>
          {product.name}
        </Text>
        <Text size={12} color="textMuted" numberOfLines={1}>
          {`${product.packageLabel}${t('common.separator')}${t('search.stores', { count: result.storeCount })}`}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text size={15} weight={700} color="green">
          {t('search.from', { price: price(result.fromAgorot) })}
        </Text>
        <Text size={11} color="textMuted">
          {unitPriceText(result.fromAgorot, product.unitType, product.unitQuantity)}
        </Text>
      </View>
    </PressableRow>
  );
}
