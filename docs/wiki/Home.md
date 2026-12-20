# yt-player

> Draft for the repository Wiki. The Wiki repository has not yet been initialised through GitHub, so this copy remains in the source repository until a Wiki page can be created.

A personal music catalogue with a custom browsing interface and playback through the official YouTube embedded player.

## Current behaviour

- Static site hosted on GitHub Pages.
- Add a track by pasting a YouTube URL or video ID.
- Optional title and artist labels.
- Browser-local library with search and remove.
- The official YouTube IFrame Player API loads automatically in the background when the page opens.
- Loading the player does not start audio. The user must select a track or press Play.
- A connection notice with an animated loader appears immediately on page open while YouTube availability is checked. It reports loading progress, then offers Retry when the connection fails.
- The notice stays in normal document flow and never covers the YouTube player.

## Current limits

- Library data is stored in local storage and is not synchronised across browsers or devices.
- Track information is entered by the user; YouTube Data API search is not implemented.
- YouTube determines playback quality, ads, embedding availability, and regional availability.
- This project does not extract or host audio streams.

## Links

- Repository: https://github.com/devAItester/yt-player
- Site: https://devaitester.github.io/yt-player/


## Connection retry feedback

Retry displays an in-place loader. The button is disabled and shows "Connecting…" while the page checks connectivity, downloads the IFrame API, and waits for the embedded player. A successful connection clears the notice; an error restores Retry with an explanation.
