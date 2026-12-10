# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-alpha.354](https://github.com/toa-io/toa/compare/v1.0.0-alpha.353...v1.0.0-alpha.354) (2026-12-10)

### Bug Fixes

* **runtime:** migrate Toa and its images to Node.js 26 ([1fc1c85](https://github.com/toa-io/toa/commit/1fc1c85657219254ec4c209fef4267c306737f5a))


# [1.0.0-alpha.350](https://github.com/toa-io/toa/compare/v1.0.0-alpha.349...v1.0.0-alpha.350) (2026-12-07)

### Features

* **telemetry:** exclude metrics by name in telemetry.metrics.exclude ([4b885bf](https://github.com/toa-io/toa/commit/4b885bf58a76bdd0d2b698daad18582f3fd01679))


# [1.0.0-alpha.330](https://github.com/toa-io/toa/compare/v1.0.0-alpha.329...v1.0.0-alpha.330) (2026-10-15)

### Bug Fixes

* **openspan:** flush exporters at exit through one listener ([7d021e1](https://github.com/toa-io/toa/commit/7d021e1ad9d2ac013aee1947b71c5ea26d2e0275))


# [1.0.0-alpha.327](https://github.com/toa-io/toa/compare/v1.0.0-alpha.326...v1.0.0-alpha.327) (2026-10-10)

**Note:** Version bump only for package openspan





# [1.0.0-alpha.323](https://github.com/toa-io/toa/compare/v1.0.0-alpha.322...v1.0.0-alpha.323) (2026-10-01)

### Bug Fixes

* **openspan:** serialize an Error among the attributes of a log entry ([f205c33](https://github.com/toa-io/toa/commit/f205c33a797cd16e3915e4f54f81e39722d1e562))

### Features

* **openspan:** tell the console exporter, whichever copy of the package made it ([a505fc3](https://github.com/toa-io/toa/commit/a505fc31ba6da58034082864c206d9d09d7404d1))


# [1.0.0-alpha.305](https://github.com/toa-io/toa/compare/v1.0.0-alpha.304...v1.0.0-alpha.305) (2026-09-13)

### Bug Fixes

* **openspan:** resend a batch that raced the endpoint closing its connection ([51fabab](https://github.com/toa-io/toa/commit/51fabab3ff654ecdfafe8cf32c5cbc5fa8d78949))

### Features

* **telemetry:** export log records to an OTLP endpoint ([aa7741d](https://github.com/toa-io/toa/commit/aa7741d3d1f813ac5c65b5b91d0bcf094cbe0973))


# [1.0.0-alpha.304](https://github.com/toa-io/toa/compare/v1.0.0-alpha.303...v1.0.0-alpha.304) (2026-09-13)

### Performance Improvements

* **exposition:** skip a directive's span where the trace is not sampled ([2ca585e](https://github.com/toa-io/toa/commit/2ca585ef0d3f58560712321102ab98382d054af0))
* **openspan:** build a metric's labels only for a new point ([edd0683](https://github.com/toa-io/toa/commit/edd06834400981a257f84c5a1352b7fd32990a2d))


# [1.0.0-alpha.303](https://github.com/toa-io/toa/compare/v1.0.0-alpha.302...v1.0.0-alpha.303) (2026-09-12)

### Features

* **core:** measure operations and calls ([0d98e48](https://github.com/toa-io/toa/commit/0d98e480f38058ac0466de8b150951abe0254f2a))
* **metrics:** count what no span reaches ([efabf89](https://github.com/toa-io/toa/commit/efabf89e78f98a604bb939f476a937fc9ee106b3))
* **observability:** post metrics to the local Prometheus ([e0c702e](https://github.com/toa-io/toa/commit/e0c702e989f062fb79146fcdab634d1c59f9ed75))
* **openspan:** add a metrics registry and its console exporter ([18cb39c](https://github.com/toa-io/toa/commit/18cb39ca7f5816d610b1e10d919c96d94d4a9d04))
* **openspan:** export metrics over OTLP/HTTP ([1fe23b8](https://github.com/toa-io/toa/commit/1fe23b8271121ad81e0d750dc97d4548ce5a871c))
* **telemetry:** configure metrics from the context annotation ([7eaaa94](https://github.com/toa-io/toa/commit/7eaaa9415e77a4a02802994d16d44754c4f41694))


# [1.0.0-alpha.301](https://github.com/toa-io/toa/compare/v1.0.0-alpha.300...v1.0.0-alpha.301) (2026-09-11)

**Note:** Version bump only for package openspan





# [1.0.0-alpha.293](https://github.com/toa-io/toa/compare/v1.0.0-alpha.292...v1.0.0-alpha.293) (2026-09-07)

**Note:** Version bump only for package openspan
