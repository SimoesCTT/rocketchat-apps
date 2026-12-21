import type { IAppAccessors, IConfigurationExtend, ILogger } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiSecurity, ApiVisibility } from '@rocket.chat/apps-engine/definition/api';
import { WebhookEndpoint } from './endpoints/WebhookEndpoint';
import { App } from '@rocket.chat/apps-engine/definition/App';
import type { IAppInfo } from '@rocket.chat/apps-engine/definition/metadata';
import { SettingType } from '@rocket.chat/apps-engine/definition/settings';
import { RiemannCommand } from './commands/RiemannCommand';

export class RiemannApp extends App {
    constructor(info: IAppInfo, logger: ILogger, accessors: IAppAccessors) {
        super(info, logger, accessors);
    }
    public async extendConfiguration(configuration: IConfigurationExtend): Promise<void> {
        for (const setting of [
            { id: 'webhook_secret', type: SettingType.PASSWORD, packageValue: "", required: false, public: false, i18nLabel: 'riemann_webhook_secret_label', i18nDescription: 'riemann_webhook_secret_desc' },
            { id: 'alert_room', type: SettingType.STRING, packageValue: "", required: false, public: false, i18nLabel: 'riemann_alert_room_label', i18nDescription: 'riemann_alert_room_desc' },
            { id: 'z_threshold', type: SettingType.NUMBER, packageValue: 4, required: false, public: false, i18nLabel: 'riemann_z_threshold_label', i18nDescription: 'riemann_z_threshold_desc' },
            { id: 'min_residual', type: SettingType.NUMBER, packageValue: 0, required: false, public: false, i18nLabel: 'riemann_min_residual_label', i18nDescription: 'riemann_min_residual_desc' },
        ]) { await configuration.settings.provideSetting(setting); }
        await configuration.slashCommands.provideSlashCommand(new RiemannCommand());
        await configuration.api.provideApi({
            visibility: ApiVisibility.PUBLIC,
            security: ApiSecurity.UNSECURE, // secret header checked in the endpoint; disabled until set
            endpoints: [new WebhookEndpoint(this)],
        });
    }
}
