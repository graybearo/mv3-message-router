# mv3-message-router — demo extension

A minimal Manifest V3 Chrome extension that exercises typed messaging
across three contexts:

- **Popup** → service worker → updates a counter.
- **Content script** (a button injected into any `https://` page) → service
  worker → updates the same counter.
- **Service worker** holds the typed handlers — one `Messages` interface,
  end-to-end typing on every send.

## Run it

```bash
pnpm install
pnpm build
```

Then in Chrome:

1. Open `chrome://extensions/`
2. Toggle **Developer mode** on
3. Click **Load unpacked**
4. Select `example/dist/`
5. Click the extension icon to open the popup, and visit any `https://`
   site to see the injected button.

## What to look at

- [src/shared/messages.ts](src/shared/messages.ts) — the single source of
  truth for message types.
- [src/background.ts](src/background.ts) — `createRouter<Messages>()` plus
  three typed handlers.
- [src/popup/main.ts](src/popup/main.ts) — `createClient<Messages>()` and
  fully typed `client.send(...)` calls.
- [src/content.ts](src/content.ts) — same client API, this time from a
  content script.

Try changing a field name in `messages.ts` — every send/handler site that
touches it will fail typechecking. That's the value.
