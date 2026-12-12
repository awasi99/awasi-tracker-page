import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget';
import { allTopics, bundled, CACHE_KEY } from '../src/data/curriculum';
import { empty, setMany, STORAGE_KEY } from '../src/progress/model';
import { renderAwasiWidget, WIDGET_NAMES, widgetDark, widgetLight } from '../src/widgets/AwasiWidgets';
import { widgetSummary } from '../src/widgets/summary';
import { widgetTaskHandler } from '../src/widgets/taskHandler';
import { updateAllWidgets } from '../src/widgets/update';

jest.setTimeout(30000);

jest.mock('react-native-android-widget', () => ({
  ...jest.requireActual('react-native-android-widget'),
  requestWidgetUpdate: jest.fn(() => Promise.resolve()),
  requestPinWidget: jest.fn(() => Promise.resolve(true)),
}));

// Walks a widget's JSX the way the native drawer does: our own components are
// called, widget primitives are kept with their props.
type Node = { name: string; props: Record<string, any>; children: Node[] };
function walk(el: any): Node[] {
  if (el == null || el === false) return [];
  if (Array.isArray(el)) return el.flatMap(walk);
  const t = el.type;
  if (typeof t === 'function' && t.__name__) {
    return [{ name: t.__name__, props: el.props, children: walk(el.props.children) }];
  }
  if (typeof t === 'function') return walk(t(el.props));
  return [];
}
const flat = (ns: Node[]): Node[] => ns.flatMap(n => [n, ...flat(n.children)]);
const texts = (el: any) => flat(walk(el)).filter(n => n.props.text != null).map(n => String(n.props.text));
const uris = (el: any) => flat(walk(el)).map(n => n.props.clickActionData?.uri).filter(Boolean) as string[];

const ticked = () => {
  const path = bundled.subjects.find(s => s.key === 'path')!;
  const ids = path.groups.flatMap(g => g.topics).slice(0, 10).map(t => t.id);
  return setMany({ ...empty(), name: 'عمر' }, ids, true);
};

describe('widget numbers', () => {
  it('match the app: my ticks, and taught lessons for the batch', () => {
    const s = widgetSummary(bundled, ticked());
    const all = allTopics(bundled);
    expect(s.total).toBe(all.length);
    expect(s.mine).toBe(10);
    expect(s.myPct).toBe(Math.round((10 / all.length) * 100));
    expect(s.taught).toBe(all.filter(t => t.taught).length);
    expect(s.batchPct).toBe(Math.round((s.taught / s.total) * 100));
    expect(s.subjects).toHaveLength(bundled.subjects.length);
    expect(s.subjects.find(x => x.key === 'path')!.mine).toBe(10);
  });
});

describe('widget drawings', () => {
  const s = widgetSummary(bundled, ticked());
  const size = { width: 300, height: 260 };

  it('my progress shows my name, percent and count, and opens the app', () => {
    const { light } = renderAwasiWidget('MyProgress', s, { width: 150, height: 150 });
    const t = texts(light);
    expect(t).toEqual(expect.arrayContaining(['تقدّم عمر', `${s.myPct}%`, `10 من ${s.total} درس`]));
    expect(uris(light)).toEqual(['awasitracker://']);
  });

  it('batch progress shows the taught lessons', () => {
    const { light } = renderAwasiWidget('BatchProgress', s, { width: 150, height: 150 });
    expect(texts(light)).toEqual(expect.arrayContaining(['تقدّم الدفعة 99', `${s.batchPct}%`, `${s.taught} من ${s.total} درس اتدرّس`]));
  });

  it('subjects board lists every subject and each row opens that subject', () => {
    const { light } = renderAwasiWidget('SubjectsBoard', s, size);
    const t = texts(light);
    for (const sub of bundled.subjects) expect(t).toContain(sub.nameAr);
    const u = uris(light);
    expect(u).toContain('awasitracker://subjects');
    for (const sub of bundled.subjects) expect(u).toContain(`awasitracker://subject/${sub.key}`);
  });

  it('has a dark version in the Awasi dark colours', () => {
    for (const name of WIDGET_NAMES) {
      const { light, dark } = renderAwasiWidget(name, s, size);
      const bg = (el: any) => walk(el)[0].props.style.backgroundColor;
      expect(bg(light)).toBe(widgetLight.bg);
      expect(bg(dark)).toBe(widgetDark.bg);
    }
  });

  it('bars never draw past their track', () => {
    const full = { ...s, myPct: 140, batchPct: -5 };
    const nodes = flat(walk(renderAwasiWidget('BatchProgress', full, { width: 150, height: 150 }).light));
    const bars = nodes.filter(n => n.props.style?.borderRadius && n.children.length <= 1 && n.props.style?.height <= 10);
    for (const b of bars) for (const c of b.children) expect(c.props.style.width).toBeLessThanOrEqual(b.props.style.width);
  });
});

describe('widget updates', () => {
  beforeEach(() => AsyncStorage.clear());

  it('the background task draws from the saved ticks', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ticked()));
    const renderWidget = jest.fn();
    await widgetTaskHandler({
      widgetInfo: { widgetName: 'MyProgress', widgetId: 1, width: 150, height: 150, screenInfo: {} as any },
      widgetAction: 'WIDGET_ADDED',
      renderWidget,
    });
    expect(renderWidget).toHaveBeenCalledTimes(1);
    expect(texts(renderWidget.mock.calls[0][0].light)).toContain(`10 من ${allTopics(bundled).length} درس`);
  });

  it('the hourly update refreshes the lessons, and keeps the saved copy when offline', async () => {
    const cached = JSON.parse(JSON.stringify(bundled));
    cached.updatedLabel = 'saved-copy';
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ at: 1, data: cached }));
    const renderWidget = jest.fn();
    await widgetTaskHandler({
      widgetInfo: { widgetName: 'BatchProgress', widgetId: 2, width: 150, height: 150, screenInfo: {} as any },
      widgetAction: 'WIDGET_UPDATE',
      renderWidget,
    });
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('awasi99.github.io'), expect.objectContaining({ credentials: 'omit' }));
    expect(JSON.parse((await AsyncStorage.getItem(CACHE_KEY))!).data.updatedLabel).toBe('saved-copy');
    expect(renderWidget).toHaveBeenCalledTimes(1);
  });

  it('the app redraws all three widgets on Android', async () => {
    const spy = requestWidgetUpdate as jest.Mock;
    jest.replaceProperty(Platform, 'OS', 'android');
    await updateAllWidgets(widgetSummary(bundled, ticked()));
    expect(spy.mock.calls.map((c: any[]) => c[0].widgetName).sort()).toEqual([...WIDGET_NAMES].sort());
  });
});

describe('add a widget from the app', () => {
  it('on Android, each button asks the home screen to add that widget', async () => {
    const { AwasiThemeProvider } = require('../src/theme/ThemeProvider');
    const { WidgetsCard } = require('../src/components/WidgetsCard');
    const pin = jest.mocked(requestPinWidget);
    pin.mockResolvedValue(false);
    jest.replaceProperty(Platform, 'OS', 'android');
    await render(<AwasiThemeProvider><WidgetsCard /></AwasiThemeProvider>);
    fireEvent.press(screen.getByText('أضف «لوحة تقدّم المواد»'));
    expect(pin).toHaveBeenCalledWith({ widgetName: 'SubjectsBoard' });
    expect(await screen.findByText(/اضغط مطوّلاً/)).toBeTruthy();
  });
});
