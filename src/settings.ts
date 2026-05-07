import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import OdooContactsPlugin from "./main";
import { FolderSuggest } from "./ui/FolderSuggest";

export interface OdooContactsSettings {
	odooUrl: string;
	odooDb: string;
	username: string;
	password: string;
	syncFolder: string;
	notePrefix: string;
	syncIntervalMinutes: number;
}

export const DEFAULT_SETTINGS: OdooContactsSettings = {
	odooUrl: "",
	odooDb: "",
	username: "",
	password: "",
	syncFolder: "Contacts",
	notePrefix: "[ODOO]",
	syncIntervalMinutes: 0,
};

export class OdooContactsSettingTab extends PluginSettingTab {
	plugin: OdooContactsPlugin;

	constructor(app: App, plugin: OdooContactsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl("h2", { text: "Odoo connection" });

		new Setting(containerEl)
			.setName("Odoo URL")
			.setDesc("Base URL of your Odoo instance (e.g. https://myodoo.com)")
			.addText((text) =>
				text
					.setPlaceholder("https://myodoo.com")
					.setValue(this.plugin.settings.odooUrl)
					.onChange(async (value) => {
						this.plugin.settings.odooUrl = value.replace(/\/$/, "");
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Database name")
			.setDesc("Odoo database name (visible on the login screen)")
			.addText((text) =>
				text
					.setPlaceholder("mydb")
					.setValue(this.plugin.settings.odooDb)
					.onChange(async (value) => {
						this.plugin.settings.odooDb = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Username")
			.setDesc("Your Odoo login email")
			.addText((text) =>
				text
					.setPlaceholder("user@example.com")
					.setValue(this.plugin.settings.username)
					.onChange(async (value) => {
						this.plugin.settings.username = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Password")
			.setDesc(
				"Your Odoo password. Stored locally in the vault's data.json and only sent to your Odoo server."
			)
			.addText((text) => {
				text
					.setPlaceholder("••••••••")
					.setValue(this.plugin.settings.password)
					.onChange(async (value) => {
						this.plugin.settings.password = value;
						await this.plugin.saveSettings();
					});
				text.inputEl.type = "password";
			});

		containerEl.createEl("h2", { text: "Sync options" });

		new Setting(containerEl)
			.setName("Sync folder")
			.setDesc("Vault folder where contact notes will be saved (created if it doesn't exist)")
			.addText((text) => {
				new FolderSuggest(this.app, text.inputEl);
				text
					.setPlaceholder("Contacts")
					.setValue(this.plugin.settings.syncFolder)
					.onChange(async (value) => {
						this.plugin.settings.syncFolder = value.replace(/\/$/, "");
						await this.plugin.saveSettings();
					});
			});

		new Setting(containerEl)
			.setName("Note prefix")
			.setDesc(
				"Prefix added to the start of each note filename (e.g. [ODOO] → [ODOO] John Doe.md). Leave empty for no prefix."
			)
			.addText((text) =>
				text
					.setPlaceholder("[ODOO]")
					.setValue(this.plugin.settings.notePrefix)
					.onChange(async (value) => {
						this.plugin.settings.notePrefix = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Auto-sync interval (minutes)")
			.setDesc(
				"Automatically sync contacts every N minutes. Set to 0 to disable auto-sync. Requires plugin reload to take effect."
			)
			.addText((text) =>
				text
					.setPlaceholder("0")
					.setValue(String(this.plugin.settings.syncIntervalMinutes))
					.onChange(async (value) => {
						const parsed = parseInt(value, 10);
						this.plugin.settings.syncIntervalMinutes = isNaN(parsed) || parsed < 0 ? 0 : parsed;
						await this.plugin.saveSettings();
					})
			);

		containerEl.createEl("h2", { text: "Actions" });

		new Setting(containerEl)
			.setName("Test connection")
			.setDesc("Verify that the credentials above work")
			.addButton((btn) =>
				btn
					.setButtonText("Test")
					.setCta()
					.onClick(async () => {
						btn.setButtonText("Testing…");
						btn.setDisabled(true);
						try {
							const { OdooClient } = await import("./odoo/client");
							const client = new OdooClient(
								this.plugin.settings.odooUrl,
								this.plugin.settings.odooDb
							);
							const uid = await client.authenticate(
								this.plugin.settings.username,
								this.plugin.settings.password
							);
							new Notice(`Connected successfully (uid: ${uid})`);
						} catch (e: unknown) {
							const msg = e instanceof Error ? e.message : String(e);
							new Notice(`Connection failed: ${msg}`, 8000);
						} finally {
							btn.setButtonText("Test");
							btn.setDisabled(false);
						}
					})
			);
	}
}
