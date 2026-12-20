# Roadmap

> Draft for the GitHub Wiki. Publish as the Wiki page named Roadmap.

## Phase 1 — Personal catalogue MVP

- [x] Static GitHub Pages shell.
- [x] Add and remove tracks by YouTube URL or video ID.
- [x] Browser-local persistence and search.
- [x] Visible YouTube player integration.
- [x] Privacy and terms pages.

## Phase 2 — Catalogue usability

- [ ] Edit title and artist after adding a track.
- [ ] User-created playlists and playlist ordering.
- [ ] Import/export library as JSON.
- [ ] Optional artwork and metadata entry.
- [ ] Better unavailable, loading, and empty states.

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
