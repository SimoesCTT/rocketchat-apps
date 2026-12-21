import assert from 'node:assert';
import { test } from 'node:test';
import { checkUni, formatCheckReport } from '../apps/unic/lib/logic';
test('valid program clean', () => {
    assert.deepStrictEqual(checkUni('fn main() -> int { for i in 0..5 { print(i * i); } return 0; }'), []);
});
test('unbalanced and missing main flagged', () => {
    const f = checkUni('fn helper() { print("}"); ');
    assert.ok(f.some((x) => x.severity === 'error'));
    assert.ok(f.some((x) => x.message.includes('fn main')));
});
test('fence stripped, check-only wording', () => {
    assert.deepStrictEqual(checkUni('```uni\nfn main() -> int { return 0; }\n```'), []);
    assert.match(formatCheckReport([]), /nothing was compiled or run/);
});
test('oversize rejected', () => {
    assert.strictEqual(checkUni('x'.repeat(20000))[0].severity, 'error');
});
