import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { sendMessage } from '../lib/helpers';
import { checkUni, formatCheckReport } from '../lib/logic';

const HELP = [
    'Usage: `/unic check <code>` — static check of a Uni snippet (code fence optional).',
    'Check-only: Rocket.Chat Apps cannot execute host binaries, so nothing is compiled or run here.',
    'Sample:',
    '```',
    'fn main() -> int {',
    '    for i in 0..5 { print(i * i); }',
    '    return 0;',
    '}',
    '```',
].join('\n');
export class UniCCommand implements ISlashCommand {
    public command = 'unic';
    public i18nParamsExample = 'unic_cmd_params';
    public i18nDescription = 'unic_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const args = context.getArguments();
        const sub = (args[0] || 'help').toLowerCase();
        let text = HELP;
        if (sub === 'check') {
            const code = args.slice(1).join(' ');
            text = code.trim() === '' ? 'Paste Uni code after `/unic check`.' : formatCheckReport(checkUni(code));
        } else if (sub === 'run') {
            text = '`/unic run` is not available in Rocket.Chat: Apps run in the Apps-Engine sandbox and cannot execute the `unic` binary. Use `/unic check <code>` for the static check; full compile/run is the UniC product (https://github.com/SimoesCTT/UniC).';
        } else if (sub === 'status') {
            text = 'UniC Rocket.Chat app: check-only (no execution possible in the Apps-Engine sandbox).';
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
