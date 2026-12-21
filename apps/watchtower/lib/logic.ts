// Ported from watchtower-mattermost-plugin/server/logic.go.
export interface Report {
    host: string; timestamp?: number; disk_used_percent: number;
    memory_used_percent: number; load1: number; cpu_count?: number;
    failed_services?: string[]; uptime_seconds?: number; received_at?: number;
}
export interface Thresholds { disk: number; memory: number; load: number; }
export function withDefaults(t: Thresholds): Thresholds {
    return { disk: t.disk > 0 ? t.disk : 90, memory: t.memory > 0 ? t.memory : 90, load: t.load > 0 ? t.load : 8 };
}
export function validateReport(r: Partial<Report>): r is Report {
    const pct = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100;
    return typeof r.host === 'string' && r.host.length > 0 && r.host.length <= 128
        && pct(r.disk_used_percent) && pct(r.memory_used_percent)
        && typeof r.load1 === 'number' && Number.isFinite(r.load1) && r.load1 >= 0
        && (r.failed_services === undefined || (Array.isArray(r.failed_services)
            && r.failed_services.length <= 100
            && r.failed_services.every((s) => typeof s === 'string' && s.length > 0 && s.length <= 128)));
}
export function evaluate(r: Report, tIn: Thresholds): string[] {
    const t = withDefaults(tIn);
    const breaches: string[] = [];
    if (r.disk_used_percent >= t.disk) { breaches.push(`disk ${r.disk_used_percent.toFixed(1)}% ≥ ${t.disk.toFixed(0)}%`); }
    if (r.memory_used_percent >= t.memory) { breaches.push(`memory ${r.memory_used_percent.toFixed(1)}% ≥ ${t.memory.toFixed(0)}%`); }
    let load = r.load1; let label = 'load1';
    if (r.cpu_count && r.cpu_count > 0) { load = r.load1 / r.cpu_count; label = 'load1/cpu'; }
    if (load >= t.load) { breaches.push(`${label} ${load.toFixed(2)} ≥ ${t.load.toFixed(2)}`); }
    for (const svc of r.failed_services || []) { breaches.push(`failed service: ${svc}`); }
    return breaches;
}
export function formatReport(r: Report, breaches: string[]): string {
    let s = `#### ${breaches.length > 0 ? '🚨' : '✅'} Watchtower: \`${r.host}\`\n`;
    s += `- disk ${r.disk_used_percent.toFixed(1)}% · memory ${r.memory_used_percent.toFixed(1)}% · load1 ${r.load1.toFixed(2)}`;
    if (r.cpu_count && r.cpu_count > 0) { s += ` (${r.cpu_count} CPUs)`; }
    s += '\n';
    if (breaches.length === 0) { s += '- healthy: no threshold breaches\n'; }
    for (const b of breaches) { s += `- ⚠️ ${b}\n`; }
    return s;
}
export function reportAge(r: Report, nowMs: number): string {
    if (!r.received_at) { return 'unknown age'; }
    return `${Math.round(nowMs / 1000 - r.received_at)}s ago`;
}
