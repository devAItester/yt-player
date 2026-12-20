# Architecture

> Draft for the repository Wiki. Publish as Architecture when the Wiki repository is available.

## Overview

    GitHub Pages
      index.html / styles.css / connections.css / app.js
      privacy.html / terms.html
            |
            v
          Browser
      - Catalogue UI
      - localStorage (saved tracks and UI state: selection, expanded albums, search, scroll position)
      - Automatic YouTube IFrame API loader
      - Connection notice / Retry
            |
            v
      Official YouTube embedded player

## Static frontend

GitHub Pages serves the files directly. There is no application backend, database, build tool, or server-side proxy.

## Player lifecycle

1. The HTML immediately displays an in-flow connection notice with a spinner and "Checking YouTube availability…" before the deferred app script runs.
2. The app checks navigator.onLine.
3. If offline, it changes the notice to an offline error and waits for the browser online event.
4. If online, the app downloads https://www.youtube.com/iframe_api asynchronously.
5. The global onYouTubeIframeAPIReady callback creates YT.Player.
6. The onReady event marks the player ready and cues the selected video.
7. Audio does not start until a user selects a track or presses Play.
8. API download failures, timeouts, iframe readiness failures, and YouTube player errors are surfaced in a dismissible in-flow notice.
9. The online event retries connection when the player is not ready.

## Connection detection limits

navigator.onLine is only a browser network hint; it does not prove that YouTube is reachable. The app also detects API script errors/timeouts and waits for the iframe player's onReady event. Cross-origin iframe internals are not inspected.

## Compliance boundaries

- Keep the YouTube player visible and do not cover controls, branding, ads, or attribution.
- Do not extract, proxy, host, or separately expose YouTube media streams.
- Do not autoplay audio on page load.


## Retry feedback

When a user presses Retry, the connection notice remains visible. The Retry button is disabled and shows a spinner with "Connecting…". The notice text advances through network check, IFrame API download, and embedded-player initialisation. On success the notice disappears; on failure the error message and Retry action return. The loader is part of the notice in normal document flow and never covers the YouTube iframe.


## Album catalogue

Album records are bundled catalogue metadata and are rendered separately from the user's saved individual tracks. Each album has an ID, title, artist, year, source URL, and ordered track list. A track's YouTube video ID is optional: only verified IDs receive a direct YouTube link. Album metadata does not get flattened into the personal track queue, and the existing localStorage track schema remains unchanged.


## Restoring interface state

The browser stores the selected library item, selected album playlist position, expanded album IDs, search query, and page scroll position in a separate versioned localStorage entry. On startup, the app restores the interface and cues a previously selected playlist with `cuePlaylist`; it does not resume audio automatically. A direct user selection uses `loadPlaylist` and may begin playback.
