import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "./client";
import { createRouter } from "./router";

type Messages = {
	PING: { input: { n: number }; output: { pong: number } };
	BOOM: { input: void; output: never };
};

describe("mv3-message-router", () => {
	let listener:
		| ((
				msg: unknown,
				sender: chrome.runtime.MessageSender,
				sendResponse: (reply: unknown) => void,
		  ) => boolean | undefined)
		| null = null;

	beforeEach(() => {
		listener = null;
		globalThis.chrome = {
			runtime: {
				onMessage: {
					addListener: vi.fn((l) => {
						listener = l;
					}),
					removeListener: vi.fn(() => {
						listener = null;
					}),
				},
				sendMessage: vi.fn((msg) => {
					return new Promise((resolve) => {
						listener?.(msg, {} as chrome.runtime.MessageSender, resolve);
					});
				}),
			},
		} as unknown as typeof chrome;
	});

	it("routes typed messages end-to-end", async () => {
		const router = createRouter<Messages>();
		router.on("PING", async ({ n }) => ({ pong: n + 1 }));
		router.listen();

		const client = createClient<Messages>();
		const reply = await client.send("PING", { n: 41 });
		expect(reply).toEqual({ pong: 42 });
	});

	it("propagates handler errors to the caller", async () => {
		const router = createRouter<Messages>();
		router.on("BOOM", async () => {
			throw new Error("kaboom");
		});
		router.listen();

		const client = createClient<Messages>();
		await expect(client.send("BOOM", undefined as never)).rejects.toThrow(/kaboom/);
	});

	it("ignores non-router messages so other listeners still work", () => {
		const router = createRouter<Messages>();
		router.on("PING", async () => ({ pong: 0 }));
		router.listen();

		const result = listener?.({ random: "thing" }, {} as chrome.runtime.MessageSender, () => {});
		expect(result).toBeFalsy();
	});
});
