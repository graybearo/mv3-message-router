import { createClient } from "mv3-message-router";
import type { Messages } from "../shared/messages";

const client = createClient<Messages>();

const $count = document.getElementById("count") as HTMLOutputElement;
const $inc = document.getElementById("inc") as HTMLButtonElement;
const $inc5 = document.getElementById("inc-5") as HTMLButtonElement;
const $reset = document.getElementById("reset") as HTMLButtonElement;

function render(count: number) {
	$count.textContent = String(count);
}

async function refresh() {
	const { count } = await client.send("GET_COUNT", undefined);
	render(count);
}

$inc.addEventListener("click", async () => {
	const { count } = await client.send("INCREMENT", { by: 1, from: "popup" });
	render(count);
});

$inc5.addEventListener("click", async () => {
	const { count } = await client.send("INCREMENT", { by: 5, from: "popup" });
	render(count);
});

$reset.addEventListener("click", async () => {
	const { count } = await client.send("RESET", undefined);
	render(count);
});

chrome.storage.onChanged.addListener((changes) => {
	if ("count" in changes && typeof changes.count?.newValue === "number") {
		render(changes.count.newValue);
	}
});

void refresh();
