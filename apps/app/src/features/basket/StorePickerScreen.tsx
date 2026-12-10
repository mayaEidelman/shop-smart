import type { ShoppingMode, StoreChoice, StoreSettings } from '@app/types';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  colors,
  Columns,
  ListGroup,
  SegmentedControl,
  Stepper,
  Text,
  TextLink,
  Toggle,
} from '@app/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { BackHeader, Screen } from '@/features/shell/Screen';
import { km, price, storeName, t, type MessageKey } from '@/i18n';

import { useStoreSettings, useToggleStoreChoice, useUpdateStoreSettings } from './hooks';

const modes: ShoppingMode[] = ['delivery', 'inStore', 'combined'];
/** The extra-stop cost changes in steps of 5 ₪. */
const STOP_COST_STEP = 500;

/** Which stores the optimizer may use for this list (docs/PLAN.md, "Store selection"). */
export default function StorePickerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const settings = useStoreSettings();
  return (
    <Screen
      title={t('stores.title')}
      header={
        <BackHeader
          title={t('stores.title')}
          fallback={{ pathname: '/list/[id]', params: { id } }}
        />
      }
      footer={
        <Button
          label={t('stores.calculate')}
          variant="primary"
          onPress={() => router.push({ pathname: '/list/[id]/result', params: { id } })}
        />
      }
    >
      <QueryView query={settings}>{(data) => <StoresBody settings={data} />}</QueryView>
    </Screen>
  );
}

function StoresBody({ settings }: { settings: StoreSettings }) {
  const update = useUpdateStoreSettings();
  const toggleStore = useToggleStoreChoice();

  return (
    <>
      <View
        accessibilityLabel={t('stores.sets')}
        style={{
          marginTop: 6,
          marginHorizontal: 16,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {settings.sets.map((set) => (
          <Chip
            key={set.id}
            label={set.name}
            selected={set.id === settings.activeSetId}
            onPress={() => update.mutate({ activeSetId: set.id })}
          />
        ))}
        <Chip variant="dashed" label={t('stores.newSet')} />
      </View>

      <SegmentedControl
        accessibilityLabel={t('stores.mode.label')}
        options={modes.map((value) => ({ value, label: t(`stores.mode.${value}` as MessageKey) }))}
        value={settings.mode}
        onChange={(mode) => update.mutate({ mode })}
        style={{ marginTop: 12, marginHorizontal: 16, maxWidth: 560 }}
      />

      <Columns weights={[3, 2]} gap={16}>
        <View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingTop: 14,
              paddingHorizontal: 20,
              paddingBottom: 6,
            }}
          >
            <Text accessibilityRole="header" size={13} weight={600} color="textSecondary">
              {t('stores.auto', { km: km(settings.autoRadiusMeters) })}
            </Text>
            <TextLink label={t('stores.moreAuto', { count: settings.moreAutoStores })} size={12} />
          </View>
          <ListGroup radius="lg" style={{ marginHorizontal: 16 }}>
            {settings.autoStores.map((choice) => (
              <StoreRow
                key={choice.store.id}
                choice={choice}
                onToggle={() => toggleStore.mutate({ storeId: choice.store.id })}
              />
            ))}
          </ListGroup>

          <Text
            accessibilityRole="header"
            size={13}
            weight={600}
            color="textSecondary"
            style={{ paddingTop: 14, paddingHorizontal: 20, paddingBottom: 6 }}
          >
            {t('stores.added')}
          </Text>
          <ListGroup radius="lg" style={{ marginHorizontal: 16 }}>
            {settings.addedStores.map((choice) => (
              <StoreRow
                key={choice.store.id}
                choice={choice}
                detailed
                onToggle={() => toggleStore.mutate({ storeId: choice.store.id })}
              />
            ))}
          </ListGroup>

          <Button
            label={t('stores.addStore')}
            variant="dashed"
            height={44}
            fontSize={14}
            style={{ marginTop: 10, marginHorizontal: 16, borderRadius: 12 }}
          />
        </View>

        <Card
          radius="lg"
          style={{
            marginTop: 14,
            marginHorizontal: 16,
            paddingVertical: 12,
            paddingHorizontal: 14,
            gap: 10,
          }}
        >
          <SettingRow
            title={t('stores.farther')}
            note={t('stores.fartherNote', {
              km: km(settings.fartherRadiusMeters),
              amount: price(settings.fartherExtraSavingsAgorot, 'auto'),
            })}
          >
            <Toggle
              value={settings.searchFarther}
              onValueChange={(searchFarther) => update.mutate({ searchFarther })}
              accessibilityLabel={t('stores.farther')}
            />
          </SettingRow>
          <SettingRow title={t('stores.maxStores')} divider>
            <Stepper
              value={settings.maxStores}
              decrementLabel={t('common.less')}
              incrementLabel={t('common.more')}
              canDecrement={settings.maxStores > 1}
              canIncrement={settings.maxStores < 5}
              onDecrement={() => update.mutate({ maxStores: settings.maxStores - 1 })}
              onIncrement={() => update.mutate({ maxStores: settings.maxStores + 1 })}
            />
          </SettingRow>
          {/* Delivery-only plans have no stops to pay for. */}
          {settings.mode !== 'delivery' ? (
            <SettingRow title={t('stores.extraStop')} note={t('stores.extraStopNote')} divider>
              <Stepper
                value={settings.extraStopCostAgorot}
                format={(agorot) => price(agorot, 'auto')}
                decrementLabel={t('common.less')}
                incrementLabel={t('common.more')}
                canDecrement={settings.extraStopCostAgorot > 0}
                onDecrement={() =>
                  update.mutate({
                    extraStopCostAgorot: Math.max(0, settings.extraStopCostAgorot - STOP_COST_STEP),
                  })
                }
                onIncrement={() =>
                  update.mutate({
                    extraStopCostAgorot: settings.extraStopCostAgorot + STOP_COST_STEP,
                  })
                }
              />
            </SettingRow>
          ) : null}
        </Card>
      </Columns>
    </>
  );
}

