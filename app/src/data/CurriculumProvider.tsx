import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { bundled, parseCurriculum, REMOTE_URL, validateCurriculum, type Curriculum } from './curriculum';

const CACHE_KEY = 'awasi-tracker-curriculum-v1';

type SyncState = 'idle' | 'loading' | 'ok' | 'offline';
type Ctx = {
  curriculum: Curriculum;
  sync: SyncState;
  lastSynced: number | null;
  refresh: () => Promise<void>;
};
const CurCtx = createContext<Ctx | null>(null);

export function CurriculumProvider({ children }: { children: ReactNode }) {
  const [curriculum, setCurriculum] = useState<Curriculum>(bundled);
  const [sync, setSync] = useState<SyncState>('idle');
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const shownJson = useRef<string>(JSON.stringify(bundled));
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setSync('loading');
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      // credentials 'omit': the page needs no cookies, and on Android asking for
      // them starts the system WebView's cookie store on a network thread, which
      // closed the app on some phones as soon as it started.
      const res = await fetch(`${REMOTE_URL}?t=${Date.now()}`, { signal: ctrl.signal, credentials: 'omit' });
      clearTimeout(timer);
      if (!res.ok) throw new Error(String(res.status));
      // A page the parser can't read keeps the last good copy on screen.
      const fresh = validateCurriculum(parseCurriculum(await res.text()));
      if (!fresh) throw new Error('invalid');
      const at = Date.now();
      const json = JSON.stringify(fresh);
      // Only redraw the app when the lessons really changed.
      if (json !== shownJson.current) {
        shownJson.current = json;
        setCurriculum(fresh);
      }
      setLastSynced(at);
      setSync('ok');
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ at, data: fresh }));
    } catch {
      setSync('offline');
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const { at, data } = JSON.parse(raw);
          const cached = validateCurriculum(data);
          if (cached) {
            shownJson.current = JSON.stringify(cached);
            setCurriculum(cached);
            setLastSynced(at);
          }
        }
      } catch {}
      refresh();
    })();
  }, [refresh]);

  const value = useMemo(() => ({ curriculum, sync, lastSynced, refresh }), [curriculum, sync, lastSynced, refresh]);
  return <CurCtx.Provider value={value}>{children}</CurCtx.Provider>;
}

export function useCurriculum() {
  const v = useContext(CurCtx);
  if (!v) throw new Error('useCurriculum outside CurriculumProvider');
  return v;
}
