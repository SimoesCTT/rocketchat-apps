import type { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { sendMessage, stripFence } from '../lib/helpers';
import { analyzeSQL, formatSQLReport } from '../lib/logic';

const HELP = 'Usage: `/tesseract analyze <SQL or URL query string>` — offline pattern analysis; nothing is fetched or executed. `/tesseract help` — this message.';
export class TesseractCommand implements ISlashCommand {
    public command = 'tesseract';
    public i18nParamsExample = 'tesseract_cmd_params';
    public i18nDescription = 'tesseract_cmd_desc';
    public providesPreview = false;
    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, _http: IHttp, _persis: IPersistence): Promise<void> {
        const args = context.getArguments();
        const sub = (args[0] || 'help').toLowerCase();
        let text = HELP;
        if (sub === 'analyze' || sub === 'analyse') {
            const input = stripFence(args.slice(1).join(' '));
            text = input.trim() === '' ? 'Paste SQL or a query string after `/tesseract analyze`.' : formatSQLReport(analyzeSQL(input.slice(0, 16 * 1024)));
        }
        await sendMessage(modify, read, context.getRoom(), text, context.getSender());
    }
}
