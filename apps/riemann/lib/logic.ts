// Ported from riemann-mattermost-plugin/server/logic.go: compact EWMA
// residual detector (alpha 0.2, 8-sample warmup), not the full Reservoir.
export interface Series { mean: number; var: number; count: number; last: number; updated: number; }
export interface Observation { alert: boolean; reason: string; expected: number; residual: number; z: number; warmup: boolean; }
export const EWMA_ALPHA = 0.2;
export const WARMUP_COUNT = 8;
export function newSeries(): Series { return { mean: 0, var: 0, count: 0, last: 0, updated: 0 }; }
const g = (n: number) => String(Number(n.toPrecision(4)));
export function observe(s: Series, value: number, zThreshold: number, minResidual: number, absThreshold: number): Observation {
    if (zThreshold <= 0) { zThreshold = 4; }
    const obs: Observation = { alert: false, reason: '', expected: s.mean, residual: value - s.mean, z: 0, warmup: s.count < WARMUP_COUNT };
    const sigma = Math.sqrt(s.var);
    if (sigma > 0) { obs.z = obs.residual / sigma; }
    if (absThreshold !== 0 && value > absThreshold) {
        obs.alert = true;
        obs.reason = `value ${g(value)} exceeds absolute threshold ${g(absThreshold)}`;
    } else if (!obs.warmup && sigma > 0 && Math.abs(obs.z) >= zThreshold && Math.abs(obs.residual) >= minResidual) {
        obs.alert = true;
        obs.reason = `residual ${g(obs.residual)} is ${obs.z.toFixed(1)}σ from expected ${g(obs.expected)}`;
    }
    // Fold the sample in after judging it, so a spike does not mask itself.
    if (s.count === 0) { s.mean = value; s.var = 0; }
    else {
        const delta = value - s.mean;
        s.mean += EWMA_ALPHA * delta;
        s.var = (1 - EWMA_ALPHA) * (s.var + EWMA_ALPHA * delta * delta);
    }
    s.count++; s.last = value; s.updated = Math.floor(Date.now() / 1000);
    return obs;
}
export function formatAlert(metric: string, value: number, obs: Observation): string {
    return `#### 🚨 Riemann anomaly: \`${metric}\`\n- value: **${g(value)}**\n- expected: ${g(obs.expected)}\n- residual: ${g(obs.residual)} (${obs.z.toFixed(1)}σ)\n- reason: ${obs.reason}\n\n_EWMA residual detector (alpha 0.2); not the full Riemann-CTT Reservoir model._`;
}
export function validateMetric(metric: unknown, value: unknown): boolean {
    return typeof metric === 'string' && metric.length > 0 && metric.length <= 128
        && typeof value === 'number' && Number.isFinite(value);
}
