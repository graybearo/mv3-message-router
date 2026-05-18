# mv3-message-router

> **Chrome extension message router** for **Manifest V3 (MV3)** — a type-safe
> wrapper over `chrome.runtime.sendMessage` connecting your service worker,
> popup, options page, and content scripts. Declare messages once, get
> end-to-end typing everywhere. Zero dependencies.

<p>
  <a href="https://www.npmjs.com/package/mv3-message-router"><img src="https://img.shields.io/npm/v/mv3-message-router.svg?color=blue" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/mv3-message-router"><img src="https://img.shields.io/npm/dm/mv3-message-router.svg" alt="downloads"></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/mv3-message-router.svg" alt="MIT"></a>
</p>

Type-safe message passing for **Chrome / Edge / Firefox MV3 extensions**.
Declare your messages once; get end-to-end typing on both `send` and `on`
sides. Zero runtime dependencies.

```ts
interface Messages {
  GET_USER: { input: { id: string }; output: { name: string } };
  SAVE_NOTE: { input: { text: string }; output: { ok: boolean } };
}

// service worker
const router = createRouter<Messages>();
router.on("GET_USER", async ({ id }) => ({ name: await db.lookup(id) }));
router.listen();

// popup / content script
const client = createClient<Messages>();
const user = await client.send("GET_USER", { id: "42" }); // typed: { name: string }
```

## Why

Vanilla `chrome.runtime.sendMessage` is untyped, returns `unknown`, and the
"return `true` for async response" footgun catches everyone. This package
wraps that protocol behind a small typed API, normalizes error propagation,
and doesn't fight other listeners on the same channel.

## Install

```bash
pnpm add mv3-message-router
# or: npm i mv3-message-router
# or: yarn add mv3-message-router
```

## Usage

### 1. Declare your message contract

```ts
// src/shared/messages.ts
export interface Messages {
  GET_USER: { input: { id: string }; output: { name: string; email: string } };
  SAVE_NOTE: { input: { text: string }; output: { ok: boolean } };
  CLOSE_TAB: { input: void; output: void };
}
```

### 2. In the service worker — register handlers

```ts
import { createRouter } from "mv3-message-router";
import type { Messages } from "./shared/messages";

const router = createRouter<Messages>();

router.on("GET_USER", async ({ id }, sender) => {
  return { name: "Ada", email: "ada@example.com" };
});

router.on("SAVE_NOTE", async ({ text }) => {
  await chrome.storage.local.set({ note: text });
  return { ok: true };
});

router.listen();
```

### 3. From popup / content / options — send typed messages

```ts
import { createClient } from "mv3-message-router";
import type { Messages } from "./shared/messages";

const client = createClient<Messages>();

const user = await client.send("GET_USER", { id: "42" });
//    ^? { name: string; email: string }

await client.sendToTab(tabId, "CLOSE_TAB", undefined);
```

### Error handling

Handler exceptions are serialized and re-thrown on the caller as
`MessageRouterError`, with the original `name`, `message`, and `stack`
preserved on `.cause`:

```ts
import { MessageRouterError } from "mv3-message-router";

try {
  await client.send("SAVE_NOTE", { text: "..." });
} catch (e) {
  if (e instanceof MessageRouterError) {
    console.error(e.cause?.stack);
  }
}
```

## API

### `createRouter<M>() → Router<M>`

- `router.on(type, handler)` — register a handler. Returns an unsubscribe fn.
- `router.off(type)` — remove a handler.
- `router.listen()` — attach to `chrome.runtime.onMessage`. Returns a detach fn.

Handlers receive `(payload, sender)` and may return a value or a Promise.

### `createClient<M>() → Client<M>`

- `client.send(type, payload)` — round-trip to the SW. Returns the typed output.
- `client.sendToTab(tabId, type, payload)` — round-trip to a content script.

### `MessageRouterError`

Thrown on the caller when a handler rejects. Original error info on `.cause`.

## Plays well with other listeners

The router only handles messages it sent (envelopes are tagged with an
internal marker). Messages from third-party libraries pass straight through
to your other `chrome.runtime.onMessage` listeners.

## Demo extension

A runnable demo lives in [`example/`](example/). It loads as an unpacked
Chrome extension that exercises typed messaging across three contexts:
popup → service worker, and content script → service worker, sharing a
single counter.

```bash
cd example
pnpm install
pnpm build
# then load example/dist/ via chrome://extensions → "Load unpacked"
```

See [`example/README.md`](example/README.md) for full instructions.

## Related packages

Part of a small **MV3 toolkit** for Chrome / Edge / Firefox extensions by
[@graybearo](https://github.com/graybearo):

- [`mv3-keepalive`](https://github.com/graybearo/mv3-keepalive) — service-worker keepalive + durable `chrome.alarms`
- [`mv3-content-bridge`](https://github.com/graybearo/mv3-content-bridge) — content-script ↔ page-context typed bridge
- [`mv3-storage`](https://github.com/graybearo/mv3-storage) — typed `chrome.storage` wrapper
- [`mv3-wait-for-element`](https://github.com/graybearo/mv3-wait-for-element) — MutationObserver-backed `waitForElement` for content scripts
- [`chrome-extension-vite-react`](https://github.com/graybearo/chrome-extension-vite-react) — MV3 starter (Vite + React + TS) that uses this package
- [`chrome-extension-vite-svelte`](https://github.com/graybearo/chrome-extension-vite-svelte) — MV3 starter (Vite + Svelte + TS)
- [`chrome-extension-webpack-react`](https://github.com/graybearo/chrome-extension-webpack-react) — MV3 starter (webpack + React + TS)
- [`chrome-extension-side-panel`](https://github.com/graybearo/chrome-extension-side-panel) — Side Panel API starter (Chrome 114+)
- [`webpack-ext-reloader-next`](https://github.com/graybearo/webpack-ext-reloader-next) — auto-reload for webpack-based MV3 extensions
- [`awesome-mv3`](https://github.com/graybearo/awesome-mv3) — curated list of MV3 tools, libraries, and resources

## License

MIT — see [LICENSE](LICENSE).
