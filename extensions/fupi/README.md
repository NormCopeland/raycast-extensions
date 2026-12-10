# Fupi

Shorten links with [Fupi](https://fupi.to) without leaving Raycast.

## Commands

- **Shorten Link**: a form for the destination, domain, an optional ending (the part after the slash) and a private note. Type the address and ending straight after the command name, or let it fill in from the selected text, the clipboard or the page open in your browser. The short link is copied when it is made.
- **Shorten Clipboard URL**: shortens the address on the clipboard and copies the short link. Give it a hotkey for one-step shortening.
- **Shorten Browser Tab**: shortens the page open in your browser. Needs the [Raycast browser extension](https://www.raycast.com/browser-extension).
- **Search Links**: search your links by ending, destination or note. Copy or paste a short link, open the destination or the link's page in Fupi, edit it, turn it off and on, delete it, show its QR code, or see who clicked.
- **Manage Domains**: see your short domains, add a custom domain such as `go.example.com`, copy the DNS records it needs, check its setup, and choose where its root address goes.

## Raycast AI

Mention `@fupi` in Raycast AI to work with your links in plain words, for example "shorten this page", "how many clicks did fupi.to/launch get this week?" or "turn off my launch link". Changing or deleting a link asks you to confirm first.

## Setup

1. Sign in at [app.fupi.to](https://app.fupi.to).
2. Open **API keys** and make a key. It starts with `lnk_live_` and is shown once.
3. Paste it into the extension's **API Key** preference.

API keys are part of Fupi's paid plan, as are custom endings, changing a link's destination, custom domains and click statistics.
