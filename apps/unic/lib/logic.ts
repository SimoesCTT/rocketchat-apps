// UniC for Rocket.Chat is CHECK-ONLY. Rocket.Chat Apps run in the
// Apps-Engine sandbox: there is no child_process / host binary execution,
// so unlike the Mattermost plugin (admin-configured `unic` binary, disabled
// by default) this app cannot compile or run snippets. It performs the
// static first pass only: size cap, delimiter balance (string/comment
// aware), entry-point and obvious-shape checks. It never executes code.
export const MAX_SOURCE_BYTES = 16 * 1024;
export interface CheckFinding { severity: string; message: string; }
export function stripFence(text: string): string {
    const t = text.trim();
    const m = /^```[a-zA-Z0-9_-]*\n([\s\S]*?)\n?```$/.exec(t);
    return m ? m[1] : t;
}
export function checkUni(sourceIn: string): CheckFinding[] {
    const source = stripFence(sourceIn);
    const out: CheckFinding[] = [];
    if (source.trim() === '') { return [{ severity: 'error', message: 'Empty source.' }]; }
    if (Buffer.byteLength(source, 'utf8') > MAX_SOURCE_BYTES) {
        return [{ severity: 'error', message: 'Source too large (16 KiB cap).' }];
    }
    // Delimiter balance, skipping strings, char literals and // /* */ comments.
    const stack: Array<{ ch: string; line: number }> = [];
    const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
    let line = 1; let i = 0;
    while (i < source.length) {
        const c = source[i]; const n = source[i + 1] || '';
        if (c === '\n') { line++; i++; continue; }
        if (c === '/' && n === '/') { while (i < source.length && source[i] !== '\n') { i++; } continue; }
        if (c === '/' && n === '*') {
            i += 2;
            while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) { if (source[i] === '\n') { line++; } i++; }
            i += 2; continue;
        }
        if (c === '"' || c === "'") {
            const quote = c; i++;
            while (i < source.length && source[i] !== quote) { if (source[i] === '\\') { i++; } if (source[i] === '\n') { line++; } i++; }
            if (i >= source.length) { out.push({ severity: 'error', message: `Unterminated ${quote === '"' ? 'string' : 'character'} literal.` }); }
            i++; continue;
        }
        if (c === '(' || c === '[' || c === '{') { stack.push({ ch: c, line }); }
        else if (c === ')' || c === ']' || c === '}') {
            const top = stack.pop();
            if (!top || top.ch !== pairs[c]) { out.push({ severity: 'error', message: `Unmatched '${c}' on line ${line}.` }); }
        }
        i++;
    }
    for (const open of stack) { out.push({ severity: 'error', message: `Unclosed '${open.ch}' opened on line ${open.line}.` }); }
    if (!/\bfn\s+main\s*\(/.test(source)) {
        out.push({ severity: 'warning', message: 'No `fn main(` entry point found; a runnable Uni program needs one.' });
    }
    if (/\b(todo|unimplemented|panic)\s*\(/.test(source)) {
        out.push({ severity: 'warning', message: 'Contains todo/unimplemented/panic call.' });
    }
    return out;
}
export function formatCheckReport(findings: CheckFinding[]): string {
    let s = '#### UniC check (static, check-only)\n';
    if (findings.length === 0) { s += 'No static issues found. Delimiters balance and an entry point is present.\n'; }
    for (const f of findings) { s += `- ${f.severity === 'error' ? '🟥' : '🟨'} **${f.severity}**: ${f.message}\n`; }
    return s + '\n_Check-only: Rocket.Chat Apps cannot execute host binaries, so nothing was compiled or run. Full compile/run is the UniC product._';
}
