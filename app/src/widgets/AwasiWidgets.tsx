// The three home screen widgets, drawn with react-native-android-widget.
// Colours are the Awasi palette (Quiz Web's colours): light slate and blue,
// dark slate and amber, picked by the phone's own light or dark setting.
import { FlexWidget, ListWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetSummary } from './summary';

type Hex = `#${string}`;
type Pal = { bg: Hex; ink: Hex; ink2: Hex; muted: Hex; primary: Hex; track: Hex; batch: Hex; line: Hex };

// Same values as src/theme/awasi.ts (light / dark).
export const widgetLight: Pal = {
  bg: '#ffffff', ink: '#0f172a', ink2: '#475569', muted: '#556275',
  primary: '#2563eb', track: '#e2e8f0', batch: '#047857', line: '#e2e8f0',
};
export const widgetDark: Pal = {
  bg: '#0f172a', ink: '#f8fafc', ink2: '#cbd5e1', muted: '#90a1b9',
  primary: '#fbbf24', track: '#1e293b', batch: '#34d399', line: '#1e293b',
};

export const WIDGET_NAMES = ['MyProgress', 'BatchProgress', 'SubjectsBoard'] as const;
export type WidgetName = (typeof WIDGET_NAMES)[number];

const BOLD = 'Cairo_700Bold';
const SEMI = 'Cairo_600SemiBold';
const HOME_URI = 'awasitracker://';
const SUBJECTS_URI = 'awasitracker://subjects';
const subjectUri = (key: string) => `awasitracker://subject/${encodeURIComponent(key)}`;

const clamp = (v: number) => Math.max(0, Math.min(100, v));

