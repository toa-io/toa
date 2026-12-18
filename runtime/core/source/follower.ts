import { setTimeout as sleep } from 'node:timers/promises'
import { console } from 'openspan'
import { Connector } from './connector.ts'
import type { Atom } from './types/atomicity.ts'
import type { Storage } from './types/storages.ts'

/**
 * Keeps the log of changes a component's streams are read from, in one replica of the component
 * at a time: the one holding the atom's lock. Another takes over once that lock's lease lapses.
 *
 * Where there is nothing to arbitrate through, every replica keeps it: a storage that follows
 * writes the same log whoever writes it, so more of them only cost more.
 *
 * The storage does the following; this only decides who does it, and starts it again where it
 * failed.
 */
export class Follower extends Connector {
  readonly #storage: Storage
  readonly #atom: Atom

  #closing = new AbortController()
  #running: Promise<void> | undefined

  public constructor(storage: Storage, atom: Atom) {
    super()

    this.#storage = storage
    this.#atom = atom

    this.depends(storage)
    this.depends(atom)
  }

  protected override async open(): Promise<void> {
    // what the deployment can do is known once the storage is open
    if (this.#storage.follows !== true || this.#storage.follow === undefined) return

    if (this.#closing.signal.aborted) this.#closing = new AbortController()

    this.#running = this.#run(this.#closing.signal)
  }

  protected override async close(): Promise<void> {
    this.#closing.abort()

    await this.#running

    this.#running = undefined
  }

  async #run(closing: AbortSignal): Promise<void> {
    while (!closing.aborted)
      try {
        if (this.#atom.arbitrated)
          // the wait for the lock ends with the follower: the atom closes only after it
          await this.#atom.lock(
            KEY,
            async (lost) => {
              await this.#follow(AbortSignal.any([closing, lost]))
            },
            closing
          )
        else await this.#follow(closing)
      } catch (error) {
        if (closing.aborted) return

        console.warn('The log of changes is not kept, and is taken up again', { error })

        await sleep(RETRY, undefined, { signal: closing }).catch(() => undefined)
      }
  }

  async #follow(signal: AbortSignal): Promise<void> {
    await this.#storage.follow!(signal)
  }
}

/** what the lock of a component's log is held under, within the component's atom */
const KEY = 'changes'

/** how long a follower that failed waits before it follows again, in milliseconds */
const RETRY = 1000
