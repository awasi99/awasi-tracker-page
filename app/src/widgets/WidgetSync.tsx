// Keeps the home screen widgets in step with the app: after a tick, a name
// change or a new curriculum, the widgets are redrawn a moment later.
import { useEffect, useRef } from 'react';
import { useCurriculum } from '../data/CurriculumProvider';
import { useProgress } from '../progress/ProgressProvider';
import { widgetSummary } from './summary';
import { updateAllWidgets } from './update';

export function WidgetSync() {
  const { curriculum } = useCurriculum();
  const { progress, ready } = useProgress();
  const last = useRef('');

  useEffect(() => {
    if (!ready) return;
    const summary = widgetSummary(curriculum, progress);
    const json = JSON.stringify(summary);
    if (json === last.current) return;
    const t = setTimeout(() => {
      last.current = json;
      updateAllWidgets(summary).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [curriculum, progress, ready]);

  return null;
}
