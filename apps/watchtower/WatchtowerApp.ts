import type { IAppAccessors, IConfigurationExtend, ILogger } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiSecurity, ApiVisibility } from '@rocket.chat/apps-engine/definition/api';
import { WebhookEndpoint } from './endpoints/WebhookEndpoint';
import { App } from '@rocket.chat/apps-engine/definition/App';
import type { IAppInfo } from '@rocket.chat/apps-engine/definition/metadata';
import { SettingType } from '@rocket.chat/apps-engine/definition/settings';
import { WatchtowerCommand } from './commands/WatchtowerCommand';

export class WatchtowerApp extends App {
    constructor(info: IAppInfo, logger: ILogger, accessors: IAppAccessors) {
        super(info, logger, accessors);
    }
    public async extendConfiguration(configuration: IConfigurationExtend): Promise<void> {
        for (const setting of [
            { id: 'webhook_secret', type: SettingType.PASSWORD, packageValue: "", required: false, public: false, i18nLabel: 'watchtower_webhook_secret_label', i18nDescription: 'watchtower_webhook_secret_desc' },
            { id: 'alert_room', type: SettingType.STRING, packageValue: "", required: false, public: false, i18nLabel: 'watchtower_alert_room_label', i18nDescription: 'watchtower_alert_room_desc' },
            { id: 'disk_threshold', type: SettingType.NUMBER, packageValue: 90, required: false, public: false, i18nLabel: 'watchtower_disk_threshold_label', i18nDescription: 'watchtower_disk_threshold_desc' },
            { id: 'memory_threshold', type: SettingType.NUMBER, packageValue: 90, required: false, public: false, i18nLabel: 'watchtower_memory_threshold_label', i18nDescription: 'watchtower_memory_threshold_desc' },
            { id: 'load_threshold', type: SettingType.NUMBER, packageValue: 8, required: false, public: false, i18nLabel: 'watchtower_load_threshold_label', i18nDescription: 'watchtower_load_threshold_desc' },
        ]) { await configuration.settings.provideSetting(setting); }
        await configuration.slashCommands.provideSlashCommand(new WatchtowerCommand());
        await configuration.api.provideApi({
            visibility: ApiVisibility.PUBLIC,
            security: ApiSecurity.UNSECURE, // secret header checked in the endpoint; disabled until set
            endpoints: [new WebhookEndpoint(this)],
        });
    }
}
