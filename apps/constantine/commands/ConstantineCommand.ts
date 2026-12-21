import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { INDEX_ASSOC, robotAssoc } from '../endpoints/WebhookEndpoint';
import { getSetting, sendMessage } from '../lib/helpers';
import { evaluate, formatReport, reportAge, type Report } from '../lib/logic';

// READ-ONLY status only: no command here (or anywhere in this app) controls a robot.
const HELP = 'Usage: `/constantine status` — last report per robot. `/constantine test` — synthetic fault report. Webhook: POST status JSON with X-Constantine-Secret header. This app never controls a robot.';
export class ConstantineCommand implements ISlashCommand {
    public command = 'constantine';
    public i18nParamsExample = 'constantine_cmd_params';
    public i18nDescription = 'constantine_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const sub = ((context.getArguments()[0]) || 'help').toLowerCase();
        let text = HELP;
        const batteryLow = Number(await getSetting(read, 'battery_low')) || 0;
        if (sub === 'test') {
            const r: Report = { robot_id: 'synthetic-arm', state: 'fault', battery_percent: 12, fault_codes: ['E42'], estop: false, received_at: Math.floor(Date.now() / 1000) };
            text = formatReport(r, evaluate(r, batteryLow));
        } else if (sub === 'status') {
            const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
            const robots: string[] = idx.length > 0 && Array.isArray((idx[0] as any).robots) ? (idx[0] as any).robots : [];
            if (robots.length === 0) { text = 'Constantine: no robot reports received yet. (Read-only status only.)'; }
            else {
                const parts: string[] = [];
                for (const id of robots.slice(0, 20)) {
                    const rec = await read.getPersistenceReader().readByAssociation(robotAssoc(id));
                    if (rec.length > 0) {
                        const r = rec[0] as unknown as Report;
                        parts.push(formatReport(r, evaluate(r, batteryLow)) + `- last report: ${reportAge(r, Date.now())}\n`);
                    }
                }
                text = parts.join('\n');
            }
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
