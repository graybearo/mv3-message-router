import { isEnvelope, serializeError } from "./envelope";
import type { Handler, MessageMap, Reply } from "./types";

export interface Router<M extends MessageMap> {
	on<K extends keyof M & string>(type: K, handler: Handler<M, K>): () => void;
	off<K extends keyof M & string>(type: K): void;
	listen(): () => void;
}

export function createRouter<M extends MessageMap>(): Router<M> {
	const handlers = new Map<string, Handler<M, keyof M>>();
	let detach: (() => void) | null = null;

	const onMessage = (
		message: unknown,
		sender: chrome.runtime.MessageSender,
		sendResponse: (reply: Reply<unknown>) => void,
	): boolean => {
		if (!isEnvelope(message)) return false;
		const handler = handlers.get(message.type);
		if (!handler) return false;

		Promise.resolve()
			.then(() => handler(message.payload as M[keyof M]["input"], sender))
			.then((data) => sendResponse({ ok: true, data }))
			.catch((err) => sendResponse({ ok: false, error: serializeError(err) }));

		return true;
	};

	return {
		on(type, handler) {
			handlers.set(type, handler as unknown as Handler<M, keyof M>);
			return () => handlers.delete(type);
		},
		off(type) {
			handlers.delete(type);
		},
		listen() {
			if (detach) return detach;
			chrome.runtime.onMessage.addListener(onMessage);
			detach = () => {
				chrome.runtime.onMessage.removeListener(onMessage);
				detach = null;
			};
			return detach;
		},
	};
}
