import { Notice, Vault } from "obsidian";
import { OdooClient } from "../odoo/client";
import { OdooContactsSettings } from "../settings";
import { buildNotePath, formatContactNote, mergeNoteContent } from "./noteFormatter";

async function ensureFolder(vault: Vault, folderPath: string): Promise<void> {
	if (!folderPath) return;
	const existing = vault.getAbstractFileByPath(folderPath);
	if (!existing) {
		await vault.createFolder(folderPath);
	}
}

export async function runSync(vault: Vault, settings: OdooContactsSettings): Promise<void> {
	const { odooUrl, odooDb, username, password, syncFolder, notePrefix } = settings;

	if (!odooUrl || !odooDb || !username || !password) {
		new Notice("Odoo Contacts: please fill in all connection settings before syncing.", 6000);
		return;
	}

	new Notice("Odoo Contacts: starting sync…");

	const client = new OdooClient(odooUrl, odooDb);

	try {
		await client.authenticate(username, password);
	} catch (e: unknown) {
		const msg = e instanceof Error ? e.message : String(e);
		new Notice(`Odoo Contacts: authentication failed — ${msg}`, 8000);
		return;
	}

	let contacts;
	try {
		contacts = await client.fetchContacts();
	} catch (e: unknown) {
		const msg = e instanceof Error ? e.message : String(e);
		new Notice(`Odoo Contacts: failed to fetch contacts — ${msg}`, 8000);
		return;
	}

	await ensureFolder(vault, syncFolder);

	const lastSynced = new Date().toISOString();
	let created = 0;
	let updated = 0;

	for (const contact of contacts) {
		// Skip records with no usable name (can occur with system/archived Odoo records)
		if (!contact.name || typeof contact.name !== "string") continue;
		// Skip entries where the name contains '<' — these are raw email addresses, not real contacts
		if (contact.name.includes("<")) continue;
		const notePath = buildNotePath(syncFolder, notePrefix, contact.name);
		const newSyncedSection = formatContactNote(contact, lastSynced, notePrefix);

		const existingFile = vault.getAbstractFileByPath(notePath);
		if (existingFile) {
			const existingContent = await vault.adapter.read(notePath);
			const merged = mergeNoteContent(existingContent, newSyncedSection);
			await vault.adapter.write(notePath, merged);
			updated++;
		} else {
			await vault.create(notePath, newSyncedSection + "\n");
			created++;
		}
	}

	new Notice(
		`Odoo Contacts: sync complete — ${created} created, ${updated} updated (${contacts.length} total).`
	);
}
