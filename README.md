# yt-player

A lightweight personal music catalogue hosted on GitHub Pages. It organises YouTube links in a browser-local library and plays them through the official, visible YouTube embedded player.

**Site:** https://devaitester.github.io/yt-player/

## First version

- Add tracks using a YouTube / YouTube Music URL or an 11-character video ID.
- Store titles, artist labels and video IDs in this browser's local storage.
- Search, select and remove tracks.
- Load the official YouTube IFrame Player API on request.
- No build process, package manager, backend, media hosting, or API key is required.

The initial library includes the track discussed during project setup, **I Have A Dream** (video ID: LxBbX9IdA2Y). Its artist field is intentionally blank until confirmed.

## Local preview

Run from the repository root with:

    python -m http.server 8000

Then open http://localhost:8000.

## Project rules

See AGENTS.md for architecture and contribution constraints. Release history is in CHANGELOG.md.

Canonical project documentation belongs in the GitHub Wiki:
https://github.com/devAItester/yt-player/wiki

Initial Wiki drafts are staged in docs/wiki/ because the connected GitHub integration cannot currently write to the separate Wiki repository.

## Playback boundary

yt-player does not download, extract, proxy, re-host, or separately serve YouTube audio/video. YouTube chooses playback quality and availability. This project is a catalogue and interface around the official embedded player, not an audio-stream extractor.
