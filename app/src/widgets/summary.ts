// What the home screen widgets show, worked out from the same data as the app:
// the student's own ticks and the lessons on the tracker page. Kept free of
// React and storage so it can be unit tested and used by the widget task,
// which runs without the app's screens.
import type { Curriculum } from '../data/curriculum';
import { overallStats, subjectStats, type Progress } from '../progress/model';

export type SubjectLine = {
  key: string;
  nameAr: string;
  mine: number;
  total: number;
  myPct: number;
  taught: number;
  batchPct: number;
};

export type WidgetSummary = {
  name: string;
  mine: number;
  total: number;
  myPct: number;
  /** Lessons the batch has been taught (marked taught on the tracker page). */
  taught: number;
  batchPct: number;
  updatedLabel: string;
  subjects: SubjectLine[];
};

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

export function widgetSummary(c: Curriculum, p: Progress): WidgetSummary {
  const all = overallStats(c, p);
  return {
    name: p.name.trim(),
    mine: all.mine,
    total: all.total,
    myPct: all.pct,
    taught: all.taught,
    batchPct: pct(all.taught, all.total),
    updatedLabel: c.updatedLabel,
    subjects: c.subjects.map(s => {
      const st = subjectStats(s, p);
      return {
        key: s.key,
        nameAr: s.nameAr,
        mine: st.mine,
        total: st.total,
        myPct: st.pct,
        taught: st.taught,
        batchPct: pct(st.taught, st.total),
      };
    }),
  };
}
