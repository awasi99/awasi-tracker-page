import { View } from 'react-native';
import { allTopics } from '../data/curriculum';
import { useCurriculum } from '../data/CurriculumProvider';
import { useProgress } from '../progress/ProgressProvider';
import { useAwasi } from '../theme/ThemeProvider';
import { AText, Button, Card } from './ui';

// Same one-time question the website asks about ticks saved before the 9 Dec
// hepatitis split.
export function InfCheckBanner() {
  const { c } = useAwasi();
  const { progress, answerInfCheck } = useProgress();
  const { curriculum } = useCurriculum();
  const chk = progress.infCheck;
  if (!chk) return null;
  const names = new Map(allTopics(curriculum).map(t => [t.id, t.title]));
  const list = (ids: string[]) => ids.map(id => names.get(id) ?? id).join('، ');
  return (
    <Card style={{ gap: 8, borderColor: c.warning, backgroundColor: c.warningBg }}>
      <AText weight="heavy" tone="warning">راجع علاماتك في الأمراض المعدية</AText>
      <AText size={14} tone="ink2">
        يوم 9 ديسمبر قُسّمت محاضرة Hepatitis إلى محاضرتين، فالعلامات اللي حُفظت قبل مساء 9 ديسمبر في هذه المادة قد تكون انزاحت درساً واحداً.
      </AText>
      <AText size={14}>علاماتك الآن: {list(chk.after)}</AText>
      <AText size={14}>لو علّمتها قبل 9 ديسمبر، فالصحيح: {list(chk.before)}</AText>
      <View style={{ gap: 8 }}>
        <Button label="علّمتها قبل 9 ديسمبر، صحّحها" onPress={() => answerInfCheck(true)} />
        <Button label="علاماتي صحيحة كما هي" kind="ghost" onPress={() => answerInfCheck(false)} />
      </View>
    </Card>
  );
}
