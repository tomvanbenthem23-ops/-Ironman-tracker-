import { addDays, fromIso, iso } from './calc';

/**
 * iCalendar (RFC 5545) in tekstvorm. Alleen opmaak: wat er ín een afspraak
 * staat bepaalt lib/calendar.ts.
 *
 * De regels die er echt toe doen: CRLF als regeleinde, regels afbreken op 75
 * octetten, en in tekstwaarden de backslash, puntkomma, komma en regeleinde
 * ontsnappen. Gaat daar iets mis, dan weigert de Agenda-app van iOS het hele
 * abonnement zonder te zeggen waarom.
 */

const CRLF = '\r\n';
const enc = new TextEncoder();

/** Backslash, puntkomma, komma en regeleinde ontsnappen. Dubbele punt niet. */
export function escapeText(v: string): string {
  return v
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * Regels afbreken op 75 octetten, vervolgregels beginnen met een spatie.
 * Telt bytes, geen tekens: anders sneuvelt een emoji halverwege.
 */
export function fold(line: string): string {
  if (enc.encode(line).length <= 75) return line;

  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  let limit = 75; // vervolgregels hebben één octet minder, want die spatie telt mee

  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > limit) {
      out.push(cur);
      cur = '';
      bytes = 0;
      limit = 74;
    }
    cur += ch;
    bytes += n;
  }
  if (cur) out.push(cur);
  return out.join(CRLF + ' ');
}

/** '2027-04-18' → '20270418' */
export function icsDate(date: string): string {
  return date.replace(/-/g, '');
}

/** Een moment in UTC: '20261103T140000Z' */
export function icsStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export type VEvent = {
  uid: string;
  /** YYYY-MM-DD — alle afspraken duren een hele dag; een training heeft geen tijdstip. */
  date: string;
  title: string;
  description?: string;
  url?: string;
};

export function buildCalendar(opts: {
  name: string;
  description?: string;
  events: VEvent[];
  /** Hoe vaak de agenda-app mag verversen. iOS houdt zich hier losjes aan. */
  ttl?: string;
  now?: Date;
}): string {
  const { name, description, events, ttl = 'PT1H', now = new Date() } = opts;
  const stamp = icsStamp(now);

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ironman 70.3 Valencia//Trainingstracker//NL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(name)}`,
    'X-WR-TIMEZONE:Europe/Amsterdam',
    `REFRESH-INTERVAL;VALUE=DURATION:${ttl}`,
    `X-PUBLISHED-TTL:${ttl}`
  ];
  if (description) lines.push(`X-WR-CALDESC:${escapeText(description)}`);

  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(e.date)}`,
      // einddatum is exclusief: een dag erbij, anders valt de afspraak buiten de dag
      `DTEND;VALUE=DATE:${icsDate(iso(addDays(fromIso(e.date), 1)))}`,
      `SUMMARY:${escapeText(e.title)}`,
      // een training blokkeert je agenda niet
      'TRANSP:TRANSPARENT'
    );
    if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
    if (e.url) lines.push(`URL:${e.url}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.map(fold).join(CRLF) + CRLF;
}
