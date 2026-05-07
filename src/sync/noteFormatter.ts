import { OdooPartner } from "../odoo/types";

export const SYNC_BOUNDARY = "# Notes";

function escapeYaml(value: unknown): string {
	// Normalize to string — Odoo can return false for any field
	const str = value != null && value !== false ? String(value) : "";
	// Wrap in double quotes if the value contains special YAML characters
	if (/[:#\[\]{},|>&*!'"\\%@`]/.test(str) || str.includes("\n")) {
		return `"${str.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
	}
	return str;
}

function yamlProp(key: string, value: unknown): string {
	const str = value != null && value !== false ? String(value) : "";
	if (!str) return "";
	return `${key}: ${escapeYaml(str)}\n`;
}

export function formatContactNote(contact: OdooPartner, lastSynced: string, notePrefix: string): string {
	// parent_id[1] and country_id[1] can be false at runtime despite the type
	const companyName = contact.parent_id && contact.parent_id[1] ? String(contact.parent_id[1]) : "";
	const countryName = contact.country_id && contact.country_id[1] ? String(contact.country_id[1]) : "";

	const addressParts = [contact.street, contact.city, countryName].filter(Boolean);
	const address = addressParts.join(", ");

	const prefix = notePrefix.trim();
	const companyLink = companyName
		? (prefix ? `${prefix} ${companyName}` : companyName)
		: "";

	let frontmatter = "---\n";
	frontmatter += `odoo_id: ${contact.id}\n`;
	frontmatter += `last_synced: ${escapeYaml(lastSynced)}\n`;
	if (companyLink) frontmatter += `company: "[[${companyLink}]]"\n`;
	frontmatter += yamlProp("job_title", contact.function);
	frontmatter += yamlProp("email", contact.email);
	frontmatter += yamlProp("phone", contact.phone);
	frontmatter += yamlProp("mobile", contact.mobile);
	frontmatter += yamlProp("address", address);
	frontmatter += yamlProp("website", contact.website);
	frontmatter += "---\n";

	return frontmatter + "\n" + SYNC_BOUNDARY + "\n";
}

export function buildNotePath(syncFolder: string, notePrefix: string, contactName: string): string {
	const sanitized = String(contactName).replace(/[\\/:*?"<>|]/g, "-").trim();
	const prefix = notePrefix.trim();
	const filename = prefix ? `${prefix} ${sanitized}.md` : `${sanitized}.md`;
	return syncFolder ? `${syncFolder}/${filename}` : filename;
}

export function mergeNoteContent(existingContent: string, newSyncedSection: string): string {
	const boundaryIndex = existingContent.indexOf(SYNC_BOUNDARY);
	if (boundaryIndex === -1) {
		// No boundary found — replace entirely but append the existing content as user notes
		return newSyncedSection + "\n" + existingContent;
	}
	// Preserve everything after the boundary line (including a trailing newline)
	const afterBoundary = existingContent.slice(boundaryIndex + SYNC_BOUNDARY.length);
	return newSyncedSection + afterBoundary;
}
