import type { Wallet, WalletEntry } from '@app/types';
import { Avatar, Chip, colors, Columns, ListGroup, Text } from '@app/ui';
import { Pressable, View } from 'react-native';

import { QueryView } from '@/features/shell/QueryView';
import { PageTitle, Screen } from '@/features/shell/Screen';
import { price, t } from '@/i18n';

import { useToggleWalletEntry, useWallet } from './hooks';

/**
 * Club wallet: which clubs and cards the user has (never card numbers).
 * UI only for now: whether clubs are in phase 1 is still open (CLAUDE.md).
 */
export default function ClubsScreen() {
  const wallet = useWallet();
  const toggle = useToggleWalletEntry();

  return (
    <Screen title={t('tabs.clubs')}>
      <PageTitle title={t('wallet.title')} subtitle={t('wallet.subtitle')} />
      <QueryView query={wallet}>
        {(data) => (
          <>
            <Summary wallet={data} />
            <Columns gap={16}>
              <View>
                <GroupTitle label={t('wallet.consumerClubs')} />
                <ListGroup style={{ marginHorizontal: 16 }}>
                  {data.consumerClubs.map((club) => (
                    <ConsumerClubRow
                      key={club.id}
                      club={club}
                      onToggle={() => toggle.mutate({ group: 'consumerClubs', id: club.id })}
                    />
                  ))}
                </ListGroup>
              </View>
              <View>
                <GroupTitle label={t('wallet.chainClubs')} />
                <View
                  style={{ marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
                >
                  {data.chainClubs.map((club) => (
                    <Chip
                      key={club.id}
                      variant="check"
                      label={club.name}
                      selected={club.active}
                      onPress={() => toggle.mutate({ group: 'chainClubs', id: club.id })}
                    />
                  ))}
                </View>

                <GroupTitle label={t('wallet.cards')} />
                <View
                  style={{ marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
                >
                  {data.cards.map((card) => (
                    <CardTile
                      key={card.id}
                      card={card}
                      onToggle={() => toggle.mutate({ group: 'cards', id: card.id })}
                    />
                  ))}
                </View>
              </View>
            </Columns>
          </>
        )}
      </QueryView>
    </Screen>
  );
}

function Summary({ wallet }: { wallet: Wallet }) {
  const activeCount = [...wallet.consumerClubs, ...wallet.chainClubs, ...wallet.cards].filter(
    (entry) => entry.active,
  ).length;
  return (
    <View
      style={{
        marginTop: 10,
        marginHorizontal: 16,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 16,
        backgroundColor: colors.text,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ gap: 2 }}>
        <Text size={12} color="onDark" style={{ opacity: 0.8 }}>
          {t('wallet.savings')}
        </Text>
        <Text size={26} weight={700} color="onDark" lineHeight={32}>
          {price(wallet.monthSavingsAgorot, 'auto')}
        </Text>
      </View>
      <View
        style={{
          paddingVertical: 6,
          paddingHorizontal: 10,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.14)',
        }}
      >
        <Text size={12} color="onDark">
          {t('wallet.activeCount', { count: activeCount })}
        </Text>
      </View>
    </View>
  );
}

function GroupTitle({ label }: { label: string }) {
  return (
    <Text
      accessibilityRole="header"
      size={14}
      weight={600}
      color="textSecondary"
      style={{ marginTop: 18, marginBottom: 8, marginHorizontal: 20 }}
    >
      {label}
    </Text>
  );
}

function ConsumerClubRow({ club, onToggle }: { club: WalletEntry; onToggle: () => void }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        paddingHorizontal: 14,
      }}
    >
      <Avatar
        initial={club.name.charAt(0)}
        tone={club.active ? 'green' : 'muted'}
        size={36}
        square
      />
      <View style={{ flex: 1 }}>
        <Text size={14} weight={600}>
          {club.name}
        </Text>
        {club.description ? (
          <Text size={12} color="textMuted">
            {club.description}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={club.name}
        accessibilityState={{ checked: club.active }}
        onPress={onToggle}
        hitSlop={6}
        style={({ pressed }) => [
          {
            height: 32,
            paddingHorizontal: 12,
            borderRadius: 999,
            justifyContent: 'center',
          },
          club.active
            ? { backgroundColor: colors.green }
            : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong },
          pressed && { opacity: 0.75 },
        ]}
      >
        <Text size={12} weight={600} color={club.active ? 'onDark' : 'text'}>
          {club.active ? t('wallet.active') : t('wallet.add')}
        </Text>
      </Pressable>
    </View>
  );
}

function CardTile({ card, onToggle }: { card: WalletEntry; onToggle: () => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={card.name}
      accessibilityState={{ checked: card.active }}
      onPress={onToggle}
      style={({ pressed }) => [
        {
          flexBasis: '47%',
          flexGrow: 1,
          height: 64,
          paddingHorizontal: 14,
          borderRadius: 14,
          justifyContent: 'center',
          gap: 2,
        },
        card.active
          ? { borderWidth: 1.5, borderColor: colors.green, backgroundColor: colors.surface }
          : { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderDashed },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text size={14} weight={600}>
        {card.name}
      </Text>
      <Text size={11} color={card.active ? 'green' : 'textMuted'}>
        {card.active ? t('wallet.cardActive', { count: card.perkCount ?? 0 }) : t('wallet.cardAdd')}
      </Text>
    </Pressable>
  );
}
