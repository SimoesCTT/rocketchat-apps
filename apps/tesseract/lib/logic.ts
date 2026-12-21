// Ported from tesseract-mattermost-plugin/server/logic.go. Pure offline
// pattern analysis: it never fetches a URL and never connects to a database.
export interface SqlFinding { severity: string; code: string; message: string; }
interface Rule { severity: string; code: string; message: string; re: RegExp; }
const rule = (severity: string, code: string, message: string, pattern: string): Rule =>
    ({ severity, code, message, re: new RegExp(pattern, 'i') });
export const sqlRules: Rule[] = [
    rule('critical', 'TS001', 'UNION SELECT — classic data-extraction injection.', String.raw`\bunion\s+(all\s+)?select\b`),
    rule('critical', 'TS002', 'Stacked query with destructive statement.', String.raw`;\s*(drop|delete|update|insert|truncate|alter)\b`),
    rule('critical', 'TS003', 'xp_cmdshell — OS command execution via SQL Server.', String.raw`\bxp_cmdshell\b`),
    rule('critical', 'TS004', 'INTO OUTFILE/DUMPFILE — file write via SQL.', String.raw`\binto\s+(outfile|dumpfile)\b`),
    rule('high', 'TS010', 'Tautology (OR 1=1 style) — authentication/logic bypass probe.', String.raw`\b(or|and)\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?`),
    rule('high', 'TS011', 'information_schema access — schema enumeration.', String.raw`\binformation_schema\b`),
    rule('high', 'TS012', 'Time-delay function — blind injection probe.', String.raw`\b(sleep|benchmark|pg_sleep)\s*\(|\bwaitfor\s+delay\b`),
    rule('high', 'TS013', 'LOAD_FILE — file read via SQL.', String.raw`\bload_file\s*\(`),
    rule('high', 'TS014', 'Error-based extraction function.', String.raw`\b(extractvalue|updatexml)\s*\(`),
    rule('medium', 'TS020', 'Comment truncation after a quote (-- or #).', String.raw`['"]\s*(--|#)`),
    rule('medium', 'TS021', 'Boolean-blind probe shape (AND SUBSTRING/ASCII comparison).', String.raw`\band\s+(substring|substr|ascii|ord|length)\s*\(`),
    rule('medium', 'TS022', 'Hex literal, often used to smuggle strings past filters.', String.raw`\b0x[0-9a-f]{4,}\b`),
    rule('medium', 'TS023', 'CHAR() string construction, often used to evade keyword filters.', String.raw`\bchar\s*\(\s*\d+\s*(,\s*\d+\s*)+\)`),
    rule('low', 'TS030', 'SQL comment sequence present.', String.raw`(/\*|\*/|--\s)`),
    rule('low', 'TS031', 'CAST/CONVERT present; benign alone, common in extraction payloads.', String.raw`\b(cast|convert)\s*\(`),
];
export function decodeLayers(s: string): { text: string; layers: number } {
    let layers = 0;
    for (let i = 0; i < 3; i++) {
        let d: string;
        try { d = decodeURIComponent(s.replace(/\+/g, ' ')); } catch { break; }
        if (d === s) { break; }
        s = d; layers++;
    }
    return { text: s, layers };
}
export function analyzeSQL(input: string): SqlFinding[] {
    const { text, layers } = decodeLayers(input);
    const norm = text.replace(/\/\*.*?\*\//g, ' ').split(/\s+/).filter(Boolean).join(' ');
    const out: SqlFinding[] = [];
    if (layers >= 2) {
        out.push({ severity: 'medium', code: 'TS040', message: `Input was URL-encoded ${layers} times; double-encoding is a filter-evasion signal.` });
    }
    for (const r of sqlRules) {
        if (r.re.test(norm)) { out.push({ severity: r.severity, code: r.code, message: r.message }); }
    }
    if ((norm.split("'").length - 1) % 2 === 1) {
        out.push({ severity: 'low', code: 'TS050', message: 'Odd number of single quotes; the fragment may break out of a string literal.' });
    }
    return out;
}
export function sqlVerdict(findings: SqlFinding[]): string {
    let worst = '';
    for (const f of findings) {
        if (f.severity === 'critical') { return 'looks like an injection payload'; }
        if (f.severity === 'high') { worst = 'suspicious — likely injection syntax'; }
        else if (worst === '') { worst = 'some injection-adjacent patterns'; }
    }
    return worst === '' ? 'no injection patterns found' : worst;
}
export function formatSQLReport(findings: SqlFinding[]): string {
    const icons: Record<string, string> = { critical: '🟥', high: '🟧', medium: '🟨', low: '⬜' };
    let s = `#### Tesseract analysis — ${sqlVerdict(findings)}\n`;
    if (findings.length === 0) { s += 'No known injection patterns in the pasted text.\n'; }
    for (const f of findings) { s += `- ${icons[f.severity]} **${f.severity}** \`${f.code}\`: ${f.message}\n`; }
    return s + '\n_Offline pattern triage only; nothing was fetched or executed. Parameterised queries are the fix._';
}
