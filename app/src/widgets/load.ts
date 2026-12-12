// Reads the saved ticks and the last downloaded curriculum straight from
// storage. The widget task runs in the background without the app's screens,
// so it can't use the React providers.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bundled, CACHE_KEY, downloadCurriculum, validateCurriculum, type Curriculum } from '../data/curriculum';
import { empty, normalize, STORAGE_KEY, type Progress } from '../progress/model';
import { widgetSummary, type WidgetSummary } from './summary';

export async function loadSaved(): Promise<{ curriculum: Curriculum; progress: Progress }> {
  let curriculum: Curriculum = bundled;
  let progress: Progress = empty();
  try {
    const [rawCur, rawProg] = await Promise.all([AsyncStorage.getItem(CACHE_KEY), AsyncStorage.getItem(STORAGE_KEY)]);
    if (rawCur) curriculum = validateCurriculum(JSON.parse(rawCur).data) ?? bundled;
    if (rawProg) progress = normalize(JSON.parse(rawProg)) ?? progress;
  } catch {}
  return { curriculum, progress };
}

export async function loadSummary(): Promise<WidgetSummary> {
  const { curriculum, progress } = await loadSaved();
  return widgetSummary(curriculum, progress);
}

/** Used by the hourly widget update: fetches the tracker page so the batch's
 *  numbers stay current even when the app isn't opened. Keeps the old copy
 *  when the phone is offline. */
export async function refreshSavedCurriculum(): Promise<void> {
  try {
    const fresh = await downloadCurriculum(10000);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: fresh }));
  } catch {}
}
