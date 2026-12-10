import { BottomNav, colors, SideNav, useIsWide, type IconName, type NavItem } from '@app/ui';
import { router, usePathname, type Href } from 'expo-router';
import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t, type MessageKey } from '@/i18n';

type Section = { key: string; href: Href; icon: IconName; label: MessageKey; matches: RegExp };

/** The five main sections, in tab-bar order. `matches` decides which one is highlighted. */
const sections: Section[] = [
  { key: 'home', href: '/', icon: 'home', label: 'tabs.home', matches: /^\/$/ },
  {
    key: 'compare',
    href: '/compare',
    icon: 'search',
    label: 'tabs.compare',
    matches: /^\/(compare|product)(\/|$)/,
  },
  {
    key: 'basket',
    href: '/basket',
    icon: 'basket',
    label: 'tabs.basket',
    matches: /^\/(basket|list)(\/|$)/,
  },
  { key: 'watch', href: '/watch', icon: 'trend', label: 'tabs.watch', matches: /^\/watch(\/|$)/ },
  { key: 'clubs', href: '/clubs', icon: 'card', label: 'tabs.clubs', matches: /^\/clubs(\/|$)/ },
];

/**
 * On phones the bottom bar shows on the main screens, a product and a list (as in the
 * designs). Task screens with their own bottom button (history, store picker, basket
 * result) hide it.
 */
const bottomNavRoutes = /^\/(compare|basket|watch|clubs|product\/[^/]+|list\/[^/]+)?$/;

const ShellContext = createContext({ bottomNavVisible: false });

/** Whether the phone bottom bar is on screen (it then owns the bottom safe area). */
export function useShell() {
  return useContext(ShellContext);
}

/**
 * App frame for every route: a side navigation on wide screens (web desktop, tablets),
 * the bottom tab bar on phones.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const items: NavItem[] = sections.map((section) => ({
    key: section.key,
    label: t(section.label),
    icon: section.icon,
    active: section.matches.test(pathname),
    onPress: () => router.navigate(section.href),
  }));

  const bottomNavVisible = !wide && bottomNavRoutes.test(pathname);

  return (
    <ShellContext.Provider value={{ bottomNavVisible }}>
      {/* In a row, the first child sits on the start side: the right, in Hebrew. */}
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.background }}>
        {wide ? (
          <SideNav
            items={items}
            title={t('app.name')}
            accessibilityLabel={t('tabs.label')}
            topInset={insets.top}
          />
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flex: 1 }}>{children}</View>
          {bottomNavVisible ? (
            <BottomNav
              items={items}
              accessibilityLabel={t('tabs.label')}
              bottomInset={insets.bottom}
            />
          ) : null}
        </View>
      </View>
    </ShellContext.Provider>
  );
}
