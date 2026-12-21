import assert from 'node:assert';
import { test } from 'node:test';
import { evaluate, formatReport, validateReport, type Report } from '../apps/watchtower/lib/logic';
const healthy: Report = { host: 'web-1', disk_used_percent: 50, memory_used_percent: 40, load1: 1, cpu_count: 4 };
test('healthy no breaches', () => { assert.deepStrictEqual(evaluate(healthy, { disk: 90, memory: 90, load: 8 }), []); });
test('breaches detected', () => {
    const r: Report = { host: 'web-1', disk_used_percent: 95, memory_used_percent: 92, load1: 40, cpu_count: 4, failed_services: ['nginx.service'] };
    const b = evaluate(r, { disk: 0, memory: 0, load: 0 });
    assert.strictEqual(b.length, 4);
    assert.match(formatReport(r, b), /Watchtower/);
});
test('validateReport rejects bad input', () => {
    assert.strictEqual(validateReport(healthy), true);
    assert.strictEqual(validateReport({ ...healthy, disk_used_percent: 101 }), false);
    assert.strictEqual(validateReport({ host: '' }), false);
});
