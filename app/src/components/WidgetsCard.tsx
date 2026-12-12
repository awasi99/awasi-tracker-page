// Lets the student put an Awasi widget on the home screen with one press
// (Android asks the launcher, which shows its own "add" prompt).
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { requestPinWidget } from 'react-native-android-widget';
import type { WidgetName } from '../widgets/AwasiWidgets';
import { AText, Button, Card } from './ui';

const OPTIONS: { name: WidgetName; label: string }[] = [
  { name: 'MyProgress', label: 'تقدّمي' },
  { name: 'BatchProgress', label: 'تقدّم الدفعة' },
  { name: 'SubjectsBoard', label: 'لوحة تقدّم المواد' },
];

export function WidgetsCard() {
  const [msg, setMsg] = useState<string | null>(null);
  if (Platform.OS !== 'android') return null;

  const add = async (name: WidgetName) => {
    setMsg(null);
    const ok = await requestPinWidget({ widgetName: name }).catch(() => false);
    if (!ok) setMsg('الشاشة الرئيسية في جهازك ما بتسمح بالإضافة من هنا. اضغط مطوّلاً على مكان فاضي في الشاشة الرئيسية، اختار «ويدجت»، ودوّر على Awasi Tracker.');
  };

  return (
    <Card style={{ gap: 10 }}>
      <AText weight="heavy">ويدجت الشاشة الرئيسية</AText>
      <AText size={13} tone="ink2">تابع تقدّمك وتقدّم الدفعة من الشاشة الرئيسية بدون ما تفتح التطبيق. بتتحدّث براها كل ما تعلّم درس.</AText>
      <View style={{ gap: 8 }}>
        {OPTIONS.map(o => (
          <Button key={o.name} label={`أضف «${o.label}»`} kind="soft" onPress={() => add(o.name)} />
        ))}
      </View>
      {msg ? <AText size={13} tone="warning">{msg}</AText> : null}
    </Card>
  );
}
