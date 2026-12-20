# Changelog

All notable project changes are recorded here.

## 0.1.0 — 2026-12-20

### Added
- First static GitHub Pages implementation.
- Responsive music catalogue with add-by-YouTube-link, search, remove, and browser-local persistence.
- Visible YouTube embedded player controlled by the official IFrame Player API.
- Track selection and previous/next navigation.
- Privacy Notice and Terms of Use.
- AGENTS.md with architecture, policy, development, and documentation rules.

### Decisions
- YouTube remains the playback provider; the project does not extract or host audio streams.
- GitHub Pages serves static assets. The personal catalogue remains in local browser storage.

## 0.1.1 — 2026-12-20

### Fixed
- Added a visible Play/Pause action.
- Added an explicit referrer policy and diagnostics for YouTube player errors.
- Added a timeout and retry path when the YouTube IFrame API fails to load.

## 0.1.2 — 2026-12-20

### Changed
- Removed the manual Connect YouTube button. The official IFrame Player API now loads automatically in the background on page open.
- Loading or cueing the player does not start audio; playback remains user-initiated.
- Added a dismissible connection notice with Retry for offline state, API download failures/timeouts, and player initialisation failures.
- Added automatic retry when the browser reports that network connectivity has returned.

### Documentation
- Updated the Privacy Notice to disclose automatic YouTube API loading on page open.
- Updated agent rules and Wiki drafts to define background player connection and non-overlay notifications.


## 0.1.3 — 2026-12-20

### Changed
- Retry now remains visible while reconnecting and switches to a disabled Connecting… state with an animated spinner.
- Connection notification reports the current stage: network check, YouTube API loading, and embedded player initialisation.
- Retry returns to its normal state when the player becomes ready or a failure is reported.

## 0.1.4 — 2026-12-20

### Changed
- The connection notice and animated loader are visible immediately on page open, before the deferred app script starts.
- Initial YouTube API loading now reports the same staged progress as a manual Retry.
- The loading notice cannot be dismissed mid-connection; Retry and Dismiss return when the attempt finishes or fails.
- The notice's accessible busy state stays synchronised with connection progress.


## 0.2.0 — 2026-12-20

### Added
- Added first-class album entries to the library, separate from individually saved tracks.
- Added two album records with verified tracklists: The Fairfield Four — *I Couldn't Hear Nobody Pray* and Dominic Miller & Neil Stacey — *New Dawn*.
- Album cards expand to show track order and link to the album's reference page. The supplied YouTube link is attached to *These Bones*; tracks without a verified YouTube video link are shown as metadata only.

### Changed
- Library summary now reports album and saved-track counts separately.
- Existing user-saved tracks and their localStorage format are preserved.


## 0.2.1 — 2026-12-20

### Fixed
- Album tracks with verified YouTube video IDs are now selectable and play in the embedded YouTube player.
- Album tracks without a verified video ID are offered as YouTube search links instead of inert text.
- Selecting an album track updates Now Playing without adding it to the personal saved-track queue.


## 0.2.2 — 2026-12-20

### Documentation
- Made the live GitHub Wiki Home the mandatory starting point for project work.
- Defined a repeatable album-track matching workflow using authoritative album sources, YouTube Music discovery, and verification against official YouTube/Topic recordings.
- Required evidence for each stored video ID and explicit unresolved status instead of guessed IDs.
- Kept `docs/wiki/` clearly identified as source mirrors/drafts, not a substitute for the live Wiki.


## 0.2.3 — 2026-12-21

### Added
- Added verified Curb Records / YouTube Topic video IDs for *There Must Be a City* and *I Couldn't Hear Nobody Pray* by The Fairfield Four.
- Kept all other unmatched album tracks non-playable rather than assigning unverified IDs.


## 0.2.4 — 2026-12-21

### Changed
- Added the user's confirmed YouTube Music album page for *The Fairfield Four — I Couldn't Hear Nobody Pray*.
- Album cards now show the complete ordered tracklist as one album and link directly to the full YouTube Music release; they no longer imply that individual tracks must each have a separately verified video ID.


## 0.2.5 — 2026-12-21

### Fixed
- Restored clickable Fairfield Four album tracks. Selecting a track loads its position from the supplied full YouTube Music album playlist through the official YouTube IFrame Player API.
- A track selected before player initialisation is loaded when the player becomes ready.

## 0.2.6 — 2026-12-21

### Changed
- Keep expanded album cards open when selecting an album track and refreshing Now Playing.
- Added the second user-supplied YouTube Music playlist as a full-album playback entry; the New Dawn catalogue entry was removed so the catalogue contains only the two requested albums.
- Added a Play full album action for playlist entries without a verified tracklist.

### Verification
- The second YouTube Music playlist page could not be read in this environment, so its album title, artist, year, and tracklist remain unverified. The supplied playlist ID is preserved and playback is offered as a full playlist rather than inventing metadata.


## 0.2.7 — 2026-12-21

### Fixed
- Album expansion state is captured before album cards are re-rendered, so selecting a track no longer collapses the open album.
- Persist the selected track or album position, expanded album cards, library search, and page scroll position in browser local storage.
- Restore the previous selection and interface state after reload without automatically starting audio. A restored YouTube playlist is queued with the IFrame API `cuePlaylist`; explicit user selection continues to use `loadPlaylist`.

### Documentation
- Clarified that browser-local storage also contains interface state, not only saved tracks.


## 0.2.8 — 2026-12-21

### Fixed
- Save the current YouTube playback timestamp periodically and when playback is paused, the page is hidden, or the page is closed.
- Restore the saved timestamp after the selected video or album playlist has been cued, without automatically starting playback.
- Reset the saved timestamp when the user selects a different track or album entry.
