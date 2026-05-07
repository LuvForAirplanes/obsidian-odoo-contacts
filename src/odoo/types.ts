export interface OdooPartner {
	id: number;
	name: string;
	email: string | false;
	phone: string | false;
	mobile: string | false;
	street: string | false;
	city: string | false;
	country_id: [number, string] | false;
	website: string | false;
	parent_id: [number, string] | false;
	function: string | false;
}

export interface OdooRpcResponse<T> {
	jsonrpc: string;
	id: number | null;
	result?: T;
	error?: {
		code: number;
		message: string;
		data: { message: string };
	};
}

export interface OdooAuthResult {
	uid: number | false;
	session_id?: string;
}
