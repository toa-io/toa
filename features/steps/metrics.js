import assert from 'node:assert'
import { After, Given, Then } from '@cucumber/cucumber'
import { load as parse } from 'js-yaml'
import { metrics, registry } from 'openspan'
import { environment } from '@toa.io/generic'

/**
 * The extension configures metrics once, when it is constructed, so a scenario configures the
 * process directly — and gives the configuration back after.
 */
Given(
  'metrics are configured with:',
  /**
   * @param {string} yaml
   * @this {{ metrics?: boolean }}
   */
  function (yaml) {
    metrics(/** @type {import('openspan').MetricsOptions} */ (parse(yaml)))
    this.metrics = true
  }
)

After(
  /** @this {{ metrics?: boolean }} */
  function () {
    if (this.metrics !== true) return

    const env = environment.get('TOA_TELEMETRY_METRICS')

    metrics(env === undefined ? undefined : JSON.parse(env))
  }
)

Then(
  'the metric {label} is not recorded',
  /** @param {string} name */
  function (name) {
    const series = registry()
      .collect()
      .filter((one) => one.name === name)

    assert.equal(series.length, 0, `Metric '${name}' is recorded`)
  }
)

/**
 * The registry is the process's own, and a scenario boots the composition in this process — so
 * what a component measured is here to be read, without an exporter and without a backend.
 */
Then(
  'the metric {label} is recorded with:',
  /**
   * @param {string} name
   * @param {string} labels
   */
  function (name, labels) {
    const expected = parse(labels)
    const series = registry()
      .collect()
      .filter((one) => one.name === name)

    assert.notEqual(series.length, 0, `Metric '${name}' is not recorded`)

    const found = series.some((one) =>
      Object.entries(expected).every(([key, value]) => one.labels[key] === String(value))
    )

    assert.ok(
      found,
      `Metric '${name}' is not recorded with ${JSON.stringify(expected)}, ` +
        `but with ${JSON.stringify(series.map((one) => one.labels))}`
    )
  }
)
