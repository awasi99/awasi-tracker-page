import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ImportPreview } from '../components/ImportPreview';
import { Screen } from '../components/Screen';
import { AText, Button, Card } from '../components/ui';
import { decodeProgress } from '../progress/transfer';

// Opened by the website's link: awasitracker://import?code=AWASI1....
export default function ImportScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const incoming = useMemo(() => (code ? decodeProgress(String(code)) : null), [code]);
  const [done, setDone] = useState<string | null>(null);
  return (
    <Screen title="نقل التقدّم من الموقع" back>
      {done ? (
        <Card style={{ gap: 10 }}>
          <AText weight="heavy" tone="success">{done}</AText>
          <Button label="افتح الرئيسية" onPress={() => router.replace('/')} />
        </Card>
      ) : incoming ? (
        <ImportPreview incoming={incoming} onDone={setDone} />
      ) : (
        <Card style={{ gap: 10 }}>
          <AText weight="heavy">الرابط ما فيه تقدّم نقدر نقراه</AText>
          <AText size={14} tone="ink2">افتح صفحة المتابعة واضغط «نقل تقدمي إلى التطبيق» مرة أخرى، أو انسخ الكود والصقه في تبويب «تقدّمي».</AText>
          <Button label="افتح تبويب تقدّمي" onPress={() => router.replace('/me')} />
        </Card>
      )}
    </Screen>
  );
}
