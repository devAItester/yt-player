# Development

> Draft for the GitHub Wiki. Publish as the Wiki page named Development.

## Requirements

A modern browser is sufficient. There is no package manager or compilation step.

## Local preview

Run from the repository root:

    python -m http.server 8000

Open http://localhost:8000.

## Files

- index.html — application structure and player placeholder.
- styles.css — responsive visual system.
- app.js — local catalogue, URL parsing, and IFrame Player API integration.
- privacy.html — local storage and YouTube data-flow notice.
- terms.html — project and YouTube terms.
- AGENTS.md — agent and contribution constraints.
- CHANGELOG.md — user-visible change history.

## Validation

- Syntax check: node --check app.js.
- Test first load and confirm the player does not contact YouTube until the user clicks Connect YouTube player.
- Connect the player and confirm the visible YouTube iframe loads.
- Add a YouTube Music URL, reload, search and remove a track.
- Test unavailable and embedding-disabled videos.
- Check keyboard navigation and a narrow mobile viewport.
