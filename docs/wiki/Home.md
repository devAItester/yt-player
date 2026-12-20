# yt-player

> Draft for the GitHub Wiki. Publish as the Wiki page named Home.

A personal music catalogue with a custom browsing interface and playback through the official YouTube embedded player.

## Product goal

Keep a personal collection of YouTube Music and YouTube links in one interface: searchable library, track metadata, playlists, and a persistent listening panel.

## Current implementation

- Static site hosted on GitHub Pages.
- Add a track by pasting a YouTube URL or video ID.
- Optional title and artist labels.
- Browser-local library with search and remove.
- Visible YouTube IFrame Player API player with YouTube's own controls and branding.
- No backend, media hosting, audio extraction, or API key.

## Current limits

- Library data is stored in local storage and is not synchronised across browsers or devices.
- Track information is entered by the user; YouTube Data API search is not implemented.
- YouTube determines playback quality, ads, embedding availability, and regional availability.
- This project does not extract or host audio streams.

## Links

- Repository: https://github.com/devAItester/yt-player
- Site: https://devaitester.github.io/yt-player/
