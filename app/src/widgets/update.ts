// Redraws every Awasi widget on the home screen with fresh numbers.
// Called by the app after a tick or a new curriculum download.
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { WIDGET_NAMES, renderAwasiWidget } from './AwasiWidgets';
import type { WidgetSummary } from './summary';

export async function updateAllWidgets(summary: WidgetSummary) {
  if (Platform.OS !== 'android') return;
  await Promise.all(
    WIDGET_NAMES.map(name =>
      requestWidgetUpdate({ widgetName: name, renderWidget: info => renderAwasiWidget(name, summary, info) }).catch(() => {}),
    ),
  );
}
