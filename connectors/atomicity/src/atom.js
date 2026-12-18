import { setTimeout as sleep } from 'node:timers/promises'
import { ExecutionError } from '@sesamecare-oss/redlock'
import { console } from 'openspan'
import { Connector, exceptions } from '@toa.io/core'
import { environment } from '@toa.io/generic'
import { holding, waited } from './measurements.js'

/**
 * What one group of replicas decides together, in one place: which of them owns what, what they
 * have spent between them, and which of them holds a name while it works.
 *
 * @implements {import('@toa.io/core/types').atomicity.Atom}
 */
export class Atom extends Connector {
  #connection
  #name
  #interval

  /** what every key of this atom begins with, once it has a Redis to write them to */
  #prefix

  /** @type {{ i: number, n: number } | null} */
  #assignment = null

  /** @type {Set<(assignment: { i: number, n: number } | null) => void>} */
  #listeners = new Set()

  /** @type {AbortController} */
  #abort

  /** what a lock still waited for gives up on: the atom closing */
  #closing = new AbortController()

  /** @type {Promise<void>} */
  #discovering

  /** the loop's own logger, carrying the group every line belongs to */
  #console

  constructor(connection, name, interval) {
    super()

    this.#connection = connection
    this.#name = name
    this.#interval = interval ?? override() ?? INTERVAL
    this.#console = console.fork({ group: name })

    this.depends(connection)
  }

  /**
   * An exclusive claim on slots of `0..total`: while this replica holds one, no other replica
   * of the group does.
   *
   * The arithmetic is n-and-i. Every replica registers in a Redis counter once per interval
   * and receives a `{ i, n }` pair once two consecutive intervals have agreed on it, so a
   * replica that has just joined, stalled or restarted claims nothing until the group has
   * settled.
   *
   * @param total {number}
   * @returns {number[] | null} null while this replica owns nothing
   */
  slots(total) {
    const assignment = this.#assignment

    if (assignment === null) return null

    const { i, n } = assignment
    const owned = []

    for (let slot = i; slot < total; slot += n) owned.push(slot)

    return owned
  }

  /** Whether there is a Redis to arbitrate through. */
  get arbitrated() {
    return this.#connection.redlock !== undefined
  }

