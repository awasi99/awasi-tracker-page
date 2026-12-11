// Shapes of the curriculum data the app shows.

export type Topic = {
  id: string; // fixed lesson ID, e.g. PATH-G4. Ticks are saved by this ID.
  title: string;
  taught: boolean; // taught to the batch already
  note: string | null; // date, lecturer or "not taught yet"
};

export type Group = {
  title: string | null; // chapter or section name, null for a single flat list
  section: string | null; // e.g. "شابترات سمستر 7"
  topics: Topic[];
};

export type Subject = {
  key: string; // path, comm, ent, ...
  nameAr: string;
  nameEn: string;
  status: 'started' | 'notstarted' | string;
  batchPct: number;
  countsLine: string;
  badge: string;
  icon: string; // inner SVG markup of a 24x24 stroke icon
  ongoing: { title: string; note: string | null }[];
  groups: Group[];
};

export type TimelineItem = { day: number; month: string; title: string; note: string | null };

export type Curriculum = {
  format: 1;
  updatedLabel: string;
  sheetUrl: string | null;
  totals: { lessons: number; taught: number };
  subjects: Subject[];
  timeline: TimelineItem[];
};
