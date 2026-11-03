import { describe, expect, it } from 'vitest';
import { buildCalendar, escapeText, fold, icsDate, icsStamp } from './ics';
import { calendarEvents } from './calendar';
import { emptyState, type State, type Workout } from './types';

/* ================= helpers ================= */

let n = 0;
const wo = (o: Partial<Workout> & { type: string; date: string }): Workout => ({
  id: `w${n++}`,
  person: 'tom',
  stats: {},
  ...o
});

function state(ws: Workout[], extra: Partial<State> = {}): State {
  const s = emptyState();
  for (const w of ws) s.workouts[w.id] = w;
  return { ...s, ...extra };
}

/** De losse regels, met de vouwen er weer uit. */
const unfold = (ics: string) => ics.replace(/\r\n /g, '').split('\r\n');

/* ================= opmaak ================= */

describe('escapeText', () => {
  it('ontsnapt backslash, puntkomma, komma en regeleinde', () => {
    expect(escapeText('a\\b')).toBe('a\\\\b');
    expect(escapeText('6 × 800 m; rust 1:30')).toBe('6 × 800 m\\; rust 1:30');
    expect(escapeText('14 km, zone 2')).toBe('14 km\\, zone 2');
    expect(escapeText('regel\nregel')).toBe('regel\\nregel');
  });

  it('laat de dubbele punt met rust — die hoort in een tempo', () => {
    expect(escapeText('5:28 /km')).toBe('5:28 /km');
  });

  it('ontsnapt de backslash vóór de rest, niet erna', () => {
    expect(escapeText('a\\,b')).toBe('a\\\\\\,b');
  });
});

describe('fold', () => {
  it('laat korte regels staan', () => {
    expect(fold('SUMMARY:korte regel')).toBe('SUMMARY:korte regel');
  });

  it('breekt lange regels af op 75 octetten, met een spatie ervoor', () => {
    const line = 'DESCRIPTION:' + 'x'.repeat(200);
    const parts = fold(line).split('\r\n');
    expect(parts.length).toBeGreaterThan(1);
    expect(parts[0]).toHaveLength(75);
    for (const p of parts.slice(1)) expect(p.startsWith(' ')).toBe(true);
    expect(fold(line).replace(/\r\n /g, '')).toBe(line);
  });

  it('knipt niet dwars door een emoji', () => {
    const line = 'SUMMARY:' + '🏃'.repeat(40);
    const back = fold(line).replace(/\r\n /g, '');
    expect(back).toBe(line);
    expect(back).not.toContain('�');
    for (const p of fold(line).split('\r\n')) {
      expect(new TextEncoder().encode(p).length).toBeLessThanOrEqual(75);
    }
  });
});

describe('datums', () => {
  it('schrijft een hele dag zonder streepjes', () => {
    expect(icsDate('2027-04-18')).toBe('20270418');
  });

  it('schrijft een moment in UTC', () => {
    expect(icsStamp(new Date('2026-11-03T14:00:00Z'))).toBe('20261103T140000Z');
  });
});

describe('buildCalendar', () => {
  const ics = buildCalendar({
    name: 'Ironman — Tom',
    events: [{ uid: 'a@b', date: '2027-04-18', title: 'Race', description: 'Gaan' }],
    now: new Date('2026-11-03T14:00:00Z')
  });

  it('gebruikt CRLF en sluit netjes af', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it('zet de einddatum een dag later, want die is exclusief', () => {
    const lines = unfold(ics);
    expect(lines).toContain('DTSTART;VALUE=DATE:20270418');
    expect(lines).toContain('DTEND;VALUE=DATE:20270419');
  });

  it('blokkeert je agenda niet', () => {
    expect(unfold(ics)).toContain('TRANSP:TRANSPARENT');
  });
});

/* ================= inhoud ================= */

describe('calendarEvents', () => {
  it('neemt alleen de trainingen van die persoon mee', () => {
    const s = state([
      wo({ type: 'lange_run', date: '2026-11-10' }),
      wo({ type: 'lange_run', date: '2026-11-11', person: 'quirijn' })
    ]);
    const tom = calendarEvents(s, 'tom');
    expect(tom.filter((e) => e.date === '2026-11-11')).toHaveLength(0);
    expect(tom.filter((e) => e.date === '2026-11-10')).toHaveLength(1);
  });

  it('zet de racedag erbij', () => {
    const race = calendarEvents(emptyState(), 'tom').find((e) => e.date === '2027-04-18');
    expect(race?.title).toContain('IRONMAN 70.3 VALENCIA');
  });

  it('markeert een afgevinkte training met ✅ en wat je deed', () => {
    const s = state([
      wo({
        type: 'lange_run',
        date: '2026-11-10',
        stats: { done: true, tijdMin: 72.5, afstand: 13, gemHr: 141 }
      })
    ]);
    const e = calendarEvents(s, 'tom').find((x) => x.date === '2026-11-10')!;
    expect(e.title.startsWith('✅ ')).toBe(true);
    expect(e.title).toContain('1:12:30');
    expect(e.title).toContain('♥ 141');
  });

  it('toont bij een openstaande training het voorschrift in de titel', () => {
    const s = state(
      [
        wo({
          type: 'lange_run',
          date: '2026-10-11',
          stats: { done: true, afstand: 12, tijdMin: 72, gemHr: 142 }
        }),
        wo({ type: 'lange_run', date: '2026-11-15' })
      ],
      { settings: { tom: { z2Low: 132, z2High: 148, z2Source: 'garmin' } } }
    );
    const e = calendarEvents(s, 'tom').find((x) => x.date === '2026-11-15')!;
    expect(e.title).toContain('🏃');
    expect(e.title).toMatch(/km/);
    expect(e.description).toBeTruthy();
  });

  it('geeft elke training een eigen, vaste sleutel', () => {
    const s = state([
      wo({ type: 'lange_run', date: '2026-11-10' }),
      wo({ type: 'zwem', date: '2026-11-11' })
    ]);
    const uids = calendarEvents(s, 'tom').map((e) => e.uid);
    expect(new Set(uids).size).toBe(uids.length);
    expect(calendarEvents(s, 'tom').map((e) => e.uid)).toEqual(uids);
  });

  it('slaat een training met een onbekend type over', () => {
    const s = state([wo({ type: 'bestaat_niet', date: '2026-11-10' })]);
    expect(calendarEvents(s, 'tom').filter((e) => e.date === '2026-11-10')).toHaveLength(0);
  });
});
