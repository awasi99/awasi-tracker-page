import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAwasi } from '../theme/ThemeProvider';
import { AText, ROW } from './ui';

export function Screen({ children, refreshing, onRefresh, title, subtitle, back, right }: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  const { c } = useAwasi();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32, paddingHorizontal: 16, gap: 14 }}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={c.primary} colors={[c.primary]} /> : undefined}
        keyboardShouldPersistTaps="handled"
      >
        {title ? (
          <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10, marginBottom: 2 }}>
            {back ? (
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                accessibilityRole="button"
                accessibilityLabel="رجوع"
                hitSlop={12}
                style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}
              >
                <AText size={20} weight="bold" align="center" style={{ lineHeight: 24 }}>→</AText>
              </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>
              <AText size={24} weight="black">{title}</AText>
              {subtitle ? <AText size={13} tone="muted" ltr={/^[A-Za-z]/.test(subtitle)} align="right">{subtitle}</AText> : null}
            </View>
            {right}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </View>
  );
}
