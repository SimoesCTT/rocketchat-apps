import assert from 'node:assert';
import { test } from 'node:test';
import { formatAlert, newSeries, observe, validateMetric } from '../apps/riemann/lib/logic';
test('warmup does not alert on z-score', () => {
    const s = newSeries();
    assert.strictEqual(observe(s, 100, 4, 0, 0).warmup, true);
    assert.strictEqual(observe(s, 10000, 4, 0, 0).alert, false);
});
test('spike after warmup alerts', () => {
    const s = newSeries();
    for (let i = 0; i < 12; i++) { observe(s, 100 + (i % 3), 4, 0, 0); }
    const obs = observe(s, 900, 4, 0, 0);
    assert.strictEqual(obs.alert, true);
    assert.match(formatAlert('api.latency_ms', 900, obs), /Riemann anomaly/);
});
test('absolute threshold alerts during warmup', () => {
    assert.strictEqual(observe(newSeries(), 50, 4, 0, 10).alert, true);
});
test('validateMetric', () => {
    assert.strictEqual(validateMetric('m', 1), true);
    assert.strictEqual(validateMetric('', 1), false);
    assert.strictEqual(validateMetric('m', NaN), false);
});