  /**
   * Calls `listener` with the assignment this replica holds, and again whenever it changes —
   * one arrived, was lost, or the group resized. Answers with what removes the listener again.
   *
   * A change and not a heartbeat: a group that stays as it is never calls back. It is called
   * once as it is added, with the claim as it stands, so that a listener arriving after the
   * group settled is not left waiting for something that has already happened.
   *
   * This is what `slots` cannot say. Reading answers a consumer that asks often, where a stale
   * answer costs one cycle; a consumer that asks rarely needs to be told, or it samples the
   * one moment a rollout was passing through and stands down for a whole cycle.
   *
   * @param listener {(assignment: { i: number, n: number } | null) => void}
   * @returns {() => void}
   */
  onassigned(listener) {
    this.#listeners.add(listener)

    listener(this.#assignment)

    return () => this.#listeners.delete(listener)
  }

  /**
   * Debt the group has run up under each key, in milliseconds: every call adds its own deltas
   * and reads back where the group stands, so a replica reports only what it has spent and
   * still throttles on what all of them have.
   *
   * @param {string[]} keys
   * @param {number[]} deltas
   * @returns {Promise<number[]>}
   */
  async meter(keys, deltas) {
    const meter = this.#connection.meter

    if (meter === undefined)
      throw new Error('Metering requires atomicity. Set TOA_ATOMICITY_REDIS.')

    return meter.meter(this.#keys(METER, keys), deltas)
  }

  /**
   * Runs `routine` holding `keys`, and while it holds them no other replica of the group does.
   * Waits for as long as it takes to acquire them, until the atom closes or `signal` aborts.
   *
   * @param {string | string[]} keys
   * @param {() => Promise<any>} routine
   * @param {AbortSignal} [signal] what the wait gives up on, besides the atom closing
   * @returns {Promise<any>}
   */
  async lock(keys, routine, signal) {
    if (this.#connection.redlock === undefined)
      throw new Error('Locking requires atomicity. Set TOA_ATOMICITY_REDIS.')

    const resources = this.#keys(LOCK, keys)
    const closing =
      signal === undefined
        ? this.#closing.signal
        : AbortSignal.any([this.#closing.signal, signal])

    const started = performance.now()
    let acquired = false

    const held = async (signal) => {
      // the wait is over once the routine is entered, and what follows it is the work
      acquired = true
      waited(this.#name, (performance.now() - started) / 1000)
      holding(this.#name, 1)

      try {
        return await routine(signal)
      } finally {
        holding(this.#name, -1)
      }
    }

    try {
      /*
       * Each attempt is one, and the waiting between them is this loop's rather than redlock's:
       * redlock's own waits forever on timers of its own, against clients that a closed
       * connection has disconnected, and a process waiting on them never ends.
       */
      for (;;) {
        const redlock = this.#connection.redlock

        if (redlock === undefined || closing.aborted) throw given(this.#name)

        try {
          return await redlock.using(resources, LEASE, ATTEMPTS, held)
        } catch (error) {
          if (acquired || !(error instanceof ExecutionError)) throw error
        }

        await sleep(RETRY + Math.floor((Math.random() * 2 - 1) * JITTER), undefined, {
          signal: closing
        }).catch(() => undefined)
      }
    } finally {
      // a lock never acquired waited for however long it was refused
      if (!acquired) waited(this.#name, (performance.now() - started) / 1000)
    }
  }

  /**
   * A key names whose it is and then what it is for, under the one namespace every atom
   * shares, so that a name used for a lock and for a meter is two keys, and two groups using
   * the same name do not meet either. All of it is under the scope, because contexts share a
   * Redis, and so do the processes of one context given different suffixes.
   *
   * @private
   */
  #keys(kind, keys) {
    if (typeof keys === 'string') keys = [keys]

    return keys.map((key) => `${this.#prefix}${kind}:${key}`)
  }

  async open() {
    if (this.#closing.signal.aborted) this.#closing = new AbortController()

    const redis = this.#connection.redis

    // without a Redis nothing can be owned exclusively, so nothing is claimed at all
    if (redis === undefined) return

    // read as it opens rather than when it is made: an atom is one per group for the life of
    // the process, and a process without a Redis — one run outside a context — has no scope
    // to ask for
    this.#prefix = `${environment.scope()}:${ATOM}:${this.#name}:`

    this.#abort = new AbortController()
    this.#discovering = this.#discover(redis)
  }

  async close() {
    this.#assignment = null

    this.#abort?.abort()
    this.#closing.abort()

    await this.#discovering
  }

  /**
   * Nothing is caught here on purpose. A registration that fails is handled inside n-and-i,
   * which hands out the idle pair rather than raising, and an aborted signal ends the loop the
   * way `break` does — so the only thing that can reach this is a fault in the call itself,
   * and a fault deserves to be seen rather than turned into standing down.
   *
   * @private
   */
  async #discover(redis) {
    const { discover } = await import('n-and-i')

    const loop = discover({
      redis,
      prefix: `${this.#prefix}${SLOTS}:`,
      name: this.#name,
      interval: this.#interval,
      signal: this.#abort.signal,
      console: this.#console
    })

    try {
      // the loop yields when ownership changes, which is exactly when work has to be handed over
      for await (const { i, n } of loop) {
        this.#assignment = i === null ? null : { i, n }

        for (const listener of this.#listeners) listener(this.#assignment)
      }
    } finally {
      /*
       * The loop is what keeps this replica registered, so once it has ended — because it was
       * aborted, or because a listener raised through it — this replica owns nothing. Left as
       * it was, the last assignment would answer `slots` for as long as the process ran, and
       * a claim nothing supports is what the whole of this exists to prevent.
       */
      this.#assignment = null
    }
  }
}

function override() {
  const value = Number(environment.get('TOA_ATOMICITY_INTERVAL'))

  return Number.isNaN(value) || value <= 0 ? undefined : value
}

const INTERVAL = 5000

/** how long a lock is held before it has to be extended, in milliseconds */
const LEASE = 5000

/*
 * What redlock retries itself: an acquisition, before `lock` waits on its own, and an extension,
 * which has until the lease ends to succeed. One retry, at most `RETRY + JITTER` later, fits the
 * time redlock leaves before a lease ends.
 */
const ATTEMPTS = { retryCount: 1 }

/** how long `lock` waits between two attempts to acquire, and by how much more or less, in milliseconds */
const RETRY = 200
const JITTER = 100

function given(group) {
  return new exceptions.DisposedException(
    `'${group}' has closed, and gives up the lock it waited for`
  )
}

/*
 * What a key is for, ahead of whose it is. The three live in one Redis and are written by
 * three different things, so nothing but this keeps a group's lock on a name apart from its
 * meter on the same name.
 */
/** Every key of every atom lives under one namespace, then under its group, then its kind. */
const ATOM = 'atom'
const SLOTS = 'slots'
const METER = 'meter'
const LOCK = 'lock'
