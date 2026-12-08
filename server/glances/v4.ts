import { SECONDS_PER_DAY, SECONDS_PER_HOUR, SECONDS_PER_MINUTE } from '../core/wire.ts';

/**
 * Lifts a Glances 4 `/api/4/all` body into the Glances 5 `/api/5/all` shape, which is the one
 * `parseReading` reads. Glances 4 only receives security releases now; this file is all that
 * remains of it and can go once no host runs it.
 */

/** A rate field Glances 5 names plainly and Glances 4 suffixed. */
interface RenamedRate {
  plugin: string;
  /** The Glances 5 name, already per second. */
  to: string;
  /** The Glances 4 per-second name. Its plain name held the change since the last update. */
  from: string;
}

const RENAMED_RATES: readonly RenamedRate[] = [
  { plugin: 'network', to: 'bytes_recv', from: 'bytes_recv_rate_per_sec' },
  { plugin: 'network', to: 'bytes_sent', from: 'bytes_sent_rate_per_sec' },
  { plugin: 'diskio', to: 'read_bytes', from: 'read_bytes_rate_per_sec' },
  { plugin: 'diskio', to: 'write_bytes', from: 'write_bytes_rate_per_sec' },
];

/** Python's `str(timedelta)`, which Glances 4 sends as its uptime: "11 days, 19:38:21" or "4:05:06". */
const UPTIME_PATTERN = /^(?:(\d+) days?, )?(\d+):(\d{2}):(\d{2})(?:\.\d+)?$/;

/**
 * Reads a Glances 4 uptime string as seconds.
 *
 * @param uptime - The uptime as Glances 4 words it.
 * @returns The seconds, or null when it is not in that form.
 */
export function uptimeSecondsOf(uptime: string): number | null {
  const match = UPTIME_PATTERN.exec(uptime.trim());
  if (match === null) {
    return null;
  }
  const [, days = '0', hours = '0', minutes = '0', seconds = '0'] = match;
  return (
    Number(days) * SECONDS_PER_DAY +
    Number(hours) * SECONDS_PER_HOUR +
    Number(minutes) * SECONDS_PER_MINUTE +
    Number(seconds)
  );
}

/**
 * Tells whether a value is a plain JSON object.
 *
 * @param value - Any value.
 * @returns True for an object that is not an array or null.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  const isArray = Array.isArray(value);
  return typeof value === 'object' && value !== null && isArray === false;
}

/**
 * Lifts one Glances 4 plugin into its Glances 5 form.
 *
 * @param name - The plugin's name.
 * @param value - The plugin as Glances 4 sent it.
 * @returns The plugin as Glances 5 would send it.
 */
function liftPlugin(name: string, value: unknown): unknown {
  if (name === 'version' && typeof value === 'string') {
    return { version: value };
  }
  if (name === 'uptime' && typeof value === 'string') {
    return { seconds: uptimeSecondsOf(value) };
  }
  if (Array.isArray(value) === false) {
    return value;
  }
  const renames = RENAMED_RATES.filter((rate) => rate.plugin === name);
  const data = value.map((item: unknown) => {
    if (isRecord(item) === false || renames.length === 0) {
      return item;
    }
    const lifted = { ...item };
    for (const { to, from } of renames) {
      lifted[to] = item[from];
    }
    return lifted;
  });
  return { data };
}

/**
 * Lifts a Glances 4 `/api/4/all` body into the Glances 5 shape: a list plugin's items move
 * under `data`, the network and disk rates take their Glances 5 names, the version and the
 * uptime become objects, the uptime in seconds.
 *
 * @param payload - The parsed JSON body, untrusted.
 * @returns The body in the Glances 5 shape, or the payload unchanged when it is not an object.
 */
export function liftV4Payload(payload: unknown): unknown {
  if (isRecord(payload) === false) {
    return payload;
  }
  return Object.fromEntries(Object.entries(payload).map(([name, value]) => [name, liftPlugin(name, value)]));
}
