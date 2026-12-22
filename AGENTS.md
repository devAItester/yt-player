# Agent instructions

## Project purpose
Build a lightweight personal music catalogue and listening interface hosted as a static GitHub Pages site. Playback is provided by the official YouTube embedded player.

## Architecture constraints
- Keep the project static: HTML, CSS and browser JavaScript. GitHub Pages is the host; do not introduce a server requirement for core features.
- Use the official YouTube IFrame Player API for playback. The embedded player must remain visible and retain YouTube controls and branding.
- Never extract, proxy, download, re-host, or separately expose YouTube audio/video streams. Do not add yt-dlp, direct media URLs, unofficial player clients, or a backend stream relay.
- Do not claim that the app controls or guarantees YouTube audio bitrate or quality. YouTube chooses playback quality.
- Load the official YouTube IFrame Player API automatically in the background when the page opens.
- Loading or cueing the player must never start audio. Playback starts only after a user selects a track or presses Play.
- Show a non-overlay connection notice with Retry when the browser is offline, the API script fails or times out, or the iframe player does not become ready. Listen for online/offline events and retry after connectivity returns.
- Do not add Google account credentials, cookies, or tokens to this project.

## YouTube and privacy
- Do not obscure player controls, branding, ads, or attribution.
- Keep the player visible at a usable size (at least 200 × 200 px; target 480 × 270 px or larger where layout allows).
- Explain that catalogue data is stored in browser local storage and that the embedded player communicates directly with YouTube.
- The YouTube API is loaded on page open; keep the Privacy Notice aligned with this behaviour.
- Connection notices must stay in normal document flow and must never cover any part of the YouTube player.
- Update the Privacy Notice and Terms when storage, data collection, or third-party integrations change.

## Development
- No build step or package manager is required for the current implementation.
- Keep runtime dependencies to the browser and the official YouTube IFrame Player API.
- Use semantic HTML, accessible labels, keyboard focus states, and responsive layouts.
- Validate JavaScript with node --check app.js after script changes.
- Update CHANGELOG.md for user-visible changes.

## Documentation and project context
- The canonical project documentation is stored in docs/ in the main repository. Start project tasks with docs/README.md, then read the relevant documents and inspect the current implementation.
- Do not use the GitHub Wiki as a project dependency. The available GitHub integration can read and write files in the main repository but cannot access the separate Wiki repository. The reason is documented in docs/О-документации-и-Wiki.md.
- Keep all user-visible website text, README.md, docs/, CHANGELOG.md, privacy.html, and terms.html in Russian. AGENTS.md may remain in English. Preserve original names for APIs, code identifiers, HTTP headers, and configuration keys.
- Distinguish verified facts, observations from a particular browser session, hypotheses, and unresolved questions. Do not describe an internal YouTube or browser mechanism as confirmed unless it is documented or directly measured.
- Do not change Firefox cache preferences or playback architecture during investigation without first recording a baseline and obtaining the user's explicit decision.
- Record playback architecture in docs/Архитектура-воспроизведения.md and browser/media-cache research in docs/Буферизация-и-кеш.md.
- Keep agent rules here and release history in CHANGELOG.md.

## Connection retry UI
- When Retry is pressed, keep the connection notice visible.
- Disable the Retry button and show an animated spinner with the label "Connecting…".
- Communicate the current stage in the notice: checking network, downloading the YouTube IFrame API, or waiting for the embedded player to initialise.
- Restore the Retry button when the player is ready or a retryable error occurs.
- Respect prefers-reduced-motion for the spinner.

## Initial connection feedback
- Render the YouTube connection notice as visible in the initial HTML; do not wait for a JavaScript error or manual Retry to reveal it.
- Show an animated spinner and the message "Checking YouTube availability…" immediately while the first background connection is in progress.
- Update the notice as the API downloads and the embedded player initialises.
- Hide the loading indicator on success; on failure, restore Retry and Dismiss according to whether retry is useful.

## Album catalogue
- Albums are first-class catalogue records, not flattened into the individual saved-track queue.
- Keep album metadata and ordered tracklists separate from the user's manually saved YouTube tracks.
- A track may have no verified YouTube video ID; never invent IDs or make metadata-only tracks appear playable.
- Album cards may link to authoritative album pages. Keep playback through the official YouTube embedded player only.

## Album track interaction
- Tracks with verified YouTube video IDs must be clickable and load in the embedded player.
- Tracks without verified IDs must link to a YouTube search instead of appearing as playable controls.
- Album-track selection updates Now Playing without adding the album track to the personal saved-track queue.

## Album track discovery and verification workflow
1. Read docs/README.md and docs/Каталог-альбомов.md first. Reuse album and track names already documented; never ask the user to repeat them.
2. Establish the authoritative album identity and ordered tracklist. Prefer the artist's official discography, record label, publisher, or official album page. Use YouTube Music album listings as a primary discovery and cross-check source for track-level YouTube matches.
3. For every track, search YouTube Music and YouTube using the exact artist, track title, and album. Prefer official artist channels, record labels, and YouTube Topic releases.
4. Verify each candidate against the track title, performing artist, and album/release metadata. A matching title alone is insufficient. Reject covers, live versions, remixes, unrelated artists, and ambiguous matches unless that version is explicitly the album recording.
5. Extract the 11-character video ID only from the verified YouTube watch/share URL. A YouTube Music URL alone is not a verified IFrame Player API video ID.
6. Add only verified IDs to the album catalogue. Never invent, infer, or guess IDs. If no reliable match is found, leave the ID absent and present the track as unresolved metadata/search, not as playable.
7. Preserve album track order. Keep album records separate from the user's saved-track queue and do not change its localStorage schema.
8. Record authoritative album sources and per-track match evidence in docs/Каталог-альбомов.md so future catalogue changes are auditable. Mark unresolved matches explicitly.

## GitHub usage and billing guardrails (mandatory)

- Treat all GitHub quotas as user-controlled resources, including included Actions minutes, AI credits, storage, and compute. Do not consume them for speculative work, routine checks, redundant tests, or experiments.
- Never create, enable, modify, dispatch, rerun, or trigger GitHub Actions workflows or hosted runners without the user's explicit prior approval for that specific work. Do not add automatic push, pull-request, or scheduled CI triggers by default.
- Never start Codespaces or enable paid build/deploy services, package or LFS storage, paid third-party APIs, or other potentially billable resources without first explaining the purpose and likely cost and obtaining explicit approval.
- Prefer minimal local verification. Inspect the current state first, run only the checks needed to answer the specific question, and do not substitute paid CI for checks that can be performed locally.
- A small charge or usage within an included quota is still unauthorized unless the user has explicitly approved it. When approval is absent, do not run the operation.
