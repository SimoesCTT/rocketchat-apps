import assert from 'node:assert';
import { test } from 'node:test';
import { evaluate, formatReport, validateReport, type Report } from '../apps/constantine/lib/logic';
const nominal: Report = { robot_id: 'arm-01', state: 'running', battery_percent: 73, fault_codes: [], estop: false };
test('nominal no alerts, read-only note present', () => {
    assert.deepStrictEqual(evaluate(nominal, 20), []);
    assert.match(formatReport(nominal, []), /never controls a robot/);
});
test('estop, fault, low battery alert', () => {
    const r: Report = { robot_id: 'arm-01', state: 'fault', battery_percent: 10, fault_codes: ['E42'], estop: true };
    const a = evaluate(r, 20);
    assert.ok(a.includes('E-STOP ACTIVE') && a.some((x) => x.includes('E42')) && a.some((x) => x.includes('battery')));
});
test('charging low battery does not alert; validation', () => {
    assert.deepStrictEqual(evaluate({ ...nominal, state: 'charging', battery_percent: 10 }, 20), []);
    assert.strictEqual(validateReport(nominal), true);
    assert.strictEqual(validateReport({ ...nominal, state: 'dancing' }), false);
});
