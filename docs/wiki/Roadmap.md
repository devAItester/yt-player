# Roadmap

> Draft for the repository Wiki. Publish as Roadmap when the Wiki repository is available.

## Phase 1 — Personal catalogue MVP

- [x] Static GitHub Pages shell.
- [x] Add/remove tracks by YouTube URL or video ID.
- [x] Browser-local persistence and search.
- [x] Visible YouTube player integration.
- [x] Automatic background connection to the YouTube IFrame Player API.
- [x] No-autoplay playback policy.
- [x] Offline/API failure notification with retry.
- [x] Privacy and terms pages.

## Phase 2 — Catalogue usability

- [ ] Edit title and artist after adding a track.
- [ ] User-created playlists and playlist ordering.
- [ ] Import/export library as JSON.
- [x] First-class album cards with ordered tracklists and source links.\n- [ ] Optional album artwork and richer metadata entry.
- [ ] Better queue navigation and track details.

## Phase 3 — Optional YouTube metadata

Consider YouTube Data API integration for search, title, channel and thumbnail metadata only after reviewing API quota, current policies, key restrictions, consent and privacy requirements. Restrict any browser API key to the deployed origin. Never commit an unrestricted key.

## Phase 4 — Quality of life

- [ ] PWA/offline shell for catalogue browsing (not offline YouTube playback).
- [ ] Keyboard shortcuts and accessibility improvements.
- [ ] Exportable backups and restore.
- [ ] Mobile layout refinements.

## Non-goals

- Extracting YouTube audio streams.
- Bypassing the YouTube player, ads, account requirements, or regional restrictions.
- Promising a fixed bitrate or lossless playback.
