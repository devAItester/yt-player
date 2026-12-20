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
      - localStorage
      - Automatic YouTube IFrame API loader
      - Connection notice / Retry
            |
            v
      Official YouTube embedded player

## Static frontend

GitHub Pages serves the files directly. There is no application backend, database, build tool, or server-side proxy.

## Player lifecycle

1. On page load, the app checks navigator.onLine.
2. If offline, it shows a connection notice and waits for the browser online event.
3. If online, the app downloads https://www.youtube.com/iframe_api asynchronously.
4. The global onYouTubeIframeAPIReady callback creates YT.Player.
5. The onReady event marks the player ready and cues the selected video.
6. Audio does not start until a user selects a track or presses Play.
7. API download failures, timeouts, iframe readiness failures, and YouTube player errors are surfaced in a dismissible in-flow notice.
8. The online event retries connection when the player is not ready.

## Connection detection limits

navigator.onLine is only a browser network hint; it does not prove that YouTube is reachable. The app also detects API script errors/timeouts and waits for the iframe player's onReady event. Cross-origin iframe internals are not inspected.

## Compliance boundaries

- Keep the YouTube player visible and do not cover controls, branding, ads, or attribution.
- Do not extract, proxy, host, or separately expose YouTube media streams.
- Do not autoplay audio on page load.


## Retry feedback

When a user presses Retry, the connection notice remains visible. The Retry button is disabled and shows a spinner with "Connecting…". The notice text advances through network check, IFrame API download, and embedded-player initialisation. On success the notice disappears; on failure the error message and Retry action return. The loader is part of the notice in normal document flow and never covers the YouTube iframe.
