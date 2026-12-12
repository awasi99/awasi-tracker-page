// Runs in the background when Android asks a widget to draw: when it is added,
// resized, or its update time comes. It reads the saved data and draws.
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { isWidgetName, renderAwasiWidget } from './AwasiWidgets';
import { loadSummary, refreshSavedCurriculum } from './load';

export async function widgetTaskHandler({ widgetInfo, widgetAction, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED' || widgetAction === 'WIDGET_CLICK') return;
  if (!isWidgetName(widgetInfo.widgetName)) return;
  if (widgetAction === 'WIDGET_UPDATE') await refreshSavedCurriculum();
  const summary = await loadSummary();
  renderWidget(renderAwasiWidget(widgetInfo.widgetName, summary, widgetInfo));
}
