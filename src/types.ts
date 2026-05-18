export type MessageMap = Record<string, { input: unknown; output: unknown }>;

export interface Envelope<T extends string = string, P = unknown> {
	__mv3mr: 1;
	type: T;
	payload: P;
}

export type SuccessReply<T> = { ok: true; data: T };
export type ErrorReply = { ok: false; error: { name: string; message: string; stack?: string } };
export type Reply<T> = SuccessReply<T> | ErrorReply;

export type Handler<M extends MessageMap, K extends keyof M> = (
	payload: M[K]["input"],
	sender: chrome.runtime.MessageSender,
) => M[K]["output"] | Promise<M[K]["output"]>;

export class MessageRouterError extends Error {
	public override readonly cause?: { name: string; message: string; stack?: string };
	constructor(message: string, cause?: ErrorReply["error"]) {
		super(message);
		this.name = "MessageRouterError";
		this.cause = cause;
	}
}
