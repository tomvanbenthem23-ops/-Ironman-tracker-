import type { Discipline, Kind, Person } from './types';

/**
 * Vaste configuratie — sectie 6 van IRONMAN_PROMPT.md.
 * Dit is géén gebruikersdata: de sleutels hieronder staan in de database bij
 * elke training en mogen daarom nooit hernoemd worden.
 */

export const NAMES: Record<Person, string> = { tom: 'Tom', quirijn: 'Quirijn' };
export const PERSONS: Person[] = ['tom', 'quirijn'];

export type TrainingType = {
  label: string;
  sub: string;
  cat: Discipline;
  phase: 1 | 2;
  color: string;
  border: string;
  goal: number | null;
};

export const TYPES: Record<string, TrainingType> = {
  lange_run:    { label: 'Lange run',        sub: '40–75 min',             cat: 'run',    phase: 1, color: '#d5e8d4', border: '#82b366', goal: 5.25 },
  korte_run:    { label: 'Korte run',        sub: 'interval / hoog tempo', cat: 'run',    phase: 1, color: '#d5e8d4', border: '#82b366', goal: 4.667 },
  lange_fiets:  { label: 'Lange fiets',      sub: '90–120 min',            cat: 'fiets',  phase: 1, color: '#ffe6cc', border: '#d79b00', goal: 33 },
  korte_fiets:  { label: 'Korte fiets',      sub: '± 30 km',               cat: 'fiets',  phase: 1, color: '#ffe6cc', border: '#d79b00', goal: 35 },
  zwem:         { label: 'Zwemtraining',     sub: '',                      cat: 'zwem',   phase: 1, color: '#dae8fc', border: '#6c8ebf', goal: 2.0 },
  core:         { label: 'Core / benen',     sub: 'stability',             cat: 'kracht', phase: 1, color: '#f8cecc', border: '#b85450', goal: null },
  upper:        { label: 'Upper body',       sub: '',                      cat: 'kracht', phase: 1, color: '#f8cecc', border: '#b85450', goal: null },

  long_run:     { label: 'Long run',         sub: '75–100 min duur',       cat: 'run',    phase: 2, color: '#ea9999', border: '#b3423c', goal: 5.25 },
  interval_run: { label: 'Interval run',     sub: 'hoog tempo',            cat: 'run',    phase: 2, color: '#ea9999', border: '#b3423c', goal: 4.667 },
  easy_run:     { label: 'Easy run',         sub: 'rustig / herstel',      cat: 'run',    phase: 2, color: '#ea9999', border: '#b3423c', goal: 5.75 },
  bike60:       { label: '60 min bike ride', sub: '',                      cat: 'fiets',  phase: 2, color: '#ffe599', border: '#bf9000', goal: 35 },
  bike90:       { label: '90–120 min bike',  sub: '',                      cat: 'fiets',  phase: 2, color: '#ffe599', border: '#bf9000', goal: 33 },
  bike150:      { label: '150 min bike ride',sub: '',                      cat: 'fiets',  phase: 2, color: '#ffe599', border: '#bf9000', goal: 31 },
  swim2000:     { label: 'Swim 1 — 2000m',   sub: '',                      cat: 'zwem',   phase: 2, color: '#9fc5e8', border: '#3d85c6', goal: 2.0 },
  swim_int:     { label: 'Swim 2 — interval',sub: '',                      cat: 'zwem',   phase: 2, color: '#9fc5e8', border: '#3d85c6', goal: 1.917 },
  legs_core:    { label: 'Legs + core',      sub: '',                      cat: 'kracht', phase: 2, color: '#b6d7a8', border: '#6aa84f', goal: null },
  upper_body:   { label: 'Upper body session',sub: '',                     cat: 'kracht', phase: 2, color: '#b6d7a8', border: '#6aa84f', goal: null },
  full_body:    { label: 'Full body session',sub: '',                      cat: 'kracht', phase: 2, color: '#b6d7a8', border: '#6aa84f', goal: null }
};


/** Lager tempo is beter (run, zwem) vs. hogere snelheid is beter (fiets). */
export const BETTER: Record<'run' | 'fiets' | 'zwem', 'low' | 'high'> = {
  run: 'low',
  fiets: 'high',
  zwem: 'low'
};

export const RACE = new Date(2027, 3, 18, 8, 0, 0);
export const RACE_DATE = '2027-04-18';

/** [jaar, maandindex] — precies acht maanden, navigatie klemt hierop. */
export const MONTHS: [number, number][] = [
  [2026, 8], [2026, 9], [2026, 10], [2026, 11],
  [2027, 0], [2027, 1], [2027, 2], [2027, 3]
];

export const MONTH_NAMES = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december'
];
export const DAY_NAMES = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

/**
 * Eerste dag van fase 2, per persoon: palet, voorschriften en weekadvies
 * schakelen hier om. Tom begint op maandag 11 januari: 12 weken fase 2 t/m
 * zondag 4 april, daarna twee weken rust richting de race (taper vanaf
 * 5 april, raceweek vanaf 12 april).
 */
