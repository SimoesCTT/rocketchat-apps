import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { sendMessage, stripFence } from '../lib/helpers';
import { auditSpec, formatSpecReport } from '../lib/logic';

const HELP = 'Usage: `/ferrilint audit <spec text>` — audit pasted RPM spec text (code fence optional). `/ferrilint help` — this message. Spec-text subset of ferrilint; nothing is executed.';
export class FerrilintCommand implements ISlashCommand {
    public command = 'ferrilint';
    public i18nParamsExample = 'ferrilint_cmd_params';
    public i18nDescription = 'ferrilint_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const args = context.getArguments();
        const sub = (args[0] || 'help').toLowerCase();
        let text = HELP;
        if (sub === 'audit') {
            const spec = stripFence(args.slice(1).join(' '));
            text = spec.trim() === '' ? 'Paste the spec text after `/ferrilint audit`.' : formatSpecReport(auditSpec(spec.slice(0, 64 * 1024)));
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
