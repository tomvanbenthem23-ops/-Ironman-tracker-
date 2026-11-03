import { DEFAULT_KIND, KIND_SHORT, NAMES, RACE_DATE, TYPES } from './config';
import { plannedKind } from './advice';
import { derivedSpeed, fmtSpeed, fmtTijd, structureSummary } from './calc';
import { compliance, prescribe } from './prescribe';
import type { Person, State, Workout } from './types';
import type { VEvent } from './ics';

/**
 * Van trainingen naar agenda-afspraken. Houdt dezelfde lijn aan als het
 * kaartje in de agenda (app/ui/agenda/workout-card.tsx): staat een training
 * nog open, dan lees je het voorschrift; is hij afgevinkt, dan wat je deed.
 */

const EMOJI: Record<string, string> = {
  run: '🏃',
  fiets: '🚴',
  zwem: '🏊',
  kracht: '💪'
};

const VERDICT_WORD = {
  hit: 'volgens voorschrift',
  close: 'dicht bij het voorschrift',
  miss: 'week af van het voorschrift'
} as const;

/** Stabiel per training, zodat een wijziging de afspraak bijwerkt en niet verdubbelt. */
const uidFor = (id: string) => `${id}@ironman.tracker`;

export function calendarEvents(state: State, person: Person): VEvent[] {
  const events: Workout[] = Object.values(state.workouts)
    .filter((w) => w.person === person && TYPES[w.type])
    .sort((a, b) => (a.date === b.date ? (a.id < b.id ? -1 : 1) : a.date < b.date ? -1 : 1));

  const out = events.map((w) => eventFor(state, w));
  out.push(raceEvent(person));
  return out;
}

function eventFor(state: State, w: Workout): VEvent {
  const t = TYPES[w.type];
  const s = w.stats || {};
  const isKracht = t.cat === 'kracht';
  const done = !!s.done;
  const kind = plannedKind(state, w);
  const plan = isKracht ? null : prescribe(state, { ...w, kind });
  const structure = isKracht ? '' : structureSummary(w.structure, w.type);

  // soort alleen noemen als die afwijkt van wat het type al zegt
  const label =
    !isKracht && kind !== DEFAULT_KIND[w.type]
      ? `${t.label} · ${KIND_SHORT[kind]}`
      : t.label;

  const lines: string[] = [];
  let title: string;

  if (done) {
    const meta: string[] = [];
    if (!isKracht) {
      if (s.tijdMin) meta.push(fmtTijd(s.tijdMin));
      const spd = derivedSpeed(w);
      // bij blokken zegt het gemiddelde weinig, binnen op de rollen ook niet
      if (spd != null && !structure && !w.indoor) meta.push(fmtSpeed(spd, w.type));
      if (w.indoor && s.vermogen) meta.push(`${s.vermogen} W`);
      if (s.gemHr) meta.push(`♥ ${s.gemHr}`);
    }
    title = `✅ ${label}${meta.length ? ` — ${meta.join(' · ')}` : ''}`;

    if (structure) lines.push(structure);
    if (w.indoor) lines.push('Binnen op de hometrainer.');
    if (plan) {
      lines.push(`Voorschrift was: ${plan.summary}`);
      const v = compliance(w, plan);
      if (v) lines.push(`Oordeel: ${VERDICT_WORD[v.verdict]} — ${v.notes.join(' · ')}`);
    }
  } else {
    title = `${EMOJI[t.cat] ?? ''} ${label}${plan ? ` — ${plan.summary}` : ''}`.trim();
    if (plan) {
      lines.push(...plan.details);
      if (plan.missing) lines.push(plan.missing);
    } else if (isKracht) {
      lines.push(t.sub || 'Krachttraining.');
    }
  }

  lines.push('', `${NAMES[w.person]} · afvinken in de tracker.`);

  return {
    uid: uidFor(w.id),
    date: w.date,
    title,
    description: lines.join('\n').trim()
  };
}

function raceEvent(person: Person): VEvent {
  return {
    uid: uidFor(`race-${person}`),
    date: RACE_DATE,
    title: '🏁 IRONMAN 70.3 VALENCIA',
    description: [
      '1,9 km zwemmen · 90 km fietsen · 21,1 km lopen.',
      'Doel: onder de 5 uur — 0:37 zwemmen, 2:33 fietsen, 1:42 lopen, 0:08 wissels.'
    ].join('\n')
  };
}
