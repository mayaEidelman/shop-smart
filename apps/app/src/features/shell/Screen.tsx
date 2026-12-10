import { colors, CONTENT_MAX_WIDTH, IconButton, pageMargin, Text, useIsWide } from '@app/ui';
import { router, type Href } from 'expo-router';
import Head from 'expo-router/head';
import { type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pageTitle, t } from '@/i18n';

import { useShell } from './AppShell';

/**
 * Page scaffold.
 * - Phones: fixed header, scrolling content, and the footer (main buttons) pinned to the bottom.
 * - Wide screens: content fills the window up to CONTENT_MAX_WIDTH; the footer follows the
 *   content instead of stretching a button across the screen.
 */
export function Screen({
  title,
  children,
  header,
  footer,
}: {
  /** Browser tab title on web. */
  title: string;
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const { bottomNavVisible } = useShell();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Head>
        <title>{pageTitle(title)}</title>
      </Head>
      {wide ? null : header}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          { paddingBottom: 24 },
          wide && { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 48 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' }}>
          {wide ? header : null}
          {children}
          {wide && footer ? (
            <View
              style={{
                width: '100%',
                maxWidth: 440,
                paddingHorizontal: pageMargin,
                marginTop: 24,
                gap: 6,
              }}
            >
              {footer}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {!wide && footer ? (
        <View
          style={{
            paddingHorizontal: pageMargin,
            paddingTop: 12,
            paddingBottom: bottomNavVisible ? 12 : Math.max(insets.bottom, 16) + 12,
            gap: 6,
          }}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}

/** Goes back, or to a fallback screen when there is no history (deep link, web refresh). */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Header for pushed screens: back button, title and optional subtitle. */
export function BackHeader({
  title,
  subtitle,
  fallback,
  trailing,
}: {
  title: string;
  subtitle?: string;
  fallback: Href;
  trailing?: ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingTop: 16,
        paddingHorizontal: 16,
        paddingBottom: 4,
      }}
    >
      <IconButton
        icon="back"
        accessibilityLabel={t('common.back')}
        onPress={() => goBack(fallback)}
      />
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" size={18} weight={700}>
          {title}
        </Text>
        {subtitle ? (
          <Text size={12} color="textMuted" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

/** Large title used by the main tab screens. */
export function PageTitle({
  title,
  subtitle,
  trailing,
}: {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
}) {
  const wide = useIsWide();
  return (
    <View
      style={{
        paddingTop: wide ? 16 : 28,
        paddingHorizontal: 20,
        paddingBottom: 8,
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          accessibilityRole="header"
          size={wide ? 30 : 26}
          weight={700}
          lineHeight={wide ? 38 : 32}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text size={13} color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </View>
  );
}

/** Small section heading in secondary color, used between groups. */
export function GroupTitle({ label }: { label: string }) {
  return (
    <Text
      accessibilityRole="header"
      size={14}
      weight={600}
      color="textSecondary"
      style={{ paddingTop: 16, paddingHorizontal: 20, paddingBottom: 8 }}
    >
      {label}
    </Text>
  );
}
