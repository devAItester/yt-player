# Development

> Draft for the repository Wiki. Publish as Development when the Wiki repository is available.

## Local preview

Run from the repository root:

    python -m http.server 8000

Open http://localhost:8000.

## Relevant files

- index.html — app markup, player area and connection notice.
- styles.css — visual system.
- connections.css — in-flow connection notice.
- app.js — library, automatic IFrame API loader, player lifecycle and connectivity handling.
- privacy.html — local storage and automatic YouTube API disclosure.
- terms.html — project and YouTube terms.
- AGENTS.md — agent and contribution constraints.
- CHANGELOG.md — release history.

## Playback behaviour

- The YouTube IFrame API loads automatically after page load.
- The page does not autoplay audio.
- Selecting a track or pressing Play is a user action that may start playback.
- If the player cannot connect, the connection banner appears with Retry where appropriate.
- The banner must not overlay the YouTube player.

## Validation

- Syntax check: node --check app.js.
- Test with browser online and verify that the player becomes ready without a Connect button.
- Verify that audio does not start until the user action.
- Test offline page load, then restore network and verify automatic retry.
- Test blocked API script and player initialisation timeout.
- Test video embedding-disabled errors.
- Check keyboard navigation and a narrow mobile viewport.


## Retry loader validation

- Press Retry while the connection is unavailable. The notice must remain visible.
- Confirm the button becomes disabled, displays a spinner and says "Connecting…".
- Confirm the status text explains the current connection stage.
- When the player becomes ready, the notice disappears and the Play button becomes enabled.
- When retry fails, the Retry button is restored with the failure explanation.
- Verify reduced-motion preference is respected.