function ringSvg(value: number, size: number, stroke: number, color: string, track: string) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = clamp(value);
  const arc = v > 0
    ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(circ * v) / 100} ${circ}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>${arc}</svg>`;
}

/** A bar that fills from the right, like the app's (Arabic reads right to left). */
function Bar({ value, width, color, track, height = 8 }: { value: number; width: number; color: Hex; track: Hex; height?: number }) {
  const fill = Math.round((width * clamp(value)) / 100);
  return (
    <FlexWidget style={{ width, height, borderRadius: height / 2, backgroundColor: track, flexDirection: 'row', justifyContent: 'flex-end' }}>
      {fill > 0 ? <FlexWidget style={{ width: fill, height, borderRadius: height / 2, backgroundColor: color }} /> : null}
    </FlexWidget>
  );
}

function Ring({ value, size, color, p, label }: { value: number; size: number; color: Hex; p: Pal; label: string }) {
  return (
    <OverlapWidget style={{ width: size, height: size }}>
      <SvgWidget svg={ringSvg(value, size, Math.max(6, Math.round(size / 10)), color, p.track)} style={{ width: size, height: size }} />
      <FlexWidget style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <TextWidget text={label} style={{ fontSize: Math.round(size * 0.24), fontFamily: BOLD, color: p.ink }} />
      </FlexWidget>
    </OverlapWidget>
  );
}

type SizeProps = { s: WidgetSummary; p: Pal; width: number; height: number };

/** Small widget: the student's own progress as a ring. */
export function MyProgressWidget({ s, p, width, height }: SizeProps) {
  const ring = Math.max(56, Math.min(width, height) - 58);
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: HOME_URI }}
      accessibilityLabel={`تقدّمي ${s.myPct}٪، أنجزت ${s.mine} من ${s.total} درساً`}
      style={{ width: 'match_parent', height: 'match_parent', backgroundColor: p.bg, borderRadius: 22, padding: 10, alignItems: 'center', justifyContent: 'center' }}
    >
      <TextWidget text={s.name ? `تقدّم ${s.name}` : 'تقدّمي'} maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: BOLD, color: p.primary, textAlign: 'center' }} />
      <Ring value={s.myPct} size={ring} color={p.primary} p={p} label={`${s.myPct}%`} />
      <TextWidget text={`${s.mine} من ${s.total} درس`} maxLines={1} style={{ fontSize: 12, fontFamily: SEMI, color: p.ink2, textAlign: 'center', marginTop: 2 }} />
    </FlexWidget>
  );
}

/** Small widget: how much of the curriculum the batch has been taught. */
export function BatchProgressWidget({ s, p, width }: SizeProps) {
  const barW = Math.max(60, width - 28);
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: HOME_URI }}
      accessibilityLabel={`تقدّم الدفعة ${s.batchPct}٪، ${s.taught} من ${s.total} درساً اتدرّس`}
      style={{ width: 'match_parent', height: 'match_parent', backgroundColor: p.bg, borderRadius: 22, padding: 14, alignItems: 'flex-end', justifyContent: 'center' }}
    >
      <TextWidget text="تقدّم الدفعة 99" maxLines={1} style={{ fontSize: 13, fontFamily: BOLD, color: p.batch, textAlign: 'right' }} />
      <TextWidget text={`${s.batchPct}%`} style={{ fontSize: 34, fontFamily: BOLD, color: p.ink, textAlign: 'right' }} />
      <Bar value={s.batchPct} width={barW} color={p.batch} track={p.track} height={10} />
      <TextWidget text={`${s.taught} من ${s.total} درس اتدرّس`} maxLines={1} style={{ fontSize: 12, fontFamily: SEMI, color: p.ink2, textAlign: 'right', marginTop: 6 }} />
      <TextWidget text={`تقدّمي: ${s.myPct}%`} maxLines={1} style={{ fontSize: 11, fontFamily: SEMI, color: p.primary, textAlign: 'right' }} />
    </FlexWidget>
  );
}

/** Large widget: every subject with the batch's bar and the student's own bar. */
export function SubjectsBoardWidget({ s, p, width }: SizeProps) {
  const barW = Math.max(60, Math.round((width - 40) * 0.42));
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', backgroundColor: p.bg, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 12 }}>
      <FlexWidget
        clickAction="OPEN_URI"
        clickActionData={{ uri: SUBJECTS_URI }}
        style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 6 }}
      >
        <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
          <FlexWidget style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.batch }} />
          <TextWidget text=" الدفعة   " style={{ fontSize: 11, fontFamily: SEMI, color: p.ink2 }} />
          <FlexWidget style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.primary }} />
          <TextWidget text=" أنا" style={{ fontSize: 11, fontFamily: SEMI, color: p.ink2 }} />
        </FlexWidget>
        <TextWidget text="لوحة تقدّم المواد" style={{ fontSize: 14, fontFamily: BOLD, color: p.ink, textAlign: 'right' }} />
      </FlexWidget>
      <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
        {s.subjects.map(sub => (
          <FlexWidget
            key={sub.key}
            clickAction="OPEN_URI"
            clickActionData={{ uri: subjectUri(sub.key) }}
            accessibilityLabel={`${sub.nameAr}، الدفعة ${sub.batchPct}٪، أنا ${sub.myPct}٪`}
            style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: p.line }}
          >
            <FlexWidget style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextWidget text={`${sub.batchPct}% `} style={{ fontSize: 10, fontFamily: SEMI, color: p.batch }} />
                <Bar value={sub.batchPct} width={barW} color={p.batch} track={p.track} height={6} />
              </FlexWidget>
              <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <TextWidget text={`${sub.myPct}% `} style={{ fontSize: 10, fontFamily: SEMI, color: p.primary }} />
                <Bar value={sub.myPct} width={barW} color={p.primary} track={p.track} height={6} />
              </FlexWidget>
            </FlexWidget>
            <TextWidget text={sub.nameAr} maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: BOLD, color: p.ink, textAlign: 'right' }} />
          </FlexWidget>
        ))}
      </ListWidget>
    </FlexWidget>
  );
}

const DRAW: Record<WidgetName, (props: SizeProps) => React.JSX.Element> = {
  MyProgress: MyProgressWidget,
  BatchProgress: BatchProgressWidget,
  SubjectsBoard: SubjectsBoardWidget,
};

export function isWidgetName(n: string): n is WidgetName {
  return (WIDGET_NAMES as readonly string[]).includes(n);
}

/** Light and dark versions of one widget at its current size on the home screen. */
export function renderAwasiWidget(name: WidgetName, s: WidgetSummary, size: { width: number; height: number }) {
  const W = DRAW[name];
  return {
    light: <W s={s} p={widgetLight} width={size.width} height={size.height} />,
    dark: <W s={s} p={widgetDark} width={size.width} height={size.height} />,
  };
}
