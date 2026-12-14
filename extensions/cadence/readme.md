# Toa Cadence

Calls a component makes to itself, and calls it puts off.

A **pulse** calls an operation of its own component on a cadence its manifest states. A
**schedule** calls one at the moments of a calendar. A **delay** hands one call over to be made
later, and an operation may [hand a schedule over](#handed-over) the same way.

A delay, a schedule, and a pulse that is the component's rather than each replica's, rest on
[`atomicity`](/connectors/atomicity), which is what keeps two replicas from making one call and
where that promise is written down. Where it is not configured, none of them is made at all. A pulse
declared [`scope: replica`](#in-one-replica-or-in-every-one) asks nothing of it and is made
either way.

## Pulse

```yaml
# manifest.toa.yaml
cadence:
  sweep: # an operation of this component
    cycle: 86400 # seconds one whole cycle takes
    intervals: 24 # what it is split into, so one call an hour
```

The gap between calls is `cycle / intervals`, derived rather than declared, so the two cannot
disagree. `intervals` defaults to `1`, one call per cycle, which is also what the shorthand
declares:

```yaml
# manifest.toa.yaml
cadence:
  sweep: 3600 # once an hour
```

The operation is called with the cycle and the interval as its input:

```javascript
async function sweep({ n, i }, context) {}
```

`n` is `intervals` and `i` is which of them this call is for, from `0` to `n - 1`. They are there
so that one sweep can be spread across its cycle rather than run whole every time: an operation
that takes `i` as its share of the work does a twenty-fourth of it every hour instead of all of
it at midnight.

A pulse may name any operation a receiver may — `transition`, `assignment`, `effect` or
`unmanaged`. An operation that produces no side effects has nothing to be called periodically
for.

A cycle is measured from the Unix epoch rather than from a calendar, so `86400` means UTC
midnight and `3600` the top of the hour. A cycle that is not a divisor of a day lands on a
boundary that is not any particular time of day. A time of day in a time zone, a day of the week
or of the month is what a [schedule](#schedule) states.

### In one replica, or in every one

```yaml
# manifest.toa.yaml
cadence:
  trim:
    cycle: 60
    scope: replica # every replica, for what lives in a process
```

`scope` says whose work this is. It defaults to `group`: the work is the component's, the replicas
agree on which of them makes each call, and one of them does. That is what work over shared state
wants — a collection to sweep, a reconciliation, a report — and the whole of it is done once
however many replicas are running.

`scope: replica` makes the call in every replica. A cache, a buffer, a pool, a file a process
wrote in its own container: each replica holds its own and has to look after its own, and nothing
else can do it for it. Such a pulse asks nothing of `atomicity`, so it is made where a `group`
pulse would make no call at all.

`intervals` means the same under both: the cycle is split over _time_. Under `replica` every
replica walks the whole of the split, so `intervals: 24` with a daily cycle is each replica doing
a twenty-fourth of its own work every hour.

An operation called this way runs in the replica that called it.

### What to expect

**An interval may not be called.** A rollout, a crash, or an operation that raised or ran past
its own interval each cost that interval, and nothing makes it up afterwards.

**So select by state, not by position.** With `intervals` above `1` the shares are a partition —
`i = 5` missed is not covered by `i = 6`, and waits a whole cycle. Write the operation to take
what in its share is still due, rather than everything in its share, and a missed interval costs
a delay instead of a day. An operation written the other way loses a day's work to a
thirty-second rollout.

Where a call has to happen even if nothing was running when it came due, it has to be stored: a
[schedule](#schedule) is, and so is a [`delay`](#delay).

**An interval is called once.** Two calls for one interval need the clocks of two machines to
disagree and the work to change hands in the same moment, which is a window the width of that
disagreement. Under `scope: replica` it is called once _per replica_, and while a rollout has the
old replicas and the new ones up together, that is more calls than either count.

**Nothing spaces out what `scope: replica` makes.** Every replica calls at the same boundary, by
the same clock, and nothing arranges them — so an operation that reaches past its own process, to
a database or an API, reaches it as many times at once as there are replicas. Work that is
anything but the process's own belongs in a `group` pulse.

**A call is never made while the one before it is still running.** If the work does not fit the
gap the interval is skipped and says so; where that is logged, the cycle is too short or has too
few intervals.

**An operation that raises loses its interval, and nothing is retried.** Skipping is a choice
rather than a conclusion, and there is no setting for it — retrying would be as defensible, and
either answer put to everyone who wanted an operation called every hour is a worse cost than
picking one.

`intervals` is not a replica count. With `intervals: 24` and three replicas each makes eight of
the day's calls: the cycle is spread over _time_, not over the fleet. Replicas beyond `intervals`
make none. How much of the fleet calls is what [`scope`](#in-one-replica-or-in-every-one) says,
and it is the only thing that says it.

## Schedule

```yaml
# manifest.toa.yaml
cadence:
  report: 0 12 * * 1-5 # noon UTC on weekdays
  digest:
    schedule: 0 9 * * 1 # nine on Monday morning
    zone: Europe/Berlin # in Berlin
    overdue: 3600 # seconds it may be late and still be made
```

A string is a schedule, where a number is a [pulse](#pulse). It is a cron expression of five
fields — minute, hour, day of the month, month, day of the week — or of six, where the first is
seconds.

An expression that begins with `*` is quoted, because YAML reads a leading `*` as its own:

```yaml
# manifest.toa.yaml
cadence:
  poll: '*/5 * * * *' # every five minutes
```

|            |                                                                                  |
| ---------- | -------------------------------------------------------------------------------- |
| `schedule` | the cron expression                                                              |
| `zone`     | the [time zone](https://www.iana.org/time-zones) it is read in, `UTC` by default |
| `overdue`  | seconds a call may be late and still be made; until the next one by default      |
| `region`   | the region that makes it; see [Regions](#in-one-region-or-in-every-one)          |

The operation is called with the moment the call was scheduled for:

```javascript
async function report({ at }, context) {}
```

`at` is milliseconds since the epoch, and it is the moment of the schedule rather than of the
call: a report made twenty minutes late is still the report for noon. Compute the period from it
and not from the clock.

A schedule may name any operation a pulse may.

### What to expect

Each occurrence is a [delayed call](#delay), handed over ahead of its moment, and what a delayed
call [may and may not do](#what-to-expect-2) holds for it.

**A time is called once on the day its clock changes.** In a `zone` that has summer time, a time
the clock skips is called as soon as the skipped hour ends — `30 2 * * *` in Berlin at 03:00 — and
one the clock shows twice is called at the first of the two. Where the skipped hour ends at
midnight, that day has no call. An expression whose hour, minute or second holds a `*` or a step
is an interval instead: `*/30 * * * *` is called every half an hour through the change, so twice
for each time that is repeated. `at` tells the two apart.

**A call is made late rather than lost.** An occurrence is stored as soon as the one before it
comes due, so a component that is down at noon is called when it is back, with the `at` of noon.

**It is not made once the next one is due.** At most one occurrence is ever owed: a component
that was away from Friday to Monday is called for Monday and not for Friday, and an outage of a
month does not come back as thirty calls. `overdue` states a tighter bound, in seconds, and is
subject to [`discreteness`](#discreteness) as a delay's is.

**An occurrence is lost where the component did not run at all** between the one before it and
its own moment. Nothing was there to store it.

**A call may be made more than once**, so where a second one would cost something the operation
refuses it by `at`.

**Nothing keeps a call from being made while the one before it is running.** A pulse skips an
interval its work did not fit in; a schedule does not.

**A schedule changed or removed may be called once more**, at the moment it had already been
stored for.

**Seconds are served as coarsely as delays are.** An occurrence closer than `discreteness` to the
one before it is made at the next pass rather than at its moment.

## Several entries

An operation takes a list where it has more than one entry, of either kind:

```yaml
# manifest.toa.yaml
cadence:
  sweep:
    - cycle: 3600 # what is due, every hour
    - schedule: 0 3 1 * * # and everything, on the first of the month
```

The entries are independent of one another, and nothing keeps their calls apart. An operation
given both kinds is called with `{ n, i }` by one and `{ at }` by the other. Two schedules of one
operation that fall on the same moment are one call.

## In one region, or in every one

An application deployed as [several regions](/extensions/convergence) has every region make every
pulse and every schedule, each for itself. An entry of either kind that is work for the whole
application names the region that makes it, by rank:

```yaml
# manifest.toa.yaml
cadence:
  sweep:
    cycle: 3600
    region: 0 # a pulse only region 0 makes
  invoice:
    schedule: 0 6 1 * *
    region: 0 # a schedule made once, however many regions there are
  digest:
    - schedule: 0 9 * * 1
      zone: Europe/Berlin
      region: 0
    - schedule: 0 9 * * 1
      zone: America/New_York
      region: 1
```

**An entry that names a rank no region has is never made**, and nothing says so: a deployment
reads only its own declaration. An application that is one place is rank `0`.

A region that is gone has its entries made by the one that
[takes its delayed calls over](#regions), by the same setting.

`region` is not stated beside `scope: replica`: what lives in a process is that process's own in
every region.

## Delay

```javascript
const id = await context.delay(
  'mail.sender.remind',
  { input: { user } },
  { interval: 7 * 24 * 3600 * 1000, overdue: null }
)

await context.delay.cancel(id)
```

|             |                                                                             |
| ----------- | --------------------------------------------------------------------------- |
| `interval`  | milliseconds from now                                                       |
| `overdue`   | milliseconds the call may be late and still be made, or `null` for no bound |
| `unchained` | whether the call begins a chain of its own; see below                       |

The endpoint is `namespace.component.operation`, or `component.operation` for a component that
declares no namespace.

The call is made once the delay has passed, and waits for the target where it is not there to
take it. The id it answers cancels it, and `cancel` raises where the id was never issued.

### Arming is a write

Handing a call over stores a row, so `context.delay` raises where it is called from a chain that
[may only read](/documentation/readonly.md) — whatever the delayed call itself would have been. Over
HTTP that chain begins with a `GET` or a `HEAD`, so an operation reached by one arms nothing: the
row is not stored and no id is answered, and the exception is thrown where the call was made.

### A delay is a hop

The call is made by the chain that asked for it, so an operation that delays a call to itself is
going round in a circle and is refused on its third round — see
[call cycles](/documentation/cycles.md). A delay makes it a slow circle rather than not one.

Nothing here repeats a call: a delayed call is made **once**, and `unchained` does not change
that. What repeats is an operation that re-arms itself, and `unchained: true` is how that
operation says the call it is arming begins a chain of its own rather than continuing the one it
is running in:

```javascript
// billing.dunning.chase — arms the next chase as it finishes this one
export async function effect(input, context) {
  await chase(input.invoice)

  await context.delay(
    'billing.dunning.chase',
    { input },
    { interval: DAY, overdue: null, unchained: true }
  )
}
```

Without it the second chase is hop two of one chain and the third is refused. With it each chase
is its own chain, and they go on for as long as the operation keeps arming them.

An operation declared [`unchained`](/documentation/cycles.md#an-operation-meant-to-be-re-entered)
begins a chain of its own on every call, delayed or not, and needs no option here.

A [pulse](#pulse) is the other way to write recurring work, and where it fits it is the simpler
one: one timer for the component rather than a row per item, and no chain to break, because it
is called from the clock. Reach for a delay instead when each item has its own moment — this
invoice a day from now, that one in a week — and for a [schedule handed over](#handed-over) when
each item has its own calendar.

Nothing is declared for it beyond naming the extension. A component that only delays calls says
so with an empty declaration:

```yaml
# manifest.toa.yaml
cadence: ~
```

### How late is too late

`overdue` bounds lateness, and lateness is mostly what a failure causes rather than what the
ordinary path has: a call is made at the moment it is due. How much is left of that in practice
depends on how coarsely the calls are looked over — see [Discreteness](#discreteness).

|          |                                                         |
| -------- | ------------------------------------------------------- |
| `null`   | no bound: made whenever it can be, however late that is |
| `0`      | on time or never                                        |
| a number | made if no more than that many milliseconds late        |

**There is no default, and it is stated on every call.** Only the caller knows whether a late
call is still the right call — an unpaid order expires on time or not at all, a report is wanted
whenever it can be had — and nothing else in the system can tell those apart. A default would
answer for it, and either answer is wrong for somebody: the wrong `null` makes a stale call, and
the wrong number drops a call and says nothing.

### Discreteness

Calls waiting to be made are looked over on a period — `discreteness`, a minute by default — and
everything here is measured against it.

**A delay shorter than `discreteness` is served late.** It is made at the next pass rather than
at the moment it was due, so a five second delay under a one minute `discreteness` lands up to a
minute after it was asked for. A delay longer than `discreteness` is made on time, because the
pass before it has already set it going.

**An `overdue` shorter than `discreteness` can be missed where nothing is wrong**, and combined
with a delay shorter than it will almost always be: the pass that would have made the call finds
it already past its bound and leaves it. State an `overdue` several times `discreteness`, or
`null`.

**A cancellation is reliable while the call is further out than `discreteness`**, and is a race
closer than that, where the call may already be on its way. What bounds it is the period between
passes: a cancelled call stops being owed, the next pass stops reading it, and a call taken in
hand is given up again when that happens.

**A call is due by the clock of whichever replica took the `delay`**, and made by the clock of
whichever one dispatches it. The overlap covers the disagreement between two machines kept in
ordinary time; nothing here measures it.

So `discreteness` and `overdue` are chosen together against what the application needs. A call
that must be made within seconds of its time, or cancellable within seconds of it, needs a
`discreteness` of seconds — at the cost of looking the calls over that much more often.

**A pass takes a bounded number of calls**, 200 to a replica, oldest first. Where more than that
come due to one replica in one period, the rest are taken on a later pass and are late by however
long that took; where it is logged, the rate is past what one period can carry. Replicas divide
the lanes between them, so the ceiling is per replica rather than for the application.

### What to expect

**A call may be made more than once**, so where a second one would cost something, the target
has to be the one that refuses it.

**A call may not be made at all**, in four ways:

- **the caller crashed** between committing its own change and handing the call over. This is
  not transactional with your state, and nothing can tell — where the semantics allow it, hand
  the call over first;
- **it expired**, having been given an `overdue` and nothing having been able to make it in
  time;
- **it was cancelled** — which is reliable while the call is further out than `discreteness`,
  and a race closer than that;
- **it could not be made.** One attempt is given, so a call that could not go out is reported
  and dropped rather than tried again — the same choice a pulse makes, for the same reason.

What is reported here is a call that could not be made at all. An exception the operation itself
raises belongs to the component that raised it and is reported there.

A pulse trades the other way: its receiver selects by state, so a skipped interval heals itself
and a second call is the expensive failure.

### The horizon

A horizon of years costs nothing, and a call put off that long is worth no more than the target
that will be there to take it: the target may be gone by the time it comes due, and its input
may no longer be one it accepts. Either way the attempt is spent.

## Handed over

```javascript
const id = await context.schedule(
  'mail.digest.send',
  { input: { account } },
  { schedule: '0 9 * * 1', zone: 'Europe/Berlin' }
)

await context.schedule.cancel(id)
```

A schedule of an item's own: the target is called at every occurrence until the schedule expires
or is cancelled. The third argument is a cron expression, as a manifest's [schedule](#schedule) states
one, or an object:

|            |                                                                                  |
| ---------- | -------------------------------------------------------------------------------- |
| `schedule` | the cron expression, of five fields or of six where the first is seconds         |
| `zone`     | the [time zone](https://www.iana.org/time-zones) it is read in, `UTC` by default |
| `overdue`  | milliseconds a call may be late and still be made; until the next one by default |
| `expires`  | milliseconds since the epoch after which nothing is called; no end by default    |

The endpoint is named as a [delay](#delay) names it. The id answered is what cancels the
schedule, and `cancel` raises where the id was never issued. Keep it beside the item the schedule
is for: nothing lists schedules, and nothing changes one — a schedule is changed by cancelling it
and handing the new one over.

**The same schedule handed over twice is one.** The same endpoint, request, expression, zone and
`expires` answer the same id and store nothing more, so an operation that runs twice for one call does not
make every occurrence twice.

The target is called with the input that was handed over and the moment of the occurrence beside
it, in milliseconds since the epoch, so its contract states `at` as well:

```javascript
async function send({ account, at }, context) {}
```

An expression or a zone that does not parse, an `expires` already past, a request that names an
`instance`, and an input that is not an object or already states `at` are refused where `context.schedule` is called, and nothing
is stored. Storing a schedule is a write, so it is refused from a chain that
[may only read](/documentation/readonly.md), as a delay is.

### What to expect

What a manifest's [schedule](#what-to-expect-1) does, it does: a call is late rather than lost, an
occurrence is not made once the next one is due, `at` is the moment of the occurrence and not of
the call, and nothing keeps a call from running while the one before it is.

**A call may be made more than once**, and a second call of one occurrence is the same call, so an
operation that declares [`once`](/documentation/inbox.md) changes state once per occurrence.

**A call that was not made ends nothing.** An occurrence that expired, was refused on the way out,
or fell while nothing was running is not made up, and the next one is made.

**A target that will never take the call ends the schedule** — an endpoint it no longer has, or a
request its contract no longer fits. That is logged, and nothing is called again.

**Each call begins a chain of its own**, whatever chain handed the schedule over.

**Occurrences closer together than [`discreteness`](#discreteness) are made at most once a
pass**, and the ones in between are not made. A cancellation is reliable as a delay's is: while
the next occurrence is further out than `discreteness`.

A schedule is made by the region that handed it over, and is [taken over](#regions) with that
region's delayed calls.

## Configuration

```yaml
# context.toa.yaml
cadence:
  discreteness: 60 # seconds between passes over the calls waiting to be made
  regions: [0] # the regions whose calls this deployment makes, by rank
```

`discreteness` is how often the calls waiting to be made are looked over. It defaults to 60,
which is what an application that states nothing gets. It sets how small an `overdue` is worth
stating, and it is the floor under how closely a delayed call can be cancelled — see
[Discreteness](#discreteness) — and lowering it costs a pass that runs more often.

### Regions

An application deployed as [several regions](/extensions/convergence) holds every region's
delayed calls in every one of them, and each makes only its own: a row says which region asked
for the call, and a deployment makes the calls of the region it is. So there is nothing to state
for this to be right, and a single-region application never meets it.

**`regions` is how a region that is gone is taken over.** Redeploy a surviving region naming the
lost one's rank beside its own, and it makes both — the delayed calls of the lost region, and the
pulses and schedules [declared for it](#in-one-region-or-in-every-one):

```yaml
cadence:
  regions: [0, 1] # this region's calls, and those of the region that was 1
```

What it takes over it keeps: settling a call stamps the region that settled it, so the rows move
across for good and the configuration can go back to naming one rank once they have.

**Two regions naming one rank make every one of its calls twice**, and nothing detects it —
the same hazard as two regions given one `priority`, and the same answer: the table is written
once and deployed everywhere.

**A cancellation crosses regions.** `cancel` is a write like any other, so it reaches the region
that owns the call by convergence — bounded by the link, on top of the `discreteness` race that
is there anyway.