function SettingRow({
  title,
  note,
  divider = false,
  children,
}: {
  title: string;
  note?: string;
  divider?: boolean;
  children: ReactNode;
}) {
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: 10 },
        divider && { borderTopWidth: 1, borderTopColor: colors.divider, paddingTop: 10 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text size={14} weight={600}>
          {title}
        </Text>
        {note ? (
          <Text size={12} color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function StoreRow({
  choice,
  detailed = false,
  onToggle,
}: {
  choice: StoreChoice;
  /** Added stores show a second line: route, delivery terms or "excluded". */
  detailed?: boolean;
  onToggle: () => void;
}) {
  const { store, selected } = choice;
  let detail: string | undefined;
  if (detailed) {
    if (!selected) detail = t('stores.excluded');
    else if (store.kind === 'online' && store.deliveryFeeAgorot !== undefined)
      detail = t('stores.deliveryTerms', {
        fee: price(store.deliveryFeeAgorot),
        min: price(store.minOrderAgorot ?? 0, 'auto'),
      });
    else if (choice.onMyWay) detail = t('stores.noStopCost', { km: km(store.distanceMeters) });
    else detail = km(store.distanceMeters);
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={storeName(store)}
      onPress={onToggle}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 14,
          minHeight: detailed ? 52 : 46,
        },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Checkbox checked={selected} />
      <View style={{ flex: 1 }}>
        <Text size={14} color={selected ? 'text' : 'textMuted'} strike={detailed && !selected}>
          {storeName(store)}
        </Text>
        {detail ? (
          <Text size={11} color="textMuted">
            {detail}
          </Text>
        ) : null}
      </View>
      {!detailed && store.kind === 'physical' ? (
        <Text size={12} color="textMuted">
          {km(store.distanceMeters)}
        </Text>
      ) : null}
      {detailed && selected && choice.onMyWay ? (
        <View
          style={{
            paddingVertical: 4,
            paddingHorizontal: 8,
            borderRadius: 999,
            backgroundColor: colors.greenSoft,
          }}
        >
          <Text size={11} weight={600} color="greenDark">
            {t('stores.onMyWay')}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
