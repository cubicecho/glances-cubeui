import { SAMPLER_DEFAULTS, type SamplerSettings } from '../core/defaults.ts';
import { HttpStatus, MS_PER_SECOND } from '../core/wire.ts';
import type { GlancesHost } from './hosts.ts';
import { parseReading, type Reading } from './reading.ts';
import { liftV4Payload } from './v4.ts';

/** The Glances REST API major versions this client speaks. */
export const GlancesApiVersion = { V4: 4, V5: 5 } as const;
export type GlancesApiVersion = (typeof GlancesApiVersion)[keyof typeof GlancesApiVersion];

/** Every plugin in one request, by API version. */
const ALL_PLUGINS_PATH: Record<GlancesApiVersion, string> = {
  [GlancesApiVersion.V5]: '/api/5/all',
  [GlancesApiVersion.V4]: '/api/4/all',
};

/** The order to try the versions in when a host's is not known yet: the current one first. */
const DETECTION_ORDER: readonly GlancesApiVersion[] = [GlancesApiVersion.V5, GlancesApiVersion.V4];

/** What the client needs from outside. */
export interface GlancesClientDeps {
  /** The fetch to call Glances with. */
  fetch: typeof fetch;
  /** The clock a reading is stamped from. */
  now: () => Date;
}

/** Reads Glances servers. */
export interface GlancesClient {
  /** Fetches one host's current reading. Throws when it can't be reached or answers something else. */
  read: (host: GlancesHost) => Promise<Reading>;
}

/**
 * Lists the versions to try for a host, the one it answered last time first.
 *
 * @param known - The version the host last answered with, if any.
 * @returns The versions, in the order to try them.
 */
function versionsToTry(known: GlancesApiVersion | undefined): GlancesApiVersion[] {
  if (known === undefined) {
    return [...DETECTION_ORDER];
  }
  return [known, ...DETECTION_ORDER.filter((version) => version !== known)];
}

/**
 * Builds the client that reads Glances servers. It speaks Glances 5 and Glances 4: a host's
 * version is found by asking for `/api/5/all` and falling back to `/api/4/all` on a 404, then
 * remembered, and found again the same way if the host stops answering on it.
 *
 * @param deps - The fetch and the clock.
 * @param [overrides] - Sampler settings to replace.
 * @returns The client.
 */
export function createGlancesClient(deps: GlancesClientDeps, overrides: Partial<SamplerSettings> = {}): GlancesClient {
  const { requestTimeoutSeconds, topProcessCount } = { ...SAMPLER_DEFAULTS, ...overrides };
  /** The API version each host answered on last, by base URL. */
  const knownVersions = new Map<string, GlancesApiVersion>();

  const read: GlancesClient['read'] = async (host) => {
    const headers = host.authorization === null ? undefined : { authorization: host.authorization };
    const signal = AbortSignal.timeout(requestTimeoutSeconds * MS_PER_SECOND);
    const versions = versionsToTry(knownVersions.get(host.baseUrl));
    const lastVersion = versions.at(-1);
    for (const version of versions) {
      const url = `${host.baseUrl}${ALL_PLUGINS_PATH[version]}`;
      const response = await deps.fetch(url, { headers, signal });
      const tryNext = response.status === HttpStatus.NotFound && version !== lastVersion;
      if (tryNext) {
        continue;
      }
      const requestFailed = response.ok === false;
      if (requestFailed) {
        throw new Error(
          `Glances at ${url} answered HTTP ${response.status}. Check the URL, that it runs in web server mode (glances -w), and its password.`,
        );
      }
      knownVersions.set(host.baseUrl, version);
      const body: unknown = await response.json();
      return parseReading(version === GlancesApiVersion.V4 ? liftV4Payload(body) : body, deps.now(), topProcessCount);
    }
    throw new Error(`Glances at ${host.baseUrl} offered no API version this app reads.`);
  };

  return { read };
}