export const PHASE2_FROM: Record<Person, Date> = {
  tom: new Date(2027, 0, 11),
  quirijn: new Date(2027, 0, 1)
};

/** Valt deze dag voor deze persoon in fase 2? Datum als Date of 'YYYY-MM-DD'. */
export function isPhase2(person: Person, date: Date | string): boolean {
  // zelfde parsing als fromIso (calc.ts importeert config, dus niet andersom)
  const [y, m, dd] = typeof date === 'string' ? date.split('-').map(Number) : [];
  const d = typeof date === 'string' ? new Date(y, m - 1, dd) : date;
  return +d >= +PHASE2_FROM[person];
}
export const PANDA_START = new Date(2026, 7, 31); // eerste week die telt

export const SEPT_FROM = '2026-09-01';

export const DISCIPLINES: {
  cat: 'run' | 'fiets' | 'zwem';
  emoji: string;
  naam: string;
  color: string;
}[] = [
  { cat: 'run', emoji: '🏃', naam: 'Lopen', color: '#b3423c' },
  { cat: 'fiets', emoji: '🚴', naam: 'Fietsen', color: '#bf9000' },
  { cat: 'zwem', emoji: '🏊', naam: 'Zwemmen', color: '#3d85c6' }
];

/* ================= SOORT SESSIE ================= */

/** Welke soorten er per discipline te kiezen zijn, met hun Nederlandse label. */
export const KINDS: Record<Discipline, { kind: Kind; label: string }[]> = {
  run: [
    { kind: 'long', label: 'Long run (zone 2)' },
    { kind: 'easy', label: 'Easy run' },
    { kind: 'threshold', label: 'Threshold' },
    { kind: 'interval', label: 'Interval' }
  ],
  fiets: [
    { kind: 'endurance', label: 'Duurrit' },
    { kind: 'tempo', label: 'Tempo / sweet spot' },
    { kind: 'interval', label: 'Interval' }
  ],
  zwem: [
    { kind: 'continuous', label: 'Doorzwemmen' },
    { kind: 'sets', label: 'Sets (bv. 7 × 200 m)' }
  ],
  kracht: [{ kind: 'strength', label: 'Kracht' }]
};

/**
 * Standaardsoort per type-sleutel. Een sessie zonder eigen `kind` (alles van
 * vóór oktober) valt hierop terug. Korte runs zijn meestal interval, soms
 * threshold — dat is in de modal om te zetten.
 */
export const DEFAULT_KIND: Record<string, Kind> = {
  lange_run: 'long',
  korte_run: 'interval',
  lange_fiets: 'endurance',
  korte_fiets: 'tempo',
  zwem: 'sets',
  core: 'strength',
  upper: 'strength',
  long_run: 'long',
  interval_run: 'interval',
  easy_run: 'easy',
  bike60: 'tempo',
  bike90: 'endurance',
  bike150: 'endurance',
  swim2000: 'continuous',
  swim_int: 'sets',
  legs_core: 'strength',
  upper_body: 'strength',
  full_body: 'strength'
};

export const KIND_SHORT: Record<Kind, string> = {
  long: 'long',
  easy: 'easy',
  threshold: 'threshold',
  interval: 'interval',
  endurance: 'duur',
  tempo: 'tempo',
  continuous: 'doorzwemmen',
  sets: 'sets',
  strength: 'kracht'
};

/** Beaufort-schaal → gemiddelde windsnelheid in km/u (midden van de band). */
export const BFT_KMH = [0, 3, 9, 15, 24, 34, 44, 56, 68, 82, 96, 110, 120];

/* ================= RACE & PERIODISERING ================= */

/**
 * Hoe 5:00 over de onderdelen verdeeld is, in minuten. De oude racedoelen
 * (2:00/100m, 33 km/u, 5:15/km) kwamen samen op ±5:21 uit — dit telt wél op
 * tot 300: zwem 1:57/100m, fiets 35,3 km/u, run 4:50/km, wissels 8 min.
 */
export const GOAL_SPLITS = { zwem: 37, fiets: 153, run: 102, wissels: 8 } as const;
export const RACE_DIST = { zwemM: 1900, fietsKm: 90, runKm: 21.1 } as const;

/** Maandag van de eerste opbouwweek; vanaf hier loopt het 3:1-ritme. */
export const BLOCK_START = new Date(2026, 9, 5);
/** Taperweek en raceweek. */
export const TAPER_WEEK = new Date(2027, 3, 5);
export const RACE_WEEK = new Date(2027, 3, 12);

/**
 * Hoeveel sneller je per week kunt worden, in snelheid (0,002 = 0,2%).
 * Realistisch en ambitieus; fietssnelheid groeit maar met de derdemachtswortel
 * van je vermogen. Gebruikt door "Wat 5:00 vraagt" (goal.ts) én als bovengrens
 * voor de vooruitgang in de projectie (race.ts), zodat die twee kloppen.
 */
export const GROWTH_RATES = {
  zwem: { realistic: 0.003, ambitious: 0.006 },
  run: { realistic: 0.0025, ambitious: 0.005 },
  fiets: { realistic: 0.002, ambitious: 0.0035 }
} as const;
