import 'server-only';

import { db, workouts, weekly, garmin, personSettings, weekFlags } from './db';
import { rowToWorkout } from './rows';
import { icuCreds } from './icu';
import { PERSONS } from './config';
import { emptyState, type State } from './types';

/**
 * De hele state uit de database, in de vorm die de client kent.
 * Gedeeld door /api/state en de agenda-feed, zodat beide precies hetzelfde
 * zien — ook de weekmarkeringen en instellingen, want het voorschrift van een
 * training hangt daarvan af.
 */
export async function loadState(): Promise<State> {
  const [wRows, weekRows, garminRows, settingRows, flagRows] = await Promise.all([
    db.select().from(workouts),
    db.select().from(weekly),
    db.select().from(garmin),
    db.select().from(personSettings),
    db.select().from(weekFlags)
  ]);

  const state = emptyState() as any;
  state.updatedAt = new Date().toISOString();
  // wie een intervals.icu-koppeling heeft (alleen ja/nee, nooit de sleutel)
  state.integrations = Object.fromEntries(PERSONS.map((p) => [p, !!icuCreds(p)]));

  for (const r of wRows) state.workouts[r.id] = rowToWorkout(r);

  for (const r of weekRows) {
    (state.weekly[r.person] ||= {})[r.week] = {
      rek: r.rek,
      zuipen: r.zuipen,
      geneukt: r.geneukt
    };
  }

  for (const r of garminRows) {
    (state.garmin[r.person] ||= {})[r.week] = {
      vo2: r.vo2,
      rhr: r.rhr,
      gewicht: r.gewicht
    };
  }

  for (const r of settingRows) {
    state.settings[r.person] = {
      z2Low: r.z2Low,
      z2High: r.z2High,
      maxHr: r.maxHr,
      lthr: r.lthr,
      ftp: r.ftp,
      ftpSource: r.ftpSource,
      z2Source: r.z2Source,
      lastSync: r.lastSync ? r.lastSync.toISOString() : null
    };
  }

  for (const r of flagRows) state.weekFlags[r.week] = r.kind;

  return state as State;
}
