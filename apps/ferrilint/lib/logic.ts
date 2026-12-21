// Ported from ferrilint-mattermost-plugin/server/logic.go (same rule codes).
export interface Finding { severity: string; code: string; line: number; message: string; }
const rank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const cost: Record<string, number> = { critical: 25, high: 12, medium: 5, low: 2 };
const reField = /^([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.*)$/;
const reSection = /^%(prep|build|install|check|clean|files|changelog|description|pre|post|preun|postun|pretrans|posttrans|verifyscript|triggerin|triggerun)\b/;
const reAttr = /%attr\(\s*([0-7]{3,4}|-)\s*,/;
const reInstallMode = /install\s+[^|;&]*-m\s*([0-7]{3,4})/;
const reChmodMode = /chmod\s+(?:-R\s+)?([0-7]{3,4})\b/;

export function auditSpec(spec: string): Finding[] {
    const out: Finding[] = [];
    const add = (severity: string, code: string, line: number, message: string) => out.push({ severity, code, line, message });
    const fields: Record<string, string> = {};
    const sections: Record<string, number> = {};
    let section = '';
    let hardening = false;
    spec.split('\n').forEach((raw, i) => {
        const ln = i + 1;
        const line = raw.trim();
        const lower = line.toLowerCase();
        if (line.startsWith('#') || line === '') { return; }
        const sm = reSection.exec(line);
        if (sm) { section = sm[1]; sections[section] = ln; return; }
        if (section === '') {
            const fm = reField.exec(line);
            if (fm) {
                fields[fm[1].toLowerCase()] = fm[2].trim();
                if (fm[1].toLowerCase().startsWith('source')) {
                    const v = fm[2].trim();
                    if (v.startsWith('http://')) { add('high', 'FL001', ln, 'Source fetched over plain HTTP; use HTTPS so the tarball cannot be swapped in transit.'); }
                    if (!v.includes('://') && !v.startsWith('%{')) { add('low', 'FL002', ln, 'Source has no URL; reviewers cannot verify provenance.'); }
                }
                return;
            }
        }
        if (['_hardened_build', '-fstack-protector', '_fortify_source', '-wl,-z,relro', '%set_build_flags', '%{build_cflags}'].some((s) => lower.includes(s))) { hardening = true; }
        if (['prep', 'build', 'install'].includes(section) && (/\b(curl|wget)\b/.test(lower) || lower.includes('git clone'))) {
            add('high', 'FL010', ln, 'Network fetch during build; builds must be hermetic and use declared Sources.');
        }
        if (/(curl|wget)[^|]*\|\s*(sh|bash)\b/.test(lower)) { add('critical', 'FL020', ln, 'Pipes downloaded code into a shell; never do this.'); }
        const scriptlet = ['pre', 'post', 'preun', 'postun', 'pretrans', 'posttrans', 'verifyscript', 'install'].includes(section);
        if (scriptlet) {
            if (lower.includes('setenforce 0')) { add('critical', 'FL021', ln, 'Disables SELinux enforcement from a package scriptlet.'); }
            else if (/\brm\s+-rf\s+(\/|\$\{?buildroot\}?\/\s*$|\/\*)/.test(lower) && !lower.includes('%{buildroot}')) { add('critical', 'FL022', ln, 'Recursive force-delete of an absolute path in a scriptlet.'); }
            else if (lower.includes('chmod 777') || lower.includes('chmod -r 777')) { add('high', 'FL023', ln, 'chmod 777 makes files world-writable; set exact modes instead.'); }
            else if (lower.includes('chmod +s') || lower.includes('chmod u+s')) { add('high', 'FL024', ln, 'Sets the setuid bit; justify it or drop it.'); }
            else if (/\buseradd\b/.test(lower) && !lower.includes('-r') && !lower.includes('--system')) { add('medium', 'FL025', ln, 'useradd without --system creates a regular login-capable account; use sysusers.d or useradd -r.'); }
            else if (lower.includes('systemctl enable') && section !== 'post') { add('low', 'FL026', ln, 'systemctl enable outside %post; prefer %systemd_post macros.'); }
            else if (lower.includes('eval ')) { add('medium', 'FL027', ln, 'eval in a scriptlet makes behaviour hard to audit.'); }
        }
        for (const re of [reAttr, reInstallMode, reChmodMode]) {
            if (re === reChmodMode && lower.includes('chmod 777')) { continue; }
            const m = re.exec(line);
            if (m && m[1] !== '-') {
                const mode = parseInt(m[1], 8);
                if (!Number.isNaN(mode)) {
                    if ((mode & 0o002) !== 0) { add('high', 'FL030', ln, `Mode ${m[1]} is world-writable.`); }
                    if ((mode & 0o4000) !== 0 || (mode & 0o2000) !== 0) { add('high', 'FL031', ln, `Mode ${m[1]} sets setuid/setgid.`); }
                }
            }
        }
        if (section === 'files' && (line.includes('/etc/cron') || line.includes('cron.d/'))) {
            add('medium', 'FL032', ln, 'Installs a cron entry; confirm the schedule and user are intended.');
        }
    });
    for (const req of [{ field: 'name', sev: 'high' }, { field: 'version', sev: 'high' }, { field: 'summary', sev: 'medium' }, { field: 'license', sev: 'high' }]) {
        if (!fields[req.field]) { add(req.sev, 'FL040', 0, `Missing ${req.field} field.`); }
    }
    if ((fields.name || '').includes('%{')) { add('low', 'FL041', 0, `Name is macro-valued (${fields.name}); literal identity fields audit more cleanly.`); }
    if ((fields.version || '').includes('%{')) { add('low', 'FL042', 0, `Version is macro-valued (${fields.version}); literal identity fields audit more cleanly.`); }
    const lic = (fields.license || '').toLowerCase();
    if (lic && !/(mit|apache|gpl|lgpl|bsd|mpl|isc|zlib|cc0|unlicense|epl|artistic|python|boost|openssl|public domain|source-available|proprietary)/.test(lic)) {
        add('medium', 'FL043', 0, `License value "${fields.license}" is not a recognised SPDX-style identifier.`);
    }
    if (!sections.check) { add('low', 'FL050', 0, 'No %check section; upstream tests never run at build time.'); }
    if (!sections.changelog) { add('low', 'FL051', 0, 'No %changelog section.'); }
    if (!sections.description) { add('low', 'FL052', 0, 'No %description section.'); }
    if (!hardening) { add('medium', 'FL060', 0, 'No compiler-hardening signals found (_hardened_build, stack-protector, FORTIFY, RELRO, %set_build_flags).'); }
    out.sort((a, b) => (rank[a.severity] - rank[b.severity]) || (a.line - b.line));
    return out;
}
export function specScore(findings: Finding[]): number {
    return Math.max(0, 100 - findings.reduce((s, f) => s + (cost[f.severity] || 0), 0));
}
export function formatSpecReport(findings: Finding[]): string {
    const icons: Record<string, string> = { critical: '🟥', high: '🟧', medium: '🟨', low: '⬜' };
    let s = `#### ferrilint spec audit — hygiene score ${specScore(findings)}/100\n`;
    if (findings.length === 0) { s += 'No findings. Clean spec text by this rule set.\n'; }
    for (const f of findings) {
        s += `- ${icons[f.severity]} **${f.severity}** \`${f.code}\` (${f.line > 0 ? `line ${f.line}` : 'file'}): ${f.message}\n`;
    }
    return s + '\n_Spec-text subset of ferrilint; built RPM/ELF artifact auditing is the full product._';
}
