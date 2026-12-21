import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { INDEX_ASSOC, hostAssoc } from '../endpoints/WebhookEndpoint';
import { getSetting, sendMessage } from '../lib/helpers';
import { evaluate, formatReport, reportAge, type Report } from '../lib/logic';

const HELP = 'Usage: `/watchtower status` — last report per host. `/watchtower test` — synthetic unhealthy report. Webhook: POST health JSON with X-Watchtower-Secret header to the app webhook endpoint.';
export class WatchtowerCommand implements ISlashCommand {
    public command = 'watchtower';
    public i18nParamsExample = 'watchtower_cmd_params';
    public i18nDescription = 'watchtower_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const sub = ((context.getArguments()[0]) || 'help').toLowerCase();
        let text = HELP;
        const thresholds = {
            disk: Number(await getSetting(read, 'disk_threshold')) || 0,
            memory: Number(await getSetting(read, 'memory_threshold')) || 0,
            load: Number(await getSetting(read, 'load_threshold')) || 0,
        };
        if (sub === 'test') {
            const r: Report = { host: 'synthetic-host', disk_used_percent: 97, memory_used_percent: 61, load1: 12, cpu_count: 4, failed_services: ['nginx.service'], received_at: Math.floor(Date.now() / 1000) };
            text = formatReport(r, evaluate(r, thresholds));
        } else if (sub === 'status') {
            const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
            const hosts: string[] = idx.length > 0 && Array.isArray((idx[0] as any).hosts) ? (idx[0] as any).hosts : [];
            if (hosts.length === 0) { text = 'Watchtower: no host reports received yet.'; }
            else {
                const parts: string[] = [];
                for (const h of hosts.slice(0, 20)) {
                    const rec = await read.getPersistenceReader().readByAssociation(hostAssoc(h));
                    if (rec.length > 0) {
                        const r = rec[0] as unknown as Report;
                        parts.push(formatReport(r, evaluate(r, thresholds)) + `- last report: ${reportAge(r, Date.now())}\n`);
                    }
                }
                text = parts.join('\n');
            }
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
