import type { IModify, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import type { IRoom } from '@rocket.chat/apps-engine/definition/rooms';
import type { IUser } from '@rocket.chat/apps-engine/definition/users';

export async function sendMessage(modify: IModify, read: IRead, room: IRoom, text: string, sender?: IUser): Promise<void> {
    const appUser = sender || await read.getUserReader().getAppUser();
    const builder = modify.getCreator().startMessage().setRoom(room).setText(text).setParseUrls(false);
    if (appUser) { builder.setSender(appUser); }
    await modify.getCreator().finish(builder);
}
export async function resolveRoom(read: IRead, idOrName: string): Promise<IRoom | undefined> {
    const v = (idOrName || '').trim().replace(/^#/, '');
    if (!v) { return undefined; }
    return await read.getRoomReader().getById(v) || await read.getRoomReader().getByName(v);
}
export async function getSetting(read: IRead, id: string): Promise<any> {
    try { return await read.getEnvironmentReader().getSettings().getValueById(id); } catch { return undefined; }
}
// Constant-time-ish compare; an unset secret disables the webhook.
export function secretOk(expected: unknown, provided: unknown): boolean {
    if (typeof expected !== 'string' || expected === '' || typeof provided !== 'string') { return false; }
    let diff = expected.length ^ provided.length;
    const len = Math.max(expected.length, provided.length);
    for (let i = 0; i < len; i++) { diff |= (expected.charCodeAt(i) || 0) ^ (provided.charCodeAt(i) || 0); }
    return diff === 0;
}
export function header(headers: Record<string, string>, name: string): string | undefined {
    const lower = name.toLowerCase();
    for (const k of Object.keys(headers || {})) { if (k.toLowerCase() === lower) { return headers[k]; } }
    return undefined;
}
export function parseBody(content: any): any {
    if (typeof content === 'string') { try { return JSON.parse(content); } catch { return undefined; } }
    return content;
}
export function stripFence(text: string): string {
    const t = text.trim();
    const m = /^```[a-zA-Z0-9_-]*\n([\s\S]*?)\n?```$/.exec(t);
    return m ? m[1] : t;
}
