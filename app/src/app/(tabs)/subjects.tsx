import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { SubjectCard } from '../../components/SubjectCard';
import { AText, Chip, ROW } from '../../components/ui';
import { useCurriculum } from '../../data/CurriculumProvider';
import { subjectTopics } from '../../data/curriculum';
import { fonts, radius } from '../../theme/awasi';
import { useAwasi } from '../../theme/ThemeProvider';

type Filter = 'all' | 'started' | 'notstarted';

export default function Subjects() {
  const { c } = useAwasi();
  const { curriculum, sync, refresh } = useCurriculum();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const started = (key: string) => {
    const s = curriculum.subjects.find(x => x.key === key)!;
    return subjectTopics(s).some(t => t.taught) || s.ongoing.length > 0;
  };
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return curriculum.subjects.filter(s => {
      if (filter === 'started' && !started(s.key)) return false;
      if (filter === 'notstarted' && started(s.key)) return false;
      if (!needle) return true;
      const hay = `${s.nameAr} ${s.nameEn} ${subjectTopics(s).map(t => t.title).join(' ')}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [curriculum, q, filter]);
  const nStarted = curriculum.subjects.filter(s => started(s.key)).length;

  return (
    <Screen title="المواد الدراسية" subtitle="اضغط على أي مادة لعرض دروسها وتعليمها" refreshing={sync === 'loading'} onRefresh={refresh}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="ابحث عن مادة أو درس… (مثال: عيون، Malaria)"
        placeholderTextColor={c.muted}
        accessibilityLabel="بحث"
        style={{
          backgroundColor: c.surface,
          borderColor: c.line,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingHorizontal: 14,
          paddingVertical: 10,
          color: c.ink,
          fontFamily: fonts.regular,
          fontSize: 15,
          textAlign: 'right',
          writingDirection: 'rtl',
        }}
      />
      <View style={{ flexDirection: ROW, gap: 8, flexWrap: 'wrap' }}>
        <Chip label={`الكل · ${curriculum.subjects.length}`} active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`بدأت · ${nStarted}`} active={filter === 'started'} onPress={() => setFilter('started')} />
        <Chip label={`لم تبدأ · ${curriculum.subjects.length - nStarted}`} active={filter === 'notstarted'} onPress={() => setFilter('notstarted')} />
      </View>
      {list.map(s => <SubjectCard key={s.key} s={s} />)}
      {list.length === 0 ? <AText tone="muted" align="center">لا توجد مادة مطابقة لبحثك — جرّب كلمة أخرى.</AText> : null}
    </Screen>
  );
}
