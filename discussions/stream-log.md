# A stream reads its changes from a log

## Design concept

A read of changes costs what the reader receives. Today it costs every write the replica set
committed since the token: a read with a token opens a change stream at the token's position, and
the history MongoDB keeps has no index, so the server scans every write of every collection since
then, loads the images of every change to the collection, and only then drops what the criteria do
not select. A read with nothing to answer waits for the change stream's await time as well. A token
lasts as long as that history does.

From now on the history of a collection is read once, by one replica, which keeps a **log**: for
each **partition** of the collection, the records that changed in it, each once, at the position of
its last change. A read of changes is a read of the log through an index.

An entity declares the properties its streams are read by:

```yaml
# manifest.toa.yaml
entity:
  stream: [owner]
  properties:
    owner: { type: string }
```

Every value of `owner` is a partition. A property that holds an array puts a record in a partition
for each of its values. An entity that declares none has one partition, the whole collection.

What a reader sends and receives does not change: the same parts, the same windows, a token at the
end ([stream-token](./stream-token.md)).

### Guarantees

**Reading the changes**

1. A read answers every write committed before it was made, in the order the writes committed _(today)_.
2. A read costs the entries of its partition that changed since its token, and nothing for a write to
   another partition or another collection.
3. An entry that leaves the collection arrives as `removed`: deleted, taken out of the partition, or no
   longer matching the rest of the criteria _(today)_.
4. A record changed many times since a token arrives once, as it is now.

**Tokens**

5. A token lasts while the log does: it does not expire with the history MongoDB keeps.
6. A token of the format before this change is refused with `410`, as one the storage cannot continue
   from; the reader reads the collection again.
7. A token is refused with `410` where the log was started again — the history it was read from was
   lost, or the collection was dropped.

**Criteria**

8. A read of an entity that declares partitions names one of them by equality in its criteria —
   `owner==alice`, as a route variable makes it. A read that names none is refused with `400`: it
   could only be answered by reading every partition.

**What is not promised**

9. **Availability while the log is not kept.** A read of changes waits for the log to reach the
   moment the read was made. While no replica keeps it — the one that did stopped, and another has
   not taken over — the read is refused after a bound, and asking again with the same token loses
   nothing.

### What a component author does differently

Declares `entity.stream` where its streams are read by a property. Nothing else: a component with
an operation of scope `stream`, whose collection keeps images, keeps a log, made as the storage
opens. A collection without images is read in windows, and its stream ends with no token of
changes _(today)_.

## The changes, by area

| #   | Change                                                         | Area                                                     | Risk   |
| --- | -------------------------------------------------------------- | -------------------------------------------------------- | ------ |
| 1   | `entity.stream` is declared                                    | `runtime/norm` schema, `storages.Entity`                 | low    |
| 2   | A storage is told that the component streams                   | `runtime/boot` (`storage`, as `inbox`), `StorageOptions` | low    |
| 3   | The follower: one replica keeps the log                        | `runtime/core` (`Follower`), `runtime/boot`              | medium |
| 4   | The MongoDB storage keeps the log, reads it, and holds a read  | `connectors/storages.mongodb`                            | high   |
| 5   | `503` for a read the log cannot answer yet: `StateBehind`, 309 | core exceptions, exposition status                       | low    |
| 6   | Documentation                                                  | `documentation/collections.md`, the storage's readme     | low    |

### 3. The follower

Core holds the follower, as it holds the outbox: boot makes it with the component's atom and its
storage. It keeps the log under `atom.lock`, so one replica of the component keeps it at a time, and
another takes over once the lock's lease lapses. Where there is no atomicity, every replica keeps
the log: what they write is the same.

### 4. The MongoDB storage

- **The log** is `{collection}_changes`: `{ _id: { p, r }, p, r, s, removed? }` — the partition, the
  record, the position. Indexed by `{ p, s }`. One entry per partition and record, replaced only by a
  later position.
- **The position** of a change is the `_data` of its resume token. MongoDB encodes it so that tokens
  sort in the order the changes committed, a transaction's changes included.
- **Keeping it**: a change stream of the collection from the checkpoint, with both images. A change
  writes an entry for each partition of the image after it, and marks `removed` each partition of the
  image before it that the image after it no longer has; a deletion marks every partition of the
  image before it. Then the checkpoint moves to the change, never back:
  `{collection}_changes_checkpoint` holds `{ s, token, g }`.
