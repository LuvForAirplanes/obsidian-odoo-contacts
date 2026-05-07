import { requestUrl } from "obsidian";
import { OdooAuthResult, OdooPartner, OdooRpcResponse } from "./types";

const CONTACT_FIELDS: (keyof OdooPartner)[] = [
	"id",
	"name",
	"email",
	"phone",
	"mobile",
	"street",
	"city",
	"country_id",
	"website",
	"parent_id",
	"function",
];

export class OdooClient {
	private readonly url: string;
	private readonly db: string;
	private sessionId: string | null = null;

	constructor(url: string, db: string) {
		if (!url) throw new Error("Odoo URL is required");
		if (!db) throw new Error("Odoo database name is required");
		this.url = url.replace(/\/$/, "");
		this.db = db;
	}

	async authenticate(login: string, password: string): Promise<number> {
		if (!login) throw new Error("Username is required");
		if (!password) throw new Error("Password is required");

		const response = await requestUrl({
			url: `${this.url}/web/session/authenticate`,
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				jsonrpc: "2.0",
				method: "call",
				id: 1,
				params: { db: this.db, login, password },
			}),
		});

		const data = response.json as OdooRpcResponse<OdooAuthResult>;

		if (data.error) {
			throw new Error(data.error.data?.message ?? data.error.message);
		}

		const uid = data.result?.uid;
		if (!uid) {
			throw new Error("Invalid credentials");
		}

		// Extract Set-Cookie session_id for subsequent requests
		const setCookie = response.headers["set-cookie"] ?? "";
		const match = /session_id=([^;]+)/.exec(setCookie);
		if (match) {
			this.sessionId = match[1] ?? null;
		}

		return uid;
	}

	async fetchContacts(): Promise<OdooPartner[]> {
		if (!this.sessionId) {
			throw new Error("Not authenticated. Call authenticate() first.");
		}

		const response = await requestUrl({
			url: `${this.url}/web/dataset/call_kw`,
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Cookie: `session_id=${this.sessionId}`,
			},
			body: JSON.stringify({
				jsonrpc: "2.0",
				method: "call",
				id: 2,
				params: {
					model: "res.partner",
					method: "search_read",
					args: [[["active", "=", true]]],
					kwargs: {
						fields: CONTACT_FIELDS,
						limit: 0,
					},
				},
			}),
		});

		const data = response.json as OdooRpcResponse<OdooPartner[]>;

		if (data.error) {
			throw new Error(data.error.data?.message ?? data.error.message);
		}

		if (!Array.isArray(data.result)) {
			throw new Error("Unexpected response from Odoo: result is not an array");
		}

		return data.result;
	}
}
