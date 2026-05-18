import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
	manifest_version: 3,
	name: "mv3-message-router example",
	version: "0.0.1",
	description: "Demo showing typed message passing between popup, service worker, and content script.",
	action: {
		default_popup: "src/popup/index.html",
		default_title: "mv3-message-router demo",
	},
	background: {
		service_worker: "src/background.ts",
		type: "module",
	},
	content_scripts: [
		{
			matches: ["https://*/*"],
			js: ["src/content.ts"],
			run_at: "document_idle",
		},
	],
	permissions: ["storage"],
});
