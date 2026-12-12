// Awasi brand kit v1 for React Native. Same values as awasi-brand.css
// (source of truth: Awasi Quiz Web's colours). Keep this file identical in every
// Awasi app so they look like one product.
export type AwasiPalette = {
  scheme: 'light' | 'dark';
  logo: string;
  navy950: string;
  navy900: string;
  gold: string;
  bg: string;
  surface: string;
  surface2: string;
  line: string;
  lineStrong: string;
  ink: string;
  ink2: string;
  muted: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  onPrimary: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  focus: string;
};

const identity = {
  logo: '#0D75B4',
  navy950: '#172554',
  navy900: '#1e3a8a',
  gold: '#fbbf24',
};

export const light: AwasiPalette = {
  scheme: 'light',
  ...identity,
  bg: '#f8fafc',
  surface: '#ffffff',
  surface2: '#f1f5f9',
  line: '#e2e8f0',
  lineStrong: '#cbd5e1',
  ink: '#0f172a',
  ink2: '#475569',
  muted: '#556275',
  primary: '#2563eb',
  primaryStrong: '#1d4ed8',
  primarySoft: '#eff6ff',
  onPrimary: '#ffffff',
  success: '#047857',
  successBg: '#d1fae5',
  warning: '#b45309',
  warningBg: '#fef3c7',
  danger: '#e11d48',
  dangerBg: '#ffe4e6',
  focus: '#2563eb',
};

export const dark: AwasiPalette = {
  scheme: 'dark',
  ...identity,
  bg: '#020617',
  surface: '#0f172a',
  surface2: '#1e293b',
  line: '#1e293b',
  lineStrong: '#334155',
  ink: '#f8fafc',
  ink2: '#cbd5e1',
  muted: '#90a1b9',
  primary: '#fbbf24',
  primaryStrong: '#f59e0b',
  primarySoft: 'rgba(251,191,36,0.14)',
  onPrimary: '#020617',
  success: '#34d399',
  successBg: '#022c22',
  warning: '#fcd34d',
  warningBg: '#451a03',
  danger: '#fb7185',
  dangerBg: '#4c0519',
  focus: '#fbbf24',
};

// Cairo covers Arabic and Latin, so one family serves the whole UI.
export const fonts = {
  regular: 'Cairo_400Regular',
  medium: 'Cairo_500Medium',
  semibold: 'Cairo_600SemiBold',
  bold: 'Cairo_700Bold',
  heavy: 'Cairo_800ExtraBold',
  black: 'Cairo_900Black',
};

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = (n: number) => n * 4;
