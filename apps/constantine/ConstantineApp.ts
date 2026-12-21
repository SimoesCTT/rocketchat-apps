import type { IAppAccessors, IConfigurationExtend, ILogger } from '@rocket.chat/apps-engine/definition/accessors';
import { ApiSecurity, ApiVisibility } from '@rocket.chat/apps-engine/definition/api';
import { WebhookEndpoint } from './endpoints/WebhookEndpoint';
import { App } from '@rocket.chat/apps-engine/definition/App';
import type { IAppInfo } from '@rocket.chat/apps-engine/definition/metadata';
import { SettingType } from '@rocket.chat/apps-engine/definition/settings';
import { ConstantineCommand } from './commands/ConstantineCommand';

export class ConstantineApp extends App {
    constructor(info: IAppInfo, logger: ILogger, accessors: IAppAccessors) {
        super(info, logger, accessors);
    }
    public async extendConfiguration(configuration: IConfigurationExtend): Promise<void> {
        for (const setting of [
            { id: 'webhook_secret', type: SettingType.PASSWORD, packageValue: "", required: false, public: false, i18nLabel: 'constantine_webhook_secret_label', i18nDescription: 'constantine_webhook_secret_desc' },
            { id: 'alert_room', type: SettingType.STRING, packageValue: "", required: false, public: false, i18nLabel: 'constantine_alert_room_label', i18nDescription: 'constantine_alert_room_desc' },
            { id: 'battery_low', type: SettingType.NUMBER, packageValue: 20, required: false, public: false, i18nLabel: 'constantine_battery_low_label', i18nDescription: 'constantine_battery_low_desc' },
        ]) { await configuration.settings.provideSetting(setting); }
        await configuration.slashCommands.provideSlashCommand(new ConstantineCommand());
        await configuration.api.provideApi({
            visibility: ApiVisibility.PUBLIC,
            security: ApiSecurity.UNSECURE, // secret header checked in the endpoint; disabled until set
            endpoints: [new WebhookEndpoint(this)],
        });
    }
}
