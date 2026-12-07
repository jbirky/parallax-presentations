# Security

_Last updated December 6, 2026_

This page says how the hosted service at parallax-presentations.com protects your presentations and your account: where your data is kept, what's encrypted, what isn't, and how to report a problem. What we collect and why is in the [privacy policy](/privacy).

**In short:** everything is encrypted in transit and at rest, and the keys to services you connect are encrypted again by Parallax itself. Presentations aren't end-to-end encrypted, because the server has to read them to draw, share and sync them. If your slides must never leave your own computer, use the [desktop app or run Parallax yourself](/#docs/guide/installation).

## Where your data is kept

| What | Where | How it's protected |
|---|---|---|
| Your presentations, their History, folders, datasets and settings | The database (Neon Postgres, on Amazon Web Services in the United States) | Encrypted at rest with AES-256 ([Neon](https://neon.com/docs/security/security-overview)) |
| Files you upload: pictures, video, PDFs, data and fonts | Cloudflare R2 storage | Encrypted at rest with AES-256 ([Cloudflare](https://developers.cloudflare.com/r2/reference/data-security/)) |
| Tokens and keys for GitHub, Zotero and Zenodo, your own DeepL or Google Translate keys, and live datasets' request headers | The database | Also encrypted by Parallax with AES-256-GCM, with a key kept apart from the database, so a copy of the database alone can't read them |
| AI access tokens and AI collaborator links | The database | Stored only as hashes: we can check one, but we can't read it back |
| Sign-in codes and sessions | The database | Parallax has no passwords. Email sign-in codes are stored only as hashes and expire after 10 minutes; sessions end after 30 days |
| Card details | Stripe | Never reach Parallax |
| Backups | A separate server Parallax controls | Encrypted before they leave, to a key that's kept off every server |

## In transit

The site is served over HTTPS only. Cloudflare sits in front of it, as it does for many sites: your connection is encrypted to Cloudflare, and from Cloudflare to our server through an encrypted tunnel. The server's firewall takes no web traffic directly: the site is reached only through that tunnel.

## What this protects, and what it doesn't

Encryption at rest protects your data if the disks or a copy of them were lost or stolen. Parallax's own encryption of connected-service keys protects them even if someone got a copy of the database.

Neither keeps your presentations from the server itself. To show a slide, sync edits between people, serve a share link, draw a picture of a slide for an AI app or refresh a live dataset, the server has to read the presentation. Only Parallax's operator can reach the servers and the database, and we don't look at your presentations except to fix a problem you've asked about, or when the law requires it.

For work that mustn't leave your computer, such as unpublished results under embargo, the desktop app and a self-hosted server keep everything where you run them. Neither needs an account, and neither sends your presentations to us.

## Accounts and access

- Parallax has no passwords of its own. You sign in with Google or GitHub, which never show us your password there, or with a code emailed to you, which is stored only as a hash and expires after 10 minutes.
- Sign-in attempts are rate-limited, and requests for email codes pass a bot check (Cloudflare Turnstile) first.
- An AI access token or collaborator link can be revoked at any time under AI access in your account menu, and a version of the presentation is saved before each AI session, so its changes can be undone.
- Community plugins run in a sandbox, apart from the editor, and can reach only the sites their gallery listing names. Each version is reviewed before it's published.

## Reporting a security problem

If you find a vulnerability, email support@parallax-presentations.com with "Security" in the subject, what you found and how to reproduce it. We'll reply within a few days and keep you posted until it's fixed. Please give us a reasonable time to fix it before you make it public, and don't access, change or delete other people's data while testing. There's no paid bug bounty, but we're glad to credit you.

Our [security.txt](/.well-known/security.txt) says the same, in the standard form.

## If something goes wrong

If a breach affects your data, we'll tell you what happened, what it affected and what we're doing about it.
