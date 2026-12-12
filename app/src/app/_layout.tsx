import { Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold, Cairo_800ExtraBold, Cairo_900Black, useFonts } from '@expo-google-fonts/cairo';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CurriculumProvider } from '../data/CurriculumProvider';
import { ProgressProvider, useProgress } from '../progress/ProgressProvider';
import { AwasiThemeProvider, useAwasi } from '../theme/ThemeProvider';
import { WidgetSync } from '../widgets/WidgetSync';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Shell() {
  const { c } = useAwasi();
  const { ready } = useProgress();
  const [fontsLoaded, fontError] = useFonts({ Cairo_400Regular, Cairo_500Medium, Cairo_600SemiBold, Cairo_700Bold, Cairo_800ExtraBold, Cairo_900Black });
  const show = ready && (fontsLoaded || !!fontError);
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.bg).catch(() => {});
  }, [c.bg]);
  useEffect(() => {
    if (show) SplashScreen.hideAsync().catch(() => {});
  }, [show]);
  if (!show) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'slide_from_left' }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="subject/[key]" />
      <Stack.Screen name="import" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AwasiThemeProvider>
        <CurriculumProvider>
          <ProgressProvider>
            <Shell />
            <WidgetSync />
          </ProgressProvider>
        </CurriculumProvider>
      </AwasiThemeProvider>
    </SafeAreaProvider>
  );
}
