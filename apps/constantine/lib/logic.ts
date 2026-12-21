// Ported from constantine-mattermost-plugin/server/logic.go.
// SAFETY: read-only status only. This app NEVER controls a robot: there are
// no motion, start, stop, or e-stop-reset commands, by design.
export interface Report {
    robot_id: string; state: string; battery_percent: number;
    fault_codes?: string[]; estop: boolean; timestamp?: number; received_at?: number;
}
export const VALID_STATES = ['idle', 'running', 'paused', 'charging', 'fault', 'estop', 'offline', 'maintenance'];
export function validateReport(r: Partial<Report>): r is Report {
    return typeof r.robot_id === 'string' && r.robot_id.length > 0 && r.robot_id.length <= 128
        && typeof r.state === 'string' && VALID_STATES.includes(r.state.toLowerCase())
        && typeof r.battery_percent === 'number' && r.battery_percent >= 0 && r.battery_percent <= 100
        && (r.fault_codes === undefined || (Array.isArray(r.fault_codes) && r.fault_codes.length <= 50
            && r.fault_codes.every((f) => typeof f === 'string' && f.length > 0 && f.length <= 64)));
}
export function evaluate(r: Report, batteryLowIn: number): string[] {
    const batteryLow = batteryLowIn > 0 ? batteryLowIn : 20;
    const alerts: string[] = [];
    const state = r.state.toLowerCase();
    if (r.estop || state === 'estop') { alerts.push('E-STOP ACTIVE'); }
    if (state === 'fault') { alerts.push('robot in fault state'); }
    if (state === 'offline') { alerts.push('robot offline'); }
    for (const f of r.fault_codes || []) { alerts.push(`fault code: ${f}`); }
    if (r.battery_percent <= batteryLow && state !== 'charging') {
        alerts.push(`battery ${r.battery_percent.toFixed(0)}% ≤ ${batteryLow.toFixed(0)}%`);
    }
    return alerts;
}
export function formatReport(r: Report, alerts: string[]): string {
    let s = `#### ${alerts.length > 0 ? '🚨' : '✅'} Constantine: \`${r.robot_id}\`\n`;
    s += `- state: ${r.state} · battery ${r.battery_percent.toFixed(0)}% · estop: ${r.estop}\n`;
    if (alerts.length === 0) { s += '- nominal: no alerts\n'; }
    for (const a of alerts) { s += `- ⚠️ ${a}\n`; }
    return s + '- Read-only status only. This app never controls a robot; safety interlocks stay on the robot.\n';
}
export function reportAge(r: Report, nowMs: number): string {
    if (!r.received_at) { return 'unknown age'; }
    return `${Math.round(nowMs / 1000 - r.received_at)}s ago`;
}