- **A start over**: where the history the checkpoint names is lost, or the collection is dropped or
  renamed, the log starts from where the history is now, under a new generation `g`.
- **The fence**: a read of changes writes to the checkpoint's collection, under a key of its own, and
  the change stream follows that key as well. The write commits after every write committed before
  the read was made, so once the checkpoint has passed it, the log holds them all. The read waits for
  that, and is refused after a bound.
- **Reading the changes**: one aggregation of the log — the partition, past the token, up to the
  checkpoint, by position, `limit` — joined to the records by `$lookup`, one cursor. A record outside
  the rest of the criteria, or gone, is `removed`. The token is the position of the last entry, or the
  checkpoint where the window is short.
- **Reading the collection** in windows is as today. Its position is the fence's.
- **The token** is `{ v: 2, g, s | p, id?, c?, h }`.
- The per-request change stream, and the position it takes, go.

## Decisions

**One mechanism.** A second way to read a collection's changes would answer the same question as
`stream`, slower or faster; the slower one would stay, and be chosen. `stream` changes, and the
read of the history per request goes.

**A log, not a counter per partition.** A counter written in the entity's transaction makes every
write pay for every partition it touches, and two writes to one partition conflict. The history
MongoDB keeps already orders every write; one reader of it, off the write path, numbers nothing.

**The resume token as the position.** It is the order the writes committed in, as MongoDB states it,
the changes of one transaction included. A clock, or a counter the follower keeps, would start over
where the follower does.

**A fence, not the cluster time.** A read has to know the log holds everything committed before it.
The cluster time says when that was, but the log's own writes move the cluster time on, so a log
that was idle would never reach the time a read takes. A write the follower sees in the history it
reads is a point in that history; an idle log reaches it at once, and writes nothing while nobody
reads.

**The log beside the collection.** The `$lookup` joins an entry to its record in the same cursor.
A log in another store costs a second request per window.

**`atom.lock`, not slots.** One replica keeps the log, and a lock says so for as long as the lease
lasts; slots settle over two intervals of the group, and a lock's lease is shorter. A connector does
not reach another, so the follower is core's, and the storage only offers what MongoDB does.

**A partition is named, not found.** The criteria of a read may say anything; the partition is the
one property the log is indexed by, so a read has to name it.

## Context

- [stream-token](./stream-token.md) made a stream end with a token, read from the history per
  request. Its parts, windows and guarantees stay; its "Reading the changes" is replaced.
- [Transactional outbox](/documentation/outbox.md): the follower is wired as the outbox is.

## What happens today

A read with a token opens a change stream at the token's position and reads it until a batch comes
back empty. The scan covers every write of the replica set since the token, and an empty batch is
answered after the change stream's await time, about a second. A token past the history is `410`.

## Stages

1. The declaration, the storage option, the follower and the MongoDB storage, behind the scenarios.
2. The documentation.

## Verification

Features against the replica set:

1. **Other partitions cost nothing.** Writes to another partition since the token: the read answers
   nothing.
2. **A late commit.** A transaction held open across a later write: both arrive, in the order they
   committed.
3. **Leaving.** A value taken out of the partition's array, a deletion, and a record that stops
   matching the rest of the criteria each arrive as `removed`; a change to another partition sends
   nothing.
4. **Fan-out.** A record in two partitions arrives in both.
5. **Takeover.** The follower stops; another replica keeps the log; nothing is lost or repeated out of
   order. Two followers at once write the same log.
6. **Tokens.** A token older than the history continues; a token of the old format is `410`; a log
   started over refuses its old tokens with `410`.
7. **Windows while the log lags.** Every entry arrives at least once, with the higher `VERSION` kept.
8. **The wait.** A read made while the log is behind answers the write it was behind on; with no
   follower, it is refused, and the same token reads it later.
9. **A partition is named.** A read with no partition in its criteria is `400`.

## Compatibility

- **On the wire.** Unchanged.
- **In behaviour.** A token issued before the change is `410` once. A read of changes may wait for
  the log, and is refused with `503` where none is kept.
- **In types.** `storages.Entity` has `stream`; `StorageOptions` has `stream`; a storage may offer
  `follow`.
