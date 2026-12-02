# Excluded metrics

## Design concept

A Context names metrics the process does not measure, by their series names, under
`telemetry.metrics.exclude`. An excluded metric is neither recorded nor exported: what would have
recorded into it returns at once, and it yields no series.

```yaml
# context.toa.yaml

telemetry:
  metrics:
    exclude:
      - toa.call.inflight
      - toa.storage.query.duration
    exporters:
      otlp:
        endpoint: http://prometheus:9090/api/v1/otlp
```

A backend that charges per series is then not charged for what a deployment does not read, and
the series are not dropped on the way to it, at a collector each deployment has to configure.

### Guarantees

1. An excluded metric has no series in a collection, and so none in an export.
2. A recording into an excluded metric changes nothing and costs one comparison: no label is
   read, no point is kept.
3. A name excludes any metric of that name: one the runtime records, a process metric, or one a
   component declares.
4. A name that matches no metric is accepted and changes nothing, so one list fits every process
   of a Context, whichever extensions each of them loads.
5. `exclude@<environment>` replaces the list for that environment, as for any Context key.
   _(today)_

**What is not promised**

6. No pattern: a name is matched whole.
7. Nothing below a metric: a label or a bucket of a metric that is not excluded is exported.

### What a component author does differently

Nothing. A metric the component declares stays in `context.metrics`, and recording into it while
it is excluded is not an error.

## The changes, by area

1. **openspan.** `MetricsOptions.exclude` is a list of names. `metrics()` hands it to the
   registry, which turns off the instruments of those names, the ones declared before as well as
   after; `metrics()` with nothing, or without `exclude`, turns every one back on.
2. **Deployment** (`definitions`). `telemetry.metrics.exclude` must be a list of strings, and is
   passed in `TOA_TELEMETRY_METRICS` beside `interval` and `exporters`.
3. **Documentation.** `documentation/metrics.md` and the telemetry readme; `8.metrics.md` in the
   published documentation.

## Decisions

- **Excluded at the instrument, not at the export.** An instrument is declared where the module
  that records into it is loaded, which is before the configuration is read, so it cannot be
  replaced by a no-op one. It is turned off in place instead, which is the same cost.
- **A list of names, not an allow list.** A deployment turns off what it does not read; a metric a
  new release adds is measured until someone says otherwise, as it is today.
- **No pattern.** The names are a short, documented list, and the case asked for is a handful of
  them. A prefix pattern can be added without changing the meaning of a name.

## Compatibility

A Context without the key measures what it does today.
