import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { useAwasi } from '../theme/ThemeProvider';
import { AText, ROW } from './ui';

const ICONS: Record<string, string> = {
  index: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  subjects: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h12v4H6a2 2 0 0 1-2-2Z"/><path d="M9 7h6M9 11h6"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const LABELS: Record<string, string> = { index: 'الرئيسية', subjects: 'المواد', me: 'تقدّمي' };

// Exactly what the tab navigator passes to a custom bar, taken from its own
// types, so a change in the router shows up as a type error and not as the app
// closing when a tab is pressed.
export type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function TabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const { c } = useAwasi();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: ROW,
        backgroundColor: c.surface,
        borderTopWidth: 1,
        borderTopColor: c.line,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
      }}
    >
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const color = focused ? c.primary : c.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={LABELS[route.name] ?? route.name}
            onPress={() => {
              const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !e.defaultPrevented) navigateToTab(route.key);
            }}
            style={{ flex: 1, alignItems: 'center', gap: 2 }}
          >
            <View style={{ paddingHorizontal: 18, paddingVertical: 4, borderRadius: 999, backgroundColor: focused ? c.primarySoft : 'transparent' }}>
              <SvgXml
                xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[route.name] ?? ''}</svg>`}
                width={22}
                height={22}
              />
            </View>
            <AText size={12} weight={focused ? 'bold' : 'medium'} color={color} align="center">{LABELS[route.name] ?? route.name}</AText>
          </Pressable>
        );
      })}
    </View>
  );
}
