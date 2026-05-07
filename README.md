# Odoo Contacts — Obsidian Plugin

Sync contacts from a self-hosted [Odoo 18](https://www.odoo.com/) instance into your Obsidian vault as Markdown notes.

## Features

- Authenticates to Odoo via JSON-RPC using your username and password (credentials stored locally in the vault's `data.json` and never sent anywhere but your own Odoo server).
- Fetches all active `res.partner` records and writes each one as a Markdown note.
- Synced fields: name, company (as a wikilink), job title, email, phone, mobile, address, and website — all stored in YAML frontmatter for use in Dataview, Obsidian Properties, etc.
- Configurable sync folder (with autocomplete) and filename prefix (e.g. `[ODOO] John Doe.md`).
- **Merge strategy** — on re-sync, everything above the `# Notes` heading is replaced with fresh data; anything you write below it is preserved.
- Manual sync via command palette or ribbon icon, plus an optional auto-sync interval.
- Built-in **Test connection** button in settings.

## Note format

```
---
odoo_id: 42
last_synced: 2026-05-07T12:00:00.000Z
company: "[[ODOO] Acme Corp]]"
job_title: Sales Manager
email: john@example.com
phone: +1 234 567 890
address: "123 Main St, Springfield, United States"
website: https://example.com
---

# Notes

Your personal notes go here and are never overwritten by sync.
```

## Installation

### Manual

1. Run `npm install` then `npm run build` in the repo root.
2. Copy `main.js`, `manifest.json`, and `styles.css` to:
   ```
   <Vault>/.obsidian/plugins/odoo-contacts/
   ```
3. Reload Obsidian and enable **Odoo Contacts** under **Settings → Community plugins**.

## Configuration

Open **Settings → Odoo Contacts** and fill in:

| Setting | Description |
|---|---|
| Odoo URL | Base URL of your Odoo instance (e.g. `https://myodoo.com`) |
| Database name | Odoo database name shown on the login screen |
| Username | Your Odoo login email |
| Password | Your Odoo password (stored locally only) |
| Sync folder | Vault folder for contact notes — autocompletes existing folders |
| Note prefix | Prefix prepended to every filename (e.g. `[ODOO]`) |
| Auto-sync interval | Minutes between automatic syncs; `0` disables auto-sync |

Click **Test** to verify the connection before your first sync.

## Development

```bash
npm install       # install dependencies
npm run dev       # watch mode (recompiles on save)
npm run build     # production build with type-checking
npm run lint      # ESLint
```

## Releasing

1. Bump `version` in `manifest.json` and add an entry to `versions.json`.
2. Create a GitHub release tagged with the exact version number (no leading `v`).
3. Attach `main.js`, `manifest.json`, and `styles.css` as release assets.

## License

0-BSD
        "Buy Me a Coffee": "https://buymeacoffee.com",
        "GitHub Sponsor": "https://github.com/sponsors",
        "Patreon": "https://www.patreon.com/"
    }
}
```

## API Documentation

See https://docs.obsidian.md
