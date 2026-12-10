import type { ListItem, ShoppingList } from '@app/types';
import {
  Avatar,
  Button,
  Card,
  colors,
  Columns,
  fontFamily,
  Icon,
  IconButton,
  ListGroup,
  Stepper,
  Text,
  useIsWide,
  type ColorName,
} from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useStoreSettings } from '@/features/basket/hooks';
import { BarcodeScanner } from '@/features/compare/BarcodeScanner';
import { QueryView } from '@/features/shell/QueryView';
import { BackHeader, Screen } from '@/features/shell/Screen';
import { priceRangeText, t, tp } from '@/i18n';

import { useAddByBarcode, useAddListItem, useList, useSetListQuantity } from './hooks';

/** One shopping list: add items, change quantities, then find the cheapest basket. */
export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = useList(id);
  const wide = useIsWide();
  const hasItems = (list.data?.items.length ?? 0) > 0;

  return (
    <Screen
      title={list.data?.name ?? t('lists.title')}
      header={<BackHeader title={list.data?.name ?? ''} fallback="/basket" />}
      // Wide screens show the actions in the side column instead.
      footer={wide ? undefined : <BasketActions listId={id} enabled={hasItems} />}
    >
      <QueryView query={list}>
        {(data) => (
          <Columns weights={[3, 2]} gap={16}>
            <ListBody list={data} />
            {wide ? (
              <Card style={{ marginTop: 16, marginHorizontal: 16, padding: 16, gap: 6 }}>
                <BasketActions listId={id} enabled={hasItems} />
              </Card>
            ) : null}
          </Columns>
        )}
      </QueryView>
    </Screen>
  );
}

function BasketActions({ listId, enabled }: { listId: string; enabled: boolean }) {
  const settings = useStoreSettings();
  const storesLabel = settings.data
    ? t('list.storesLink', {
        auto: settings.data.autoStores.length + settings.data.moreAutoStores,
        added: settings.data.addedStores.length,
      })
    : undefined;
  return (
    <>
      <Button
        label={t('list.findBasket')}
        variant="primary"
        disabled={!enabled}
        onPress={() => router.push({ pathname: '/list/[id]/result', params: { id: listId } })}
      />
      {storesLabel ? (
        <Button
          label={storesLabel}
          variant="link"
          height={40}
          fontSize={14}
          onPress={() => router.push({ pathname: '/list/[id]/stores', params: { id: listId } })}
        />
      ) : null}
    </>
  );
}

function ListBody({ list }: { list: ShoppingList }) {
  const products = tp('count.products', list.items.length);
  return (
    <View>
      <View
        style={{
          paddingTop: 4,
          paddingHorizontal: 20,
          paddingBottom: 8,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Text size={13} color="textMuted" style={{ flex: 1 }}>
          {list.sharedWithFamily
            ? t('list.metaShared', { products })
            : t('list.meta', { products })}
        </Text>
        {list.members.length > 0 ? (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={t('list.sharedWith', {
              names: list.members.map((m) => m.name).join(t('list.namesJoiner')),
            })}
            style={{ flexDirection: 'row' }}
          >
            {list.members.map((member, index) => (
              <View key={member.id} style={index > 0 && { marginStart: -10 }}>
                <Avatar initial={member.name.charAt(0)} tone={member.tone} />
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <AddItemBar listId={list.id} />

      {list.items.length === 0 ? (
        <Text size={14} color="textMuted" style={{ padding: 20 }}>
          {t('list.empty')}
        </Text>
      ) : (
        <ListGroup style={{ marginTop: 12, marginHorizontal: 16 }}>
          {list.items.map((item) => (
            <ItemRow key={item.id} listId={list.id} item={item} />
          ))}
        </ListGroup>
      )}
    </View>
  );
}

function AddItemBar({ listId }: { listId: string }) {
  const [name, setName] = useState('');
  const [scanning, setScanning] = useState(false);
  const [missingBarcode, setMissingBarcode] = useState<string>();
  const addItem = useAddListItem(listId);
  const addByBarcode = useAddByBarcode(listId);

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addItem.mutate({ name: trimmed });
    setName('');
  };

  const onScanned = (barcode: string) => {
    setScanning(false);
    setMissingBarcode(undefined);
    addByBarcode.mutate({ barcode }, { onError: () => setMissingBarcode(barcode) });
  };

  return (
    <>
      <View style={{ marginTop: 6, marginHorizontal: 16, flexDirection: 'row', gap: 8 }}>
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
          <Icon name="plus" size={18} color={colors.textMuted} />
          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={submit}
            returnKeyType="done"
            submitBehavior="submit"
            accessibilityLabel={t('list.addLabel')}
            placeholder={t('list.addPlaceholder')}
            placeholderTextColor={colors.textMuted}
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
          iconSize={22}
          accessibilityLabel={t('list.scan')}
          onPress={() => setScanning(true)}
        />
      </View>
      {missingBarcode ? (
        <Text size={13} color="orangeText" style={{ paddingTop: 8, paddingHorizontal: 20 }}>
          {t('search.barcodeNotFound', { barcode: missingBarcode })}
        </Text>
      ) : null}
      <BarcodeScanner visible={scanning} onClose={() => setScanning(false)} onScanned={onScanned} />
    </>
  );
}

function itemDetail(item: ListItem): { text: string; color: ColorName } | undefined {
  if (item.warning === 'raisedBeforeSale') {
    return { text: t('list.raisedBeforeSale'), color: 'orangeText' };
  }
  if (item.unit === 'kg') {
    return { text: t('list.byWeight', { quantity: item.quantity }), color: 'textMuted' };
  }
  const range = item.priceRange
    ? priceRangeText(item.priceRange.min, item.priceRange.max)
    : undefined;
  if (item.substituteAllowed) {
    return {
      text: [t('list.substitute'), range].filter(Boolean).join(t('common.separator')),
      color: 'green',
    };
  }
  return range ? { text: range, color: 'textMuted' } : undefined;
}

function ItemRow({ listId, item }: { listId: string; item: ListItem }) {
  const setQuantity = useSetListQuantity(listId);
  const detail = itemDetail(item);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 9,
        paddingHorizontal: 14,
      }}
    >
      <View style={{ flex: 1, gap: 1 }}>
        <Text size={14} weight={600}>
          {item.name}
        </Text>
        {detail ? (
          <Text size={12} color={detail.color}>
            {detail.text}
          </Text>
        ) : null}
      </View>
      <Stepper
        value={item.quantity}
        decrementLabel={
          item.quantity === 1
            ? t('list.remove', { name: item.name })
            : t('list.decrease', { name: item.name })
        }
        incrementLabel={t('list.increase', { name: item.name })}
        onDecrement={() => setQuantity.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
        onIncrement={() => setQuantity.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
      />
    </View>
  );
}
