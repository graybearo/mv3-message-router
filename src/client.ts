import { makeEnvelope } from "./envelope";
import { MessageRouterError, type MessageMap, type Reply } from "./types";

export interface Client<M extends MessageMap> {
	send<K extends keyof M & string>(type: K, payload: M[K]["input"]): Promise<M[K]["output"]>;
	sendToTab<K extends keyof M & string>(
		tabId: number,
		type: K,
		payload: M[K]["input"],
	): Promise<M[K]["output"]>;
}

function unwrap<T>(reply: Reply<T>, type: string): T {
	if (reply.ok) return reply.data;
	throw new MessageRouterError(`[${type}] ${reply.error.message}`, reply.error);
}

export function createClient<M extends MessageMap>(): Client<M> {
	return {
		async send(type, payload) {
			const reply = (await chrome.runtime.sendMessage(makeEnvelope(type, payload))) as Reply<
				M[typeof type]["output"]
			>;
			return unwrap(reply, type);
		},
		async sendToTab(tabId, type, payload) {
			const reply = (await chrome.tabs.sendMessage(tabId, makeEnvelope(type, payload))) as Reply<
				M[typeof type]["output"]
			>;
			return unwrap(reply, type);
		},
	};
}
