import { createClient } from "mv3-message-router";
import type { Messages } from "./shared/messages";

const client = createClient<Messages>();

const button = document.createElement("button");
button.textContent = "+1 from page";
Object.assign(button.style, {
	position: "fixed",
	bottom: "16px",
	right: "16px",
	zIndex: "2147483647",
	padding: "8px 14px",
	background: "#111",
	color: "#fff",
	border: "1px solid #333",
	borderRadius: "6px",
	font: "12px system-ui, sans-serif",
	cursor: "pointer",
	boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
});

button.addEventListener("click", async () => {
	const { count } = await client.send("INCREMENT", { by: 1, from: "content" });
	button.textContent = `+1 from page (${count})`;
});

document.body.appendChild(button);
