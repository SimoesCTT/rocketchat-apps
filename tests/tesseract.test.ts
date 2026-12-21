import assert from 'node:assert';
import { test } from 'node:test';
import { analyzeSQL, formatSQLReport, sqlVerdict } from '../apps/tesseract/lib/logic';
const codes = (s: string) => analyzeSQL(s).map((f) => f.code);
test('union select critical', () => {
    assert.ok(codes("1' UNION SELECT password FROM users--").includes('TS001'));
    assert.strictEqual(sqlVerdict(analyzeSQL('x UNION SELECT y')), 'looks like an injection payload');
});
test('tautology and sleep', () => {
    assert.ok(codes('id=1 OR 1=1').includes('TS010'));
    assert.ok(codes('id=1; SELECT SLEEP(5)').includes('TS012'));
});
test('double encoding detected', () => {
    assert.ok(codes('%2527%2520OR%25201%253D1').includes('TS040'));
});
test('benign query clean', () => {
    assert.strictEqual(sqlVerdict(analyzeSQL('SELECT name FROM users WHERE id = ?')), 'no injection patterns found');
    assert.match(formatSQLReport([]), /nothing was fetched/);
});
