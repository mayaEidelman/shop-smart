import type { ListSummary, ShoppingList } from '@app/types';
import { Button, colors, fontFamily, Grid, Icon, PressableRow, Text } from '@app/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { PageTitle, Screen } from '@/features/shell/Screen';
import { t, tp } from '@/i18n';

import { useCreateList, useLists } from './hooks';

/** Basket tab: the user's shopping lists. Each one opens, then finds its cheapest basket. */
export default function ListsScreen() {
  const lists = useLists();
  const [creating, setCreating] = useState(false);

  return (
    <Screen title={t('tabs.basket')}>
      <PageTitle
        title={t('lists.title')}
        subtitle={lists.data ? tp('count.lists', lists.data.lists.length) : undefined}
        trailing={
          creating ? null : (
            <Button
              label={t('lists.new')}
              variant="outline"
              height={40}
              fontSize={14}
              onPress={() => setCreating(true)}
            />
          )
        }
      />
      {creating ? <NewListForm onDone={() => setCreating(false)} /> : null}
      <QueryView query={lists}>
        {(data) =>
          data.lists.length === 0 ? (
            <Text size={14} color="textMuted" style={{ padding: 20 }}>
              {t('lists.empty')}
            </Text>
          ) : (
            <Grid wideColumns={3} style={{ marginTop: 8, marginHorizontal: 16 }}>
              {data.lists.map((list) => (
                <ListCard key={list.id} list={list} />
              ))}
            </Grid>
          )
        }
      </QueryView>
    </Screen>
  );
}

function ListCard({ list }: { list: ListSummary }) {
  const products = tp('count.products', list.itemCount);
  return (
    <PressableRow
      onPress={() => router.push({ pathname: '/list/[id]', params: { id: list.id } })}
      style={{
        padding: 16,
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
        <Icon name="basket" size={22} color={colors.green} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text size={16} weight={700} numberOfLines={1}>
          {list.name}
        </Text>
        <Text size={12} color={list.sharedWithFamily ? 'green' : 'textMuted'}>
          {list.sharedWithFamily
            ? `${products}${t('common.separator')}${t('lists.shared')}`
            : products}
        </Text>
        {list.preview.length > 0 ? (
          <Text size={12} color="textMuted" numberOfLines={1}>
            {list.preview.join(t('common.separator'))}
          </Text>
        ) : null}
      </View>
      <Icon name="forward" size={18} color={colors.textMuted} />
    </PressableRow>
  );
}

function NewListForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const createList = useCreateList();
  const trimmed = name.trim();

  const submit = () => {
    if (!trimmed) return;
    createList.mutate(
      { name: trimmed },
      {
        onSuccess: (list) => {
          onDone();
          router.push({ pathname: '/list/[id]', params: { id: (list as ShoppingList).id } });
        },
      },
    );
  };

  return (
    <View
      style={{
        marginTop: 8,
        marginHorizontal: 16,
        padding: 14,
        borderRadius: 16,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: 10,
        maxWidth: 560,
      }}
    >
      <Text size={13} weight={600} color="textSecondary">
        {t('lists.newName')}
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        onSubmitEditing={submit}
        autoFocus
        returnKeyType="done"
        accessibilityLabel={t('lists.newName')}
        placeholder={t('lists.newPlaceholder')}
        placeholderTextColor={colors.textMuted}
        style={{
          height: 46,
          paddingHorizontal: 14,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          fontFamily: fontFamily[400],
          fontSize: 15,
          color: colors.text,
          outlineWidth: 0,
        }}
      />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          label={t('lists.create')}
          variant="primary"
          height={44}
          fontSize={15}
          disabled={!trimmed || createList.isPending}
          onPress={submit}
          style={{ flex: 1 }}
        />
        <Button
          label={t('lists.cancel')}
          variant="outline"
          height={44}
          fontSize={15}
          onPress={onDone}
        />
      </View>
    </View>
  );
}
