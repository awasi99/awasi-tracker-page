import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { AText, Button, Card, CheckButton, Chip, Pill, ProgressBar, ROW, SubjectIcon } from '../../components/ui';
import { useCurriculum } from '../../data/CurriculumProvider';
import { findSubject, subjectTopics, type Group, type Topic } from '../../data/curriculum';
import { subjectStats } from '../../progress/model';
import { useProgress } from '../../progress/ProgressProvider';
import { useAwasi } from '../../theme/ThemeProvider';

type Filter = 'all' | 'taught' | 'todo' | 'mine' | 'notmine';
const FILTERS: [Filter, string][] = [
  ['all', 'الكل'],
  ['taught', 'اتدرّست'],
  ['todo', 'لسه'],
  ['notmine', 'ما أنجزتها'],
  ['mine', 'أنجزتها'],
];

const isLatin = (s: string) => /^[\s\d.()\-–—]*[A-Za-z]/.test(s);

function LessonRow({ t }: { t: Topic }) {
  const { c } = useAwasi();
  const { isDone, toggle } = useProgress();
  const on = isDone(t.id);
  return (
    <Pressable
      onPress={() => toggle(t.id)}
      style={({ pressed }) => ({
        flexDirection: ROW,
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        paddingHorizontal: 4,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <CheckButton on={on} onPress={() => toggle(t.id)} label={`علّم ${t.title} كمُنجز`} />
      <View style={{ flex: 1 }}>
        <AText size={14} weight="semibold" ltr={isLatin(t.title)} align="right" style={on ? { color: c.success } : undefined}>
          {t.title}
        </AText>
        {t.note ? <AText size={12} tone="muted">{t.note}</AText> : null}
      </View>
      <Pill label={t.taught ? 'تمت' : 'لم تبدأ'} tone={t.taught ? 'success' : 'muted'} />
    </Pressable>
  );
}

function GroupBlock({ g, filter, open, onToggle }: { g: Group; filter: Filter; open: boolean; onToggle: () => void }) {
  const { c } = useAwasi();
  const { isDone, setMany } = useProgress();
  const topics = g.topics.filter(t => {
    if (filter === 'taught') return t.taught;
    if (filter === 'todo') return !t.taught;
    if (filter === 'mine') return isDone(t.id);
    if (filter === 'notmine') return !isDone(t.id);
    return true;
  });
  if (!topics.length) return null;
  const taught = g.topics.filter(t => t.taught).length;
  const mine = g.topics.filter(t => isDone(t.id)).length;
  const pct = g.topics.length ? Math.round((taught / g.topics.length) * 100) : 0;
  const allMine = mine === g.topics.length;
  return (
    <Card padded={false} style={{ overflow: 'hidden' }}>
      {g.title ? (
        <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} style={{ padding: 14, gap: 6 }}>
          <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <AText size={16} weight="heavy" ltr align="right">{g.title}</AText>
              <AText size={12} tone="ink2">الدفعة: {taught} من {g.topics.length} · أنا: {mine}</AText>
            </View>
            <AText size={16} weight="black" tone="primary">{pct}%</AText>
            <AText size={16} tone="muted">{open ? '▴' : '▾'}</AText>
          </View>
          <ProgressBar value={pct} height={6} />
        </Pressable>
      ) : null}
      {open || !g.title ? (
        <View style={{ paddingHorizontal: 12, paddingBottom: 6, borderTopWidth: g.title ? 1 : 0, borderTopColor: c.line }}>
          {topics.map((t, i) => (
            <View key={t.id} style={i ? { borderTopWidth: 1, borderTopColor: c.line } : undefined}>
              <LessonRow t={t} />
            </View>
          ))}
          {g.title && filter === 'all' ? (
            <Pressable onPress={() => setMany(g.topics.map(t => t.id), !allMine)} style={{ paddingVertical: 10 }}>
              <AText size={13} weight="bold" tone="primary">{allMine ? 'إلغاء تعليم الشابتر كله' : 'علّم الشابتر كله كمُنجز'}</AText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}

export default function SubjectScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { c } = useAwasi();
  const { curriculum } = useCurriculum();
  const { progress, setMany } = useProgress();
  const s = findSubject(curriculum, String(key));
  const [filter, setFilter] = useState<Filter>('all');
  // Open the chapters that are being taught now; the rest start folded.
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const o: Record<string, boolean> = {};
    s?.groups.forEach((g, i) => {
      const taught = g.topics.filter(t => t.taught).length;
      o[i] = taught > 0 && taught < g.topics.length;
    });
    return o;
  });

  if (!s) {
    return (
      <Screen title="المادة غير موجودة" back>
        <AText tone="muted">ربما تغيّر المنهج. ارجع لقائمة المواد.</AText>
      </Screen>
    );
  }
  const st = subjectStats(s, progress);
  const batchPct = st.total ? Math.round((st.taught / st.total) * 100) : 0;
  const taughtIds = subjectTopics(s).filter(t => t.taught).map(t => t.id);
  const behind = st.taught - st.taughtMine;
  let lastSection: string | null = null;

  return (
    <Screen
      title={s.nameAr}
      subtitle={s.nameEn}
      back
      right={
        <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <SubjectIcon markup={s.icon} size={24} />
        </View>
      }
    >
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'baseline' }}>
          <AText weight="heavy">الدفعة</AText>
          <AText size={18} weight="black" tone="primary">{batchPct}%</AText>
        </View>
        <ProgressBar value={batchPct} />
        <AText size={13} tone="ink2">{s.countsLine}</AText>
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <AText weight="heavy">أنا</AText>
          <AText size={18} weight="black" tone="success">{st.pct}%</AText>
        </View>
        <ProgressBar value={st.pct} color={c.success} />
        <AText size={13} tone="ink2">أنجزت {st.mine} من {st.total} درساً</AText>
        {s.badge ? <Pill label={s.badge} tone={st.taught ? 'warning' : 'muted'} /> : null}
        {behind > 0 ? (
          <View style={{ marginTop: 4 }}>
            <Button label={`علّم كل ما تمّ تدريسه (${behind})`} kind="soft" onPress={() => setMany(taughtIds, true)} />
          </View>
        ) : null}
      </Card>

      {s.ongoing.map((o, i) => (
        <Card key={i} style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
          <AText size={18}>…</AText>
          <View style={{ flex: 1 }}>
            <AText weight="bold">{o.title}</AText>
            {o.note ? <AText size={12} tone="muted">{o.note}</AText> : null}
          </View>
          <Pill label="جارية" tone="warning" />
        </Card>
      ))}

      <View style={{ flexDirection: ROW, gap: 8, flexWrap: 'wrap' }}>
        {FILTERS.map(([f, label]) => <Chip key={f} label={label} active={filter === f} onPress={() => setFilter(f)} />)}
      </View>

      {s.groups.map((g, i) => {
        const header = g.section && g.section !== lastSection ? g.section : null;
        lastSection = g.section;
        return (
          <View key={i} style={{ gap: 8 }}>
            {header ? <AText size={14} weight="heavy" tone="ink2" style={{ marginTop: 4 }}>{header}</AText> : null}
            <GroupBlock g={g} filter={filter} open={filter !== 'all' || !!open[i]} onToggle={() => setOpen(o => ({ ...o, [i]: !o[i] }))} />
          </View>
        );
      })}
    </Screen>
  );
}
