import { createRouter } from "mv3-message-router";
import type { Messages } from "./shared/messages";

const COUNT_KEY = "count";

async function readCount(): Promise<number> {
	const { [COUNT_KEY]: count = 0 } = await chrome.storage.local.get(COUNT_KEY);
	return count;
}

async function writeCount(next: number): Promise<number> {
	await chrome.storage.local.set({ [COUNT_KEY]: next });
	return next;
}

const router = createRouter<Messages>();

router.on("GET_COUNT", async () => {
	const count = await readCount();
	return { count };
});

router.on("INCREMENT", async ({ by, from }) => {
	const next = (await readCount()) + by;
	await writeCount(next);
	console.log(`[router] incremented by ${by} (from ${from}) → ${next}`);
	return { count: next };
});

router.on("RESET", async () => {
	const count = await writeCount(0);
	return { count };
});

router.listen();
