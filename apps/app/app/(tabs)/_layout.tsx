import { Tabs } from 'expo-router/js-tabs';

/**
 * The five main sections: Home · Compare · Basket · Watch · Clubs.
 * Tabs keep each section's state while you switch. The visible navigation (bottom bar on
 * phones, side navigation on wide screens) is drawn by AppShell, so it also shows on
 * product and list pages that live outside this group.
 */
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => null}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="compare" />
      <Tabs.Screen name="basket" />
      <Tabs.Screen name="watch" />
      <Tabs.Screen name="clubs" />
    </Tabs>
  );
}
