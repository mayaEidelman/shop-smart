import '@/lib/rtl';

import { colors } from '@app/ui';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { AppShell } from '@/features/shell/AppShell';
import { createQueryClient } from '@/lib/api/query';

/** Root layout: providers, RTL, fonts, and the navigation frame around every screen. */
export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({
    Rubik_400Regular: require('../assets/fonts/Rubik_400Regular.ttf'),
    Rubik_500Medium: require('../assets/fonts/Rubik_500Medium.ttf'),
    Rubik_600SemiBold: require('../assets/fonts/Rubik_600SemiBold.ttf'),
    Rubik_700Bold: require('../assets/fonts/Rubik_700Bold.ttf'),
  });

  // Fall back to the system font if Rubik fails to load, rather than a blank app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <AppShell>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        />
      </AppShell>
    </QueryClientProvider>
  );
}
