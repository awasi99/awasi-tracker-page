import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { ImportPreview } from '../../components/ImportPreview';
import { InfCheckBanner } from '../../components/InfCheckBanner';
import { Screen } from '../../components/Screen';
import { WidgetsCard } from '../../components/WidgetsCard';
import { AText, Button, Card, Chip, ProgressBar, ROW } from '../../components/ui';
import { useCurriculum } from '../../data/CurriculumProvider';
import { allTopics } from '../../data/curriculum';
import { orphanIds, overallStats, type Progress } from '../../progress/model';
import { useProgress } from '../../progress/ProgressProvider';
import { decodeProgress, encodeProgress } from '../../progress/transfer';
import { fonts, radius } from '../../theme/awasi';
import { useAwasi, type ThemePref } from '../../theme/ThemeProvider';

const SITE = 'https://awasi99.github.io/awasi-tracker-page/';

export default function Me() {
  const { c, pref, setPref } = useAwasi();
  const { curriculum, sync, lastSynced, refresh } = useCurriculum();
  const { progress, setName, setMany, reset } = useProgress();
  const st = overallStats(curriculum, progress);
  const [paste, setPaste] = useState('');
  const [incoming, setIncoming] = useState<Progress | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const orphans = orphanIds(curriculum, progress).length;

  const input = {
    backgroundColor: c.surface2,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: c.ink,
    fontFamily: fonts.regular,
    fontSize: 15,
    textAlign: 'right' as const,
    writingDirection: 'rtl' as const,
  };

  const tryImport = (text: string) => {
    const p = decodeProgress(text);
    setMsg(p ? null : 'ما لقينا تقدّماً في هذا النص. انسخ الكود من صفحة المتابعة كاملاً.');
    setIncoming(p);
  };

  const pickFile = async () => {
    setMsg(null);
    const res = await DocumentPicker.getDocumentAsync({ type: ['text/html', 'text/plain', 'application/json', '*/*'], copyToCacheDirectory: true });
    if (res.canceled || !res.assets?.length) return;
    try {
      const text = await new File(res.assets[0].uri).text();
      const p = decodeProgress(text);
      if (!p) setMsg('الملف ده ما فيه تقدّم محفوظ. اختار النسخة الأوفلاين اللي نزّلتها من صفحة المتابعة.');
      setIncoming(p);
    } catch {
      setMsg('ما قدرنا نفتح الملف.');
    }
  };

  return (
    <Screen title="تقدّمي" subtitle="علاماتك محفوظة على جهازك" refreshing={sync === 'loading'} onRefresh={refresh}>
      <InfCheckBanner />

      <Card style={{ gap: 10 }}>
        <AText size={13} weight="bold" tone="ink2">الاسم (اختياري — يُحفظ على جهازك فقط)</AText>
        <TextInput value={progress.name} onChangeText={setName} placeholder="اكتب اسمك…" placeholderTextColor={c.muted} style={input} autoComplete="name" />
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
          <AText weight="heavy">أنجزت {st.mine} من {st.total}</AText>
          <AText size={20} weight="black" tone="success">{st.pct}%</AText>
        </View>
        <ProgressBar value={st.pct} color={c.success} height={10} />
        <Button
          label="✓ علّم كل ما تمّ تدريسه كمُنجز"
          kind="soft"
          disabled={st.taughtMine === st.taught}
          onPress={() => setMany(allTopics(curriculum).filter(t => t.taught).map(t => t.id), true)}
        />
        {orphans ? <AText size={12} tone="muted">{orphans} علامة لدروس لم تعد في المنهج — محفوظة ولا تُحسب.</AText> : null}
      </Card>

      <WidgetsCard />

      <Card style={{ gap: 10 }}>
        <AText weight="heavy">نقل تقدّمك من صفحة المتابعة</AText>
        <AText size={13} tone="ink2">
          في صفحة المتابعة على المتصفح اضغط «نقل تقدمي إلى التطبيق»، وبيفتح التطبيق براه. أو انسخ الكود والصقه هنا، أو اختار النسخة الأوفلاين اللي نزّلتها.
        </AText>
        <TextInput value={paste} onChangeText={setPaste} placeholder="الصق الكود هنا (يبدأ بـ AWASI1.)" placeholderTextColor={c.muted} style={[input, { minHeight: 70 }]} multiline autoCapitalize="none" autoCorrect={false} />
        <View style={{ flexDirection: ROW, gap: 8 }}>
          <View style={{ flex: 1 }}><Button label="قراءة الكود" onPress={() => tryImport(paste)} disabled={!paste.trim()} /></View>
          <View style={{ flex: 1 }}><Button label="الصق من الحافظة" kind="ghost" onPress={async () => { const t = await Clipboard.getStringAsync(); setPaste(t); tryImport(t); }} /></View>
        </View>
        <Button label="اختر نسخة أوفلاين (ملف HTML)" kind="ghost" onPress={pickFile} />
        {msg ? <AText size={13} tone={msg.includes('✓') ? 'success' : 'danger'}>{msg}</AText> : null}
      </Card>

      {incoming ? (
        <ImportPreview
          incoming={incoming}
          onDone={m => {
            setIncoming(null);
            setPaste('');
            setMsg(m);
          }}
        />
      ) : null}

      <Card style={{ gap: 10 }}>
        <AText weight="heavy">نسخة احتياطية</AText>
        <AText size={13} tone="ink2">انسخ كود تقدّمك واحفظه أو أرسله لنفسك. تقدر تلصقه في التطبيق على جهاز تاني.</AText>
        <Button
          label="انسخ كود تقدّمي"
          kind="soft"
          onPress={async () => {
            await Clipboard.setStringAsync(encodeProgress(progress));
            setMsg('اتنسخ الكود ✓');
          }}
        />
      </Card>

      <Card style={{ gap: 10 }}>
        <AText weight="heavy">المظهر</AText>
        <View style={{ flexDirection: ROW, gap: 8 }}>
          {([['system', 'تلقائي'], ['light', 'نهاري'], ['dark', 'ليلي']] as [ThemePref, string][]).map(([p, l]) => (
            <Chip key={p} label={l} active={pref === p} onPress={() => setPref(p)} />
          ))}
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <AText weight="heavy">المنهج</AText>
        <AText size={13} tone="ink2">
          {sync === 'loading' ? 'جارٍ التحديث…' : lastSynced ? `آخر تحديث من الموقع: ${new Date(lastSynced).toLocaleString('ar')}` : 'تعرض النسخة المضمّنة في التطبيق.'}
        </AText>
        <View style={{ flexDirection: ROW, gap: 8 }}>
          <View style={{ flex: 1 }}><Button label="حدّث الآن" kind="ghost" onPress={refresh} /></View>
          <View style={{ flex: 1 }}><Button label="افتح الموقع" kind="ghost" onPress={() => Linking.openURL(SITE)} /></View>
        </View>
        {curriculum.sheetUrl ? <Button label="شيت المتابعة" kind="ghost" onPress={() => Linking.openURL(curriculum.sheetUrl!)} /> : null}
      </Card>

      <Card style={{ gap: 8, borderColor: confirmReset ? c.danger : c.line }}>
        <Button
          label={confirmReset ? 'متأكد؟ اضغط مرة أخرى للمسح نهائياً' : 'مسح تقدّمي'}
          kind="danger"
          onPress={() => {
            if (confirmReset) {
              reset();
              setConfirmReset(false);
              setMsg(null);
            } else {
              setConfirmReset(true);
              setTimeout(() => setConfirmReset(false), 3500);
            }
          }}
        />
      </Card>

      <AText size={12} tone="muted" align="center">
        الأمانة الأكاديمية للأواسي · دفعة 99 · الإصدار {Constants.expoConfig?.version ?? '1.0.0'}
      </AText>
    </Screen>
  );
}
