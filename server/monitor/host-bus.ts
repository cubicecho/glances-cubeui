import type { HostState } from './host-state.ts';

/** Carries each host's new state to whoever is watching. */
export interface HostBus {
  /** Tells every watcher a host changed. */
  publish: (state: HostState) => void;
  /**
   * Follows changes until the signal aborts or the bus closes. A null name follows every host.
   * `initial` states, filtered the same way, come first.
   */
  watch: (
    hostName: string | null,
    signal?: AbortSignal,
    initial?: readonly HostState[],
  ) => AsyncGenerator<HostState, void, void>;
  /** Ends every watch, and any started later, so open streams finish cleanly at shutdown. */
  close: () => void;
}

/**
 * Builds an in-process bus of host changes.
 *
 * @returns The bus.
 */
export function createHostBus(): HostBus {
  const listeners = new Set<(state: HostState) => void>();
  const wakers = new Set<() => void>();
  let isClosed = false;

  const publish: HostBus['publish'] = (state) => {
    for (const listener of listeners) {
      listener(state);
    }
  };

  const close: HostBus['close'] = () => {
    isClosed = true;
    for (const wake of wakers) {
      wake();
    }
  };

  /**
   * Follows changes. The listener attaches on the first `next()`, before the initial states are
   * yielded, so nothing published in between is lost.
   *
   * @param hostName - The host to follow, or null for all.
   * @param [signal] - Ends the watch.
   * @param [initial] - States to send before any change.
   */
  async function* watch(
    hostName: string | null,
    signal?: AbortSignal,
    initial: readonly HostState[] = [],
  ): AsyncGenerator<HostState, void, void> {
    const isWatched = (state: HostState): boolean => hostName === null || state.name === hostName;
    const queue: HostState[] = initial.filter(isWatched);
    let wake: () => void = () => {};
    const listener = (state: HostState): void => {
      if (isWatched(state)) {
        queue.push(state);
        wake();
      }
    };
    const wakeNow = (): void => wake();
    listeners.add(listener);
    wakers.add(wakeNow);
    signal?.addEventListener('abort', wakeNow);
    try {
      while (signal?.aborted !== true && isClosed === false) {
        const next = queue.shift();
        if (next === undefined) {
          await new Promise<void>((resolve) => {
            wake = resolve;
          });
        } else {
          yield next;
        }
      }
    } finally {
      listeners.delete(listener);
      wakers.delete(wakeNow);
      signal?.removeEventListener('abort', wakeNow);
    }
  }

  return { publish, watch, close };
}
