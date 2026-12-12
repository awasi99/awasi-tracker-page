import { View } from 'react-native';
import { useCurriculum } from '../data/CurriculumProvider';
import { merge, overallStats, type Progress } from '../progress/model';
import { useProgress } from '../progress/ProgressProvider';
import { AText, Button, Card } from './ui';

/** Shows what a code or file holds and lets the student merge or replace. */
export function ImportPreview({ incoming, onDone }: { incoming: Progress; onDone: (msg: string) => void }) {
  const { curriculum } = useCurriculum();
  const { progress, replace } = useProgress();
  const inc = overallStats(curriculum, incoming);
  const cur = overallStats(curriculum, progress);
  const hasCurrent = cur.mine > 0;
  return (
    <Card style={{ gap: 10 }}>
      <AText weight="heavy">لقينا تقدّماً محفوظاً</AText>
      <AText size={14} tone="ink2">
        {incoming.name ? `باسم ${incoming.name} — ` : ''}{inc.mine} درساً مُعلَّماً من {inc.total}.
      </AText>
      {incoming.infCheck ? (
        <AText size={13} tone="warning">فيه علامات في الأمراض المعدية حنسألك عنها بعد النقل (تقسيم محاضرة Hepatitis يوم 9 ديسمبر).</AText>
      ) : null}
      {hasCurrent ? (
        <AText size={13} tone="muted">عندك هنا {cur.mine} درساً مُعلَّماً. الدمج يحفظ علامات النسختين معاً.</AText>
      ) : null}
      <View style={{ gap: 8 }}>
        <Button
          label={hasCurrent ? 'دمج مع تقدّمي هنا' : 'انقل التقدّم للتطبيق'}
          onPress={() => {
            replace(hasCurrent ? merge(progress, incoming) : { ...incoming, name: incoming.name || progress.name });
            onDone('تمّ نقل تقدّمك ✓');
          }}
        />
        {hasCurrent ? (
          <Button
            label="استبدل تقدّمي بهذه النسخة"
            kind="ghost"
            onPress={() => {
              replace({ ...incoming, name: incoming.name || progress.name });
              onDone('تمّ استبدال تقدّمك ✓');
            }}
          />
        ) : null}
      </View>
    </Card>
  );
}
