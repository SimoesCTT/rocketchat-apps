import { HttpStatusCode, type IHttp, type IModify, type IPersistence, type IRead } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiEndpoint, type IApiEndpointInfo, type IApiRequest, type IApiResponse } from '@rocket.chat/apps-engine/definition/api';
import { RocketChatAssociationModel, RocketChatAssociationRecord } from '@rocket.chat/apps-engine/definition/metadata';
import { getSetting, header, parseBody, resolveRoom, secretOk, sendMessage } from '../lib/helpers';
import { evaluate, formatReport, validateReport, type Report } from '../lib/logic';

export const hostAssoc = (host: string) => new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, `watchtower-host:${host}`);
export const INDEX_ASSOC = new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, 'watchtower-index');

export class WebhookEndpoint extends ApiEndpoint {
    public path = 'webhook';
    public async post(request: IApiRequest, _endpoint: IApiEndpointInfo, read: IRead, modify: IModify, _http: IHttp, persis: IPersistence): Promise<IApiResponse> {
        const secret = await getSetting(read, 'webhook_secret');
        if (!secretOk(secret, header(request.headers, 'x-watchtower-secret'))) {
            return this.json({ status: HttpStatusCode.UNAUTHORIZED, content: { error: 'unauthorized or webhook disabled (set the webhook secret)' } });
        }
        const body = parseBody(request.content);
        if (!body || !validateReport(body)) {
            return this.json({ status: HttpStatusCode.BAD_REQUEST, content: { error: 'invalid health report' } });
        }
        const report: Report = { ...body, received_at: Math.floor(Date.now() / 1000) };
        const breaches = evaluate(report, {
            disk: Number(await getSetting(read, 'disk_threshold')) || 0,
            memory: Number(await getSetting(read, 'memory_threshold')) || 0,
            load: Number(await getSetting(read, 'load_threshold')) || 0,
        });
        await persis.updateByAssociation(hostAssoc(report.host), report as unknown as object, true);
        const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
        const hosts: string[] = idx.length > 0 && Array.isArray((idx[0] as any).hosts) ? (idx[0] as any).hosts : [];
        if (!hosts.includes(report.host) && hosts.length < 200) {
            hosts.push(report.host);
            await persis.updateByAssociation(INDEX_ASSOC, { hosts }, true);
        }
        let alerted = false;
        if (breaches.length > 0) {
            const roomRef = await getSetting(read, 'alert_room');
            const room = roomRef ? await resolveRoom(read, String(roomRef)) : undefined;
            if (room) { await sendMessage(modify, read, room, formatReport(report, breaches)); alerted = true; }
        }
        return this.json({ status: HttpStatusCode.OK, content: { healthy: breaches.length === 0, breaches, alerted } });
    }
}
