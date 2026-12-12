import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import type { Subject } from '../data/curriculum';
import { subjectStats } from '../progress/model';
import { useProgress } from '../progress/ProgressProvider';
import { useAwasi } from '../theme/ThemeProvider';
import { AText, Card, Pill, ProgressBar, ROW, SubjectIcon } from './ui';

export function SubjectCard({ s, compact }: { s: Subject; compact?: boolean }) {
  const { c } = useAwasi();
  const { progress } = useProgress();
  const st = subjectStats(s, progress);
  const batchPct = st.total ? Math.round((st.taught / st.total) * 100) : 0;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/subject/[key]', params: { key: s.key } })}
      accessibilityRole="button"
      accessibilityLabel={`${s.nameAr}، الدفعة ${batchPct}٪، أنت ${st.pct}٪`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: ROW, alignItems: 'center', gap: 12 }}>
          <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <SubjectIcon markup={s.icon} />
          </View>
          <View style={{ flex: 1 }}>
            <AText size={17} weight="heavy">{s.nameAr}</AText>
            <AText size={12} tone="muted" align="right" ltr>{s.nameEn}</AText>
          </View>
          <AText size={20} weight="black" tone="primary">{batchPct}%</AText>
        </View>
        {!compact ? (
          <Pill label={s.badge || (s.status === 'started' ? 'جارية' : 'لم تبدأ بعد')} tone={st.taught > 0 ? (st.taught === st.total ? 'success' : 'warning') : 'muted'} />
        ) : null}
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: ROW, justifyContent: 'space-between' }}>
            <AText size={12} tone="ink2">الدفعة: {st.taught} من {st.total}</AText>
          </View>
          <ProgressBar value={batchPct} />
          <View style={{ flexDirection: ROW, justifyContent: 'space-between' }}>
            <AText size={12} tone="ink2">أنا: {st.mine} من {st.total}</AText>
            <AText size={12} weight="bold" tone="success">{st.pct}%</AText>
          </View>
          <ProgressBar value={st.pct} color={c.success} height={6} />
        </View>
      </Card>
    </Pressable>
  );
}
