import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { NAMES, PERSONS } from '@/lib/config';
import { SiteFooter } from '../ui/site-footer';
import { CopyField } from '../ui/copy-field';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Agenda koppelen',
  description:
    'Zet je trainingen in de Agenda-app van je telefoon met een abonnementskalender.'
};

/**
 * De abonneerlinks voor de agenda-feed. Staat achter het inlogscherm, want in
 * de link staat de sleutel waarmee de feed te lezen is (zie app/api/calendar).
 */
export default async function AgendaKoppelenPage() {
  const key = process.env.IM_CALENDAR_KEY;
  const h = await headers();
  const host = h.get('host') ?? 'ironman-tracker-khaki.vercel.app';
  const proto = host.startsWith('localhost') ? 'http' : 'https';

  const links = PERSONS.map((p) => {
    const path = `/api/calendar/${p}.ics?key=${encodeURIComponent(key ?? '')}`;
    return {
      person: p,
      https: `${proto}://${host}${path}`,
      webcal: `webcal://${host}${path}`
    };
  });

  return (
    <>
      <header className="bg-im-navy px-6 py-4 text-white">
        <Link
          href="/"
          className="inline-block rounded-im-ctl text-[1.35rem] font-bold tracking-[.5px] hover:opacity-90"
        >
          🏊🚴🏃 IRONMAN 70.3 VALENCIA
          <small className="mt-0.5 block text-[.8rem] font-normal text-im-navy-soft">
            Zondag 18 april 2027 · doel: onder de 5 uur
          </small>
        </Link>
      </header>

      <main className="px-6 py-8">
        <article className="mx-auto max-w-[68ch] rounded-im-card bg-white p-6 text-[.95rem] leading-relaxed shadow-im-card sm:p-8 [&_h2]:mb-2 [&_h2]:mt-7 [&_h2]:text-[1.1rem] [&_h2]:font-bold [&_li]:mt-1 [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
          <h1 className="text-[1.5rem] font-bold">Agenda koppelen</h1>
          <p className="text-im-muted">
            Je trainingen in de Agenda-app van je telefoon, met het voorschrift
            erbij. De agenda werkt zichzelf bij als er iets in de tracker
            verandert.
          </p>

          {!key ? (
            <>
              <h2>Nog niet aangezet</h2>
              <p>
                Er is nog geen sleutel ingesteld, dus de feed bestaat niet. Zet
                in Vercel bij <b>Settings → Environment Variables</b> een
                variabele <code>IM_CALENDAR_KEY</code> met een lange,
                willekeurige waarde en deploy opnieuw. Daarna staan hier de
                links.
              </p>
            </>
          ) : (
            <>
              <h2>Jullie links</h2>
              <p>
                Open je deze pagina op je iPhone, dan is één tik op de
                webcal-link genoeg: de Agenda-app vraagt dan of je je wil
                abonneren.
              </p>

              {links.map((l) => (
                <section key={l.person} className="mt-5">
                  <h3 className="font-bold">{NAMES[l.person]}</h3>
                  <p className="mt-1">
                    <a
                      href={l.webcal}
                      className="font-semibold text-im-accent underline underline-offset-2"
                    >
                      Abonneren op de agenda van {NAMES[l.person]}
                    </a>
                  </p>
                  <CopyField
                    value={l.https}
                    label={`Agenda-link van ${NAMES[l.person]}`}
                  />
                </section>
              ))}

              <h2>Met de hand, op je iPhone</h2>
              <p>Lukt de tik op de link niet, dan kan het ook zo:</p>
              <ul>
                <li>
                  <b>iOS 26 of nieuwer:</b> Agenda-app → <i>Agenda&apos;s</i>{' '}
                  onderin → <i>Abonnementskalender toevoegen</i> → plak de link
                  → <i>Zoek</i> → naam en kleur kiezen → <i>Gereed</i>.
                </li>
                <li>
                  <b>Ouder:</b> Instellingen → Agenda → <i>Accounts</i> →{' '}
                  <i>Nieuwe account</i> → <i>Anders</i> →{' '}
                  <i>Voeg agenda-abonnement toe</i> → plak de link.
                </li>
              </ul>

              <h2>Goed om te weten</h2>
              <ul>
                <li>
                  <b>Alleen lezen.</b> Wat je in de Agenda-app verandert of
                  weggooit komt niet terug in de tracker — en is bij de volgende
                  verversing weer terug. Plannen en afvinken doe je hier.
                </li>
                <li>
                  <b>Bewaar de link als een wachtwoord.</b> Wie hem heeft, kan
                  je trainingsschema lezen. Deel hem dus niet, en zet hem niet
                  in een gedeelde agenda.
                </li>
                <li>
                  <b>Verversen gaat op het tempo van je telefoon.</b> Je vraagt
                  hem elk uur te kijken, maar iOS bepaalt zelf wanneer het
                  uitkomt. Wil je iets meteen zien, kijk dan in de tracker.
                </li>
                <li>
                  Afgevinkte trainingen blijven staan, met een ✅ en wat je
                  werkelijk deed.
                </li>
              </ul>

              <p className="mt-6 text-[.85rem] text-im-muted">
                Is een link ergens beland waar hij niet hoort? Verander dan{' '}
                <code>IM_CALENDAR_KEY</code> in Vercel. Alle oude links stoppen
                dan met werken en jullie abonneren je opnieuw.
              </p>
            </>
          )}

          <p className="mt-7">
            <Link
              href="/"
              className="underline underline-offset-2 hover:text-im-ink"
            >
              ← Terug naar de tracker
            </Link>
          </p>
        </article>
      </main>

      <SiteFooter />
    </>
  );
}
