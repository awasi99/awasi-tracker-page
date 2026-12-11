// Shared Awasi building blocks. The app is laid out right-to-left by hand
// (ROW = 'row-reverse', text aligned right) and native RTL is switched off in
// app.json, so the layout is the same on every phone whatever its language.
import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, SvgXml } from 'react-native-svg';
import { fonts, radius } from '../theme/awasi';
import { LOGO_SVG } from '../theme/logo';
import { useAwasi } from '../theme/ThemeProvider';

export const ROW = 'row-reverse' as const;

type Weight = keyof typeof fonts;
type ATextProps = TextProps & {
  size?: number;
  weight?: Weight;
  color?: string;
  tone?: 'ink' | 'ink2' | 'muted' | 'primary' | 'success' | 'warning' | 'danger' | 'onPrimary';
  align?: 'right' | 'left' | 'center';
  ltr?: boolean; // English lesson names: keep their own direction
  style?: StyleProp<TextStyle>;
};

export function AText({ size = 15, weight = 'regular', color, tone = 'ink', align, ltr, style, ...rest }: ATextProps) {
  const { c } = useAwasi();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: size,
          lineHeight: Math.round(size * 1.6),
          color: color ?? c[tone],
          textAlign: align ?? (ltr ? 'left' : 'right'),
          writingDirection: ltr ? 'ltr' : 'rtl',
        },
        style,
      ]}
    />
  );
}

export function Card({ children, style, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const { c } = useAwasi();
  return (
    <View
      style={[
        {
          backgroundColor: c.surface,
          borderColor: c.line,
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderRadius: radius.lg,
          padding: padded ? 16 : 0,
        },
        c.scheme === 'light' && styles.shadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function ProgressBar({ value, color, height = 8, track }: { value: number; color?: string; height?: number; track?: string }) {
  const { c } = useAwasi();
  const v = Math.max(0, Math.min(100, value));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track ?? c.surface2, overflow: 'hidden', flexDirection: ROW }}>
      <View style={{ width: `${v}%`, backgroundColor: color ?? c.primary, borderRadius: height }} />
    </View>
  );
}

export function Ring({ value, size = 132, stroke = 13, label, sub, gradient = true }: {
  value: number; size?: number; stroke?: number; label?: string; sub?: string; gradient?: boolean;
}) {
  const { c } = useAwasi();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="ringG" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={c.scheme === 'dark' ? '#f59e0b' : '#1d4ed8'} />
            <Stop offset="1" stopColor={c.scheme === 'dark' ? '#fde68a' : '#38bdf8'} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.surface2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={gradient ? 'url(#ringG)' : c.primary}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - v / 100)}
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
      {label ? <AText size={size * 0.22} weight="black" align="center">{label}</AText> : null}
      {sub ? <AText size={11} tone="muted" align="center" style={{ marginTop: -4 }}>{sub}</AText> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { c } = useAwasi();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => ({
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: radius.pill,
        backgroundColor: active ? c.primary : c.surface,
        borderWidth: 1,
        borderColor: active ? c.primary : c.line,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <AText size={13} weight="bold" color={active ? c.onPrimary : c.ink2} align="center">{label}</AText>
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary', disabled }: {
  label: string; onPress: () => void; kind?: 'primary' | 'soft' | 'danger' | 'ghost'; disabled?: boolean;
}) {
  const { c } = useAwasi();
  const bg = { primary: c.primary, soft: c.primarySoft, danger: c.dangerBg, ghost: 'transparent' }[kind];
  const fg = { primary: c.onPrimary, soft: c.scheme === 'dark' ? c.primary : c.primaryStrong, danger: c.danger, ghost: c.ink2 }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderRadius: radius.md,
        paddingVertical: 12,
        paddingHorizontal: 16,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        borderWidth: kind === 'ghost' ? 1 : 0,
        borderColor: c.line,
      })}
    >
      <AText weight="bold" color={fg} align="center">{label}</AText>
    </Pressable>
  );
}

export function CheckButton({ on, onPress, label }: { on: boolean; onPress: () => void; label: string }) {
  const { c } = useAwasi();
  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      style={{
        width: 28,
        height: 28,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: on ? c.success : c.lineStrong,
        backgroundColor: on ? c.success : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {on ? <AText size={15} weight="black" color={c.scheme === 'dark' ? '#022c22' : '#ffffff'} align="center" style={{ lineHeight: 18 }}>✓</AText> : null}
    </Pressable>
  );
}

export function SubjectIcon({ markup, size = 22, color }: { markup: string; size?: number; color?: string }) {
  const { c } = useAwasi();
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color ?? c.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${markup}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} />;
}

export function Logo({ size = 44 }: { size?: number }) {
  return <SvgXml xml={LOGO_SVG} width={size} height={size} />;
}

export function Pill({ label, tone }: { label: string; tone: 'success' | 'warning' | 'muted' | 'primary' }) {
  const { c } = useAwasi();
  const map = {
    success: [c.successBg, c.success],
    warning: [c.warningBg, c.warning],
    muted: [c.surface2, c.muted],
    primary: [c.primarySoft, c.scheme === 'dark' ? c.primary : c.primaryStrong],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-end' }}>
      <AText size={12} weight="bold" color={fg} align="center">{label}</AText>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
});
