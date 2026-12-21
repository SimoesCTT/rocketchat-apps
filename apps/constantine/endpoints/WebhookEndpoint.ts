import { HttpStatusCode, type IHttp, type IModify, type IPersistence, type IRead } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiEndpoint, type IApiEndpointInfo, type IApiRequest, type IApiResponse } from '@rocket.chat/apps-engine/definition/api';
import { RocketChatAssociationModel, RocketChatAssociationRecord } from '@rocket.chat/apps-engine/definition/metadata';
import { getSetting, header, parseBody, resolveRoom, secretOk, sendMessage } from '../lib/helpers';
import { evaluate, formatReport, validateReport, type Report } from '../lib/logic';

// READ-ONLY: this endpoint only receives and displays robot status.
// It never sends any command to a robot, by design.
export const robotAssoc = (id: string) => new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, `constantine-robot:${id}`);
export const INDEX_ASSOC = new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, 'constantine-index');

export class WebhookEndpoint extends ApiEndpoint {
    public path = 'webhook';
    public async post(request: IApiRequest, _endpoint: IApiEndpointInfo, read: IRead, modify: IModify, _http: IHttp, persis: IPersistence): Promise<IApiResponse> {
        const secret = await getSetting(read, 'webhook_secret');
        if (!secretOk(secret, header(request.headers, 'x-constantine-secret'))) {
            return this.json({ status: HttpStatusCode.UNAUTHORIZED, content: { error: 'unauthorized or webhook disabled (set the webhook secret)' } });
        }
        const body = parseBody(request.content);
        if (!body || !validateReport(body)) {
            return this.json({ status: HttpStatusCode.BAD_REQUEST, content: { error: 'invalid robot status report' } });
        }
        const report: Report = { ...body, estop: body.estop === true, received_at: Math.floor(Date.now() / 1000) };
        const alerts = evaluate(report, Number(await getSetting(read, 'battery_low')) || 0);
        await persis.updateByAssociation(robotAssoc(report.robot_id), report as unknown as object, true);
        const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
        const robots: string[] = idx.length > 0 && Array.isArray((idx[0] as any).robots) ? (idx[0] as any).robots : [];
        if (!robots.includes(report.robot_id) && robots.length < 200) {
            robots.push(report.robot_id);
            await persis.updateByAssociation(INDEX_ASSOC, { robots }, true);
        }
        let alerted = false;
        if (alerts.length > 0) {
            const roomRef = await getSetting(read, 'alert_room');
            const room = roomRef ? await resolveRoom(read, String(roomRef)) : undefined;
            if (room) { await sendMessage(modify, read, room, formatReport(report, alerts)); alerted = true; }
        }
        return this.json({ status: HttpStatusCode.OK, content: { nominal: alerts.length === 0, alerts, alerted, read_only: true } });
    }
}
