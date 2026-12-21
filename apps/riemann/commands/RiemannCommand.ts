import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { INDEX_ASSOC, seriesAssoc } from '../endpoints/WebhookEndpoint';
import { getSetting, sendMessage } from '../lib/helpers';
import { formatAlert, newSeries, observe, type Series } from '../lib/logic';

const HELP = 'Usage: `/riemann status` — settings and tracked metrics. `/riemann test` — synthetic spike. Webhook: POST {"metric":"api.latency_ms","value":812.5} with X-Riemann-Secret header to the app webhook endpoint.';
export class RiemannCommand implements ISlashCommand {
    public command = 'riemann';
    public i18nParamsExample = 'riemann_cmd_params';
    public i18nDescription = 'riemann_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const sub = ((context.getArguments()[0]) || 'help').toLowerCase();
        let text = HELP;
        if (sub === 'test') {
            const s = newSeries();
            for (let i = 0; i < 12; i++) { observe(s, 100 + (i % 3), 4, 0, 0); }
            const obs = observe(s, 900, 4, 0, 0);
            text = obs.alert ? formatAlert('synthetic.test', 900, obs) : 'Synthetic spike did not alert (unexpected).';
        } else if (sub === 'status') {
            const secret = await getSetting(read, 'webhook_secret');
            const room = await getSetting(read, 'alert_room');
            const z = await getSetting(read, 'z_threshold');
            const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
            const metrics: string[] = idx.length > 0 && Array.isArray((idx[0] as any).metrics) ? (idx[0] as any).metrics : [];
            const lines = [`#### Riemann status`, `- webhook: ${secret ? 'enabled (secret set)' : 'disabled (set the webhook secret)'}`,
                `- alert room: ${room || '(not set)'} · z-threshold: ${z ?? 4}`, `- tracked metrics: ${metrics.length}`];
            for (const m of metrics.slice(0, 20)) {
                const rec = await read.getPersistenceReader().readByAssociation(seriesAssoc(m));
                if (rec.length > 0) { const s = rec[0] as unknown as Series; lines.push(`- \`${m}\`: last ${s.last}, expected ${s.mean.toFixed(4)}, samples ${s.count}`); }
            }
            text = lines.join('\n');
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
