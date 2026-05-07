import { Notice, Plugin } from "obsidian";
import { DEFAULT_SETTINGS, OdooContactsSettingTab, OdooContactsSettings } from "./settings";
import { runSync } from "./sync/sync";

export default class OdooContactsPlugin extends Plugin {
	settings: OdooContactsSettings;

	async onload() {
		await this.loadSettings();

		this.addRibbonIcon("contact", "Sync Odoo contacts", () => {
			runSync(this.app.vault, this.settings);
		});

		this.addCommand({
			id: "odoo-contacts-sync",
			name: "Sync Odoo contacts",
			callback: () => {
				runSync(this.app.vault, this.settings);
			},
		});

		this.addSettingTab(new OdooContactsSettingTab(this.app, this));

		this.registerAutoSync();
	}

	onunload() {}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<OdooContactsSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private registerAutoSync() {
		const minutes = this.settings.syncIntervalMinutes;
		if (minutes > 0) {
			this.registerInterval(
				window.setInterval(() => {
					runSync(this.app.vault, this.settings).catch((e: unknown) => {
						const msg = e instanceof Error ? e.message : String(e);
						new Notice(`Odoo Contacts: auto-sync error — ${msg}`, 8000);
					});
				}, minutes * 60 * 1000)
			);
		}
	}
}
