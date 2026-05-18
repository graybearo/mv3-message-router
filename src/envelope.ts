import type { Envelope } from "./types";

export function isEnvelope(value: unknown): value is Envelope {
	return (
		typeof value === "object" &&
		value !== null &&
		(value as { __mv3mr?: unknown }).__mv3mr === 1 &&
		typeof (value as { type?: unknown }).type === "string"
	);
}

export function makeEnvelope<T extends string, P>(type: T, payload: P): Envelope<T, P> {
	return { __mv3mr: 1, type, payload };
}

export function serializeError(err: unknown): { name: string; message: string; stack?: string } {
	if (err instanceof Error) {
		return { name: err.name, message: err.message, stack: err.stack };
	}
	if (typeof err === "string") return { name: "Error", message: err };
	try {
		return { name: "Error", message: JSON.stringify(err) };
	} catch {
		return { name: "Error", message: String(err) };
	}
}
