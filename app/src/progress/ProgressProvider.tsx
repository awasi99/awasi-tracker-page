import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { empty, normalize, resolveInfCheck, setMany, STORAGE_KEY, toggle as toggleOne, type Progress } from './model';

type Ctx = {
  ready: boolean;
  progress: Progress;
  isDone: (id: string) => boolean;
  toggle: (id: string) => void;
  setMany: (ids: string[], on: boolean) => void;
  setName: (name: string) => void;
  replace: (p: Progress) => void;
  answerInfCheck: (savedBeforeSplit: boolean) => void;
  reset: () => void;
};
const ProgCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState<Progress>(empty);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        const p = raw ? normalize(JSON.parse(raw)) : null;
        if (p) setProgress(p);
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress)).catch(() => {});
  }, [progress]);

  const isDone = useCallback((id: string) => !!progress.done[id], [progress]);
  const value = useMemo<Ctx>(() => ({
    ready,
    progress,
    isDone,
    toggle: id => setProgress(p => toggleOne(p, id)),
    setMany: (ids, on) => setProgress(p => setMany(p, ids, on)),
    setName: name => setProgress(p => ({ ...p, name: name.slice(0, 80) })),
    replace: p => setProgress(p),
    answerInfCheck: before => setProgress(p => resolveInfCheck(p, before)),
    reset: () => setProgress(p => ({ ...empty(), name: p.name })),
  }), [ready, progress, isDone]);

  return <ProgCtx.Provider value={value}>{children}</ProgCtx.Provider>;
}

export function useProgress() {
  const v = useContext(ProgCtx);
  if (!v) throw new Error('useProgress outside ProgressProvider');
  return v;
}
