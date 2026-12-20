# yt-player

> Source-repository mirror only. The live GitHub Wiki is canonical; read its Home page first before project work.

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

- Saved tracks and interface state (selected item, expanded album cards, search query, and scroll position) are stored in local storage and are not synchronised across browsers or devices.
- The last selected track or album position and the timestamp within that track are restored after reload. Playback position is saved periodically and on pause/page hide. Restoring a video or playlist queues it and seeks to the saved timestamp without automatically starting audio.
- Track information is entered by the user; YouTube Data API search is not implemented.
- YouTube determines playback quality, ads, embedding availability, and regional availability.
- This project does not extract or host audio streams.

## Album catalogue workflow

Before adding or completing album tracks, read [Album Track Verification](Album-Track-Verification.md). The procedure requires checking the live Wiki first, establishing the album tracklist from authoritative sources, matching every recording through YouTube Music and YouTube, and storing only verified YouTube video IDs. Unresolved tracks remain metadata/search entries; IDs must never be guessed.

## Links

- Repository: https://github.com/devAItester/yt-player
- Site: https://devaitester.github.io/yt-player/


## Connection retry feedback

Retry displays an in-place loader. The button is disabled and shows "Connecting…" while the page checks connectivity, downloads the IFrame API, and waits for the embedded player. A successful connection clears the notice; an error restores Retry with an explanation.
