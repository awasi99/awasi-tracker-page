import { router } from 'expo-router';
import { View } from 'react-native';
import { InfCheckBanner } from '../../components/InfCheckBanner';
import { Screen } from '../../components/Screen';
import { SubjectCard } from '../../components/SubjectCard';
import { AText, Button, Card, Logo, ProgressBar, Ring, ROW } from '../../components/ui';
import { useCurriculum } from '../../data/CurriculumProvider';
import { overallStats, subjectStats } from '../../progress/model';
import { useProgress } from '../../progress/ProgressProvider';
import { useAwasi } from '../../theme/ThemeProvider';

export default function Home() {
  const { c } = useAwasi();
  const { curriculum, sync, refresh } = useCurriculum();
  const { progress } = useProgress();
  const st = overallStats(curriculum, progress);
  const batchPct = st.total ? Math.round((st.taught / st.total) * 100) : 0;
  const behind = st.taught - st.taughtMine;
  const active = [...curriculum.subjects]
    .filter(s => subjectStats(s, progress).taught > 0)
    .sort((a, b) => subjectStats(b, progress).taught / subjectStats(b, progress).total - subjectStats(a, progress).taught / subjectStats(a, progress).total)
    .slice(0, 3);
  const name = progress.name.trim();

  return (
    <Screen refreshing={sync === 'loading'} onRefresh={refresh}>
      <View style={{ flexDirection: ROW, alignItems: 'center', gap: 12 }}>
        <Logo size={48} />
        <View style={{ flex: 1 }}>
          <AText size={12} weight="bold" tone="primary">الأمانة الأكاديمية للأواسي · دفعة 99</AText>
          <AText size={22} weight="black">{name ? `أهلاً ${name}` : 'Awasi Tracker'}</AText>
        </View>
      </View>

      <InfCheckBanner />

      <Card style={{ flexDirection: ROW, alignItems: 'center', gap: 16 }}>
        <Ring value={st.pct} label={`${st.pct}%`} sub="تقدّمي" />
        <View style={{ flex: 1, gap: 6 }}>
          <AText size={16} weight="heavy">أنجزت {st.mine} من {st.total} درساً</AText>
          <AText size={13} tone="ink2">من الدروس اللي اتدرّست: {st.taughtMine} من {st.taught}</AText>
          {behind > 0 ? (
            <AText size={13} tone="warning" weight="bold">{behind} درساً اتدرّس ولسه ما علّمته</AText>
          ) : st.taught > 0 ? (
            <AText size={13} tone="success" weight="bold">ماشي مع الدفعة ✓</AText>
          ) : null}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'baseline' }}>
          <AText weight="heavy">تقدّم الدفعة</AText>
          <AText size={20} weight="black" tone="primary">{batchPct}%</AText>
        </View>
        <ProgressBar value={batchPct} height={10} />
        <AText size={13} tone="ink2">{st.taught} من {st.total} موضوعاً تمّ تدريسها</AText>
        {curriculum.updatedLabel ? <AText size={12} tone="muted">{curriculum.updatedLabel}</AText> : null}
      </Card>

      {active.length ? (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center' }}>
            <AText size={18} weight="black">المواد الجارية</AText>
            <AText size={13} weight="bold" tone="primary" onPress={() => router.navigate('/subjects')}>كل المواد ←</AText>
          </View>
          {active.map(s => <SubjectCard key={s.key} s={s} compact />)}
        </View>
      ) : null}

      {curriculum.timeline.length ? (
        <View style={{ gap: 10 }}>
          <AText size={18} weight="black">آخر ما تمّ إنجازه</AText>
          <Card style={{ gap: 12 }}>
            {curriculum.timeline.slice(0, 6).map((t, i) => (
              <View key={i} style={{ flexDirection: ROW, gap: 12, alignItems: 'flex-start' }}>
                <View style={{ width: 48, borderRadius: 12, backgroundColor: c.primarySoft, paddingVertical: 4, alignItems: 'center' }}>
                  <AText size={17} weight="black" tone="primary" align="center" style={{ lineHeight: 22 }}>{t.day}</AText>
                  <AText size={10} tone="ink2" align="center" style={{ lineHeight: 14 }}>{t.month}</AText>
                </View>
                <View style={{ flex: 1 }}>
                  <AText size={14} weight="semibold">{t.title}</AText>
                  {t.note ? <AText size={12} tone="muted">{t.note}</AText> : null}
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {sync === 'offline' ? (
        <AText size={12} tone="muted" align="center">بدون إنترنت الآن — تعرض آخر نسخة محفوظة من المنهج. اسحب للأسفل للتحديث.</AText>
      ) : null}
      {behind > 0 ? <Button label="راجع الدروس اللي فاتتك" kind="soft" onPress={() => router.navigate('/subjects')} /> : null}
    </Screen>
  );
}
