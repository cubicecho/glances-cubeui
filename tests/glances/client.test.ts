import { HttpStatus } from '../../server/core/wire.ts';
import { createGlancesClient } from '../../server/glances/client.ts';
import {
  fixtureReading,
  fixtureReadingV5,
  GLANCES4_PAYLOAD,
  GLANCES5_PAYLOAD,
  hostNamed,
  SAMPLED_AT,
  TOP_PROCESS_COUNT,
} from '../helpers.ts';

/** One call the fake fetch received. */
interface FetchCall {
  url: string;
  authorization: string | null;
}

/**
 * Builds a fetch that records its calls and answers with one response.
 *
 * @param respond - Builds the response.
 * @returns The fetch and the calls it saw.
 */
function recordingFetch(respond: (url: string) => Response): { fetch: typeof fetch; calls: FetchCall[] } {
  const calls: FetchCall[] = [];
  const fake: typeof fetch = async (input, init) => {
    calls.push({ url: String(input), authorization: new Headers(init?.headers).get('authorization') });
    return respond(String(input));
  };
  return { fetch: fake, calls };
}

const settings = { topProcessCount: TOP_PROCESS_COUNT };

/**
 * Answers as a Glances 4 server: only `/api/4/all` exists.
 *
 * @param url - The requested URL.
 * @returns The response.
 */
function glances4Host(url: string): Response {
  return url.endsWith('/api/4/all')
    ? Response.json(GLANCES4_PAYLOAD)
    : new Response(null, { status: HttpStatus.NotFound });
}

/**
 * Answers as a Glances 5 server: only `/api/5/all` exists.
 *
 * @param url - The requested URL.
 * @returns The response.
 */
function glances5Host(url: string): Response {
  return url.endsWith('/api/5/all')
    ? Response.json(GLANCES5_PAYLOAD)
    : new Response(null, { status: HttpStatus.NotFound });
}
const now = () => SAMPLED_AT;

describe('createGlancesClient', () => {
  it('reads /api/5/all into a reading stamped by the clock', async () => {
    const { fetch, calls } = recordingFetch(() => Response.json(GLANCES5_PAYLOAD));
    const reading = await createGlancesClient({ fetch, now }, settings).read(hostNamed('nas'));
    expect(calls).toEqual([{ url: 'http://nas:61208/api/5/all', authorization: null }]);
    expect(reading).toEqual(fixtureReadingV5());
  });

  it('falls back to /api/4/all on a Glances 4 host, then asks it first', async () => {
    const { fetch, calls } = recordingFetch(glances4Host);
    const client = createGlancesClient({ fetch, now }, settings);
    expect(await client.read(hostNamed('nas'))).toEqual(fixtureReading());
    await client.read(hostNamed('nas'));
    expect(calls.map((call) => call.url)).toEqual([
      'http://nas:61208/api/5/all',
      'http://nas:61208/api/4/all',
      'http://nas:61208/api/4/all',
    ]);
  });

  it('finds the version again when a host is upgraded', async () => {
    let upgraded = false;
    const { fetch, calls } = recordingFetch((url) => (upgraded ? glances5Host(url) : glances4Host(url)));
    const client = createGlancesClient({ fetch, now }, settings);
    await client.read(hostNamed('nas'));
    upgraded = true;
    expect(await client.read(hostNamed('nas'))).toEqual(fixtureReadingV5());
    expect(calls.map((call) => call.url).slice(2)).toEqual([
      'http://nas:61208/api/4/all',
      'http://nas:61208/api/5/all',
    ]);
  });

  it('does not fall back when Glances refuses the credentials', async () => {
    const { fetch, calls } = recordingFetch(() => new Response('no', { status: HttpStatus.Unauthorized }));
    const client = createGlancesClient({ fetch, now }, settings);
    await expect(client.read(hostNamed('nas'))).rejects.toThrow(`HTTP ${HttpStatus.Unauthorized}`);
    expect(calls).toHaveLength(1);
  });

  it("sends the host's credentials", async () => {
    const { fetch, calls } = recordingFetch(() => Response.json(GLANCES5_PAYLOAD));
    const host = { ...hostNamed('nas'), authorization: 'Basic abc' };
    await createGlancesClient({ fetch, now }, settings).read(host);
    expect(calls[0]?.authorization).toBe(host.authorization);
  });

  it('fails with the status when Glances refuses', async () => {
    const { fetch } = recordingFetch(() => new Response('nope', { status: HttpStatus.NotFound }));
    const client = createGlancesClient({ fetch, now }, settings);
    await expect(client.read(hostNamed('nas'))).rejects.toThrow(`HTTP ${HttpStatus.NotFound}`);
  });
});
