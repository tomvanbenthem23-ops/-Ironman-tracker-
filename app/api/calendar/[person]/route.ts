import { NextRequest, NextResponse } from 'next/server';
import { NAMES, PERSONS } from '@/lib/config';
import { loadState } from '@/lib/load-state';
import { calendarEvents } from '@/lib/calendar';
import { buildCalendar } from '@/lib/ics';
import type { Person } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const preferredRegion = 'fra1'; // Frankfurt: naast de Neon-database

/**
 * De agenda-feed waar de Agenda-app van je telefoon op abonneert.
 *
 * Deze route zit bewust níét achter het inlogscherm: een agenda-app stuurt
 * geen cookie mee. In plaats daarvan staat de sleutel in de link zelf
 * (?key=…), en die link is dus net zo geheim als een wachtwoord. Staat
 * IM_CALENDAR_KEY niet ingesteld, dan bestaat de feed niet.
 *
 * Alleen lezen: wat je in de Agenda-app verandert komt niet terug in de
 * tracker. Dat kan niet anders bij een abonnementskalender.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ person: string }> }
) {
  const secret = process.env.IM_CALENDAR_KEY;
  const given = req.nextUrl.searchParams.get('key') ?? '';

  // geen sleutel ingesteld of een verkeerde: doe alsof de feed niet bestaat
  if (!secret || !timingSafeEqual(given, secret)) return notFound();

  const { person: raw } = await params;
  const person = raw.replace(/\.ics$/i, '').toLowerCase() as Person;
  if (!PERSONS.includes(person)) return notFound();

  try {
    const state = await loadState();
    const body = buildCalendar({
      name: `Ironman — ${NAMES[person]}`,
      description: `Trainingen van ${NAMES[person]} richting de Ironman 70.3 Valencia op 18 april 2027.`,
      events: calendarEvents(state, person)
    });

    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `inline; filename="ironman-${person}.ics"`,
        // nooit uit een cache serveren: anders blijft een oud schema hangen
        'Cache-Control': 'no-store, max-age=0',
        'X-Robots-Tag': 'noindex'
      }
    });
  } catch (e) {
    return new NextResponse(
      e instanceof Error ? e.message : String(e),
      { status: 500 }
    );
  }
}

const notFound = () => new NextResponse('Niet gevonden', { status: 404 });

/** Vergelijkt zonder te verraden hoeveel tekens er klopten. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
