# Agent instructions

## Project purpose
Build a lightweight personal music catalogue and listening interface hosted as a static GitHub Pages site. Playback is provided by the official YouTube embedded player.

## Architecture constraints
- Keep the project static: HTML, CSS and browser JavaScript. GitHub Pages is the host; do not introduce a server requirement for core features.
- Use the official YouTube IFrame Player API for playback. The embedded player must remain visible and retain YouTube controls and branding.
- Never extract, proxy, download, re-host, or separately expose YouTube audio/video streams. Do not add yt-dlp, direct media URLs, unofficial player clients, or a backend stream relay.
- Do not claim that the app controls or guarantees YouTube audio bitrate or quality. YouTube chooses playback quality.
- Do not automatically start playback on page load. Loading the YouTube player must follow a clear user action.
- Do not add Google account credentials, cookies, or tokens to this project.

## YouTube and privacy
- Do not obscure player controls, branding, ads, or attribution.
- Keep the player visible at a usable size (at least 200 × 200 px; target 480 × 270 px or larger where layout allows).
- Explain that catalogue data is stored in browser local storage and that the embedded player communicates directly with YouTube.
- Update the Privacy Notice and Terms when storage, data collection, or third-party integrations change.

## Development
- No build step or package manager is required for the current implementation.
- Keep runtime dependencies to the browser and the official YouTube IFrame Player API.
- Use semantic HTML, accessible labels, keyboard focus states, and responsive layouts.
- Validate JavaScript with node --check app.js after script changes.
- Update CHANGELOG.md for user-visible changes.

## Documentation
- Canonical project documentation belongs in the GitHub Wiki.
- If Wiki publishing is unavailable in the active GitHub integration, maintain temporary page drafts under docs/wiki/ and explicitly mark them as drafts until copied to the Wiki.
- Keep agent rules here and release history in CHANGELOG.md.
