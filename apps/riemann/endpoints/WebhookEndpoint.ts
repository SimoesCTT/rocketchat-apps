import { HttpStatusCode, type IHttp, type IModify, type IPersistence, type IRead } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiEndpoint, type IApiEndpointInfo, type IApiRequest, type IApiResponse } from '@rocket.chat/apps-engine/definition/api';
import { RocketChatAssociationModel, RocketChatAssociationRecord } from '@rocket.chat/apps-engine/definition/metadata';
import { getSetting, header, parseBody, resolveRoom, secretOk, sendMessage } from '../lib/helpers';
import { formatAlert, newSeries, observe, validateMetric, type Series } from '../lib/logic';

export const seriesAssoc = (metric: string) => new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, `riemann-series:${metric}`);
export const INDEX_ASSOC = new RocketChatAssociationRecord(RocketChatAssociationModel.MISC, 'riemann-index');

export class WebhookEndpoint extends ApiEndpoint {
    public path = 'webhook';
    public async post(request: IApiRequest, _endpoint: IApiEndpointInfo, read: IRead, modify: IModify, _http: IHttp, persis: IPersistence): Promise<IApiResponse> {
        const secret = await getSetting(read, 'webhook_secret');
        if (!secretOk(secret, header(request.headers, 'x-riemann-secret'))) {
            return this.json({ status: HttpStatusCode.UNAUTHORIZED, content: { error: 'unauthorized or webhook disabled (set the webhook secret)' } });
        }
        const body = parseBody(request.content);
        if (!body || !validateMetric(body.metric, body.value)) {
            return this.json({ status: HttpStatusCode.BAD_REQUEST, content: { error: 'expected {"metric": string, "value": number}' } });
        }
        const metric: string = body.metric;
        const existing = await read.getPersistenceReader().readByAssociation(seriesAssoc(metric));
        const series: Series = existing.length > 0 ? { ...newSeries(), ...(existing[0] as object) } : newSeries();
        const z = Number(await getSetting(read, 'z_threshold')) || 4;
        const minResidual = Number(await getSetting(read, 'min_residual')) || 0;
        const absThreshold = typeof body.threshold === 'number' ? body.threshold : 0;
        const obs = observe(series, body.value, z, minResidual, absThreshold);
        await persis.updateByAssociation(seriesAssoc(metric), series as unknown as object, true);
        const idx = await read.getPersistenceReader().readByAssociation(INDEX_ASSOC);
        const metrics: string[] = idx.length > 0 && Array.isArray((idx[0] as any).metrics) ? (idx[0] as any).metrics : [];
        if (!metrics.includes(metric) && metrics.length < 200) {
            metrics.push(metric);
            await persis.updateByAssociation(INDEX_ASSOC, { metrics }, true);
        }
        let alerted = false;
        if (obs.alert) {
            const roomRef = typeof body.room_id === 'string' && body.room_id ? body.room_id : await getSetting(read, 'alert_room');
            const room = roomRef ? await resolveRoom(read, String(roomRef)) : undefined;
            if (room) { await sendMessage(modify, read, room, formatAlert(metric, body.value, obs)); alerted = true; }
        }
        return this.json({ status: HttpStatusCode.OK, content: { alert: obs.alert, alerted, warmup: obs.warmup, expected: obs.expected, residual: obs.residual, z: obs.z } });
    }
}
