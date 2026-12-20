# Album track discovery and verification

This procedure is used whenever an album is added to, or completed in, the catalogue.

## 1. Read project context
- Start with the live GitHub Wiki Home page.
- Follow its links to the current album/catalogue guidance.
- Reuse album names and tracklists already supplied by the user or documented in the project. Do not ask for them again.

## 2. Establish the album tracklist
Prefer primary sources in this order:
1. Artist's official discography or official album page.
2. Record label or publisher catalogue.
3. YouTube Music album listing, used to discover and cross-check the release and its track order.
4. Reputable secondary discographies only when primary sources are incomplete.

Record the source URL and preserve the official track order. Resolve album identity before matching individual videos.

## 3. Match every track to YouTube
For each track, search YouTube Music and YouTube with the exact artist, track title, and album title. Prefer:
- Official artist channels.
- Official record-label channels.
- YouTube Topic auto-generated releases.

Check the candidate's title, performing artist, and album/release metadata. Title similarity alone is not sufficient. Reject unrelated artists, covers, live performances, remixes, and alternate versions unless that exact version is part of the album release.

## 4. Verify the playable video ID
- Open the candidate and verify that it is the intended recording.
- Extract the 11-character ID from its YouTube watch/share URL.
- A YouTube Music URL alone is not a verified video ID for the official YouTube IFrame Player API.
- Do not infer an ID from search snippets, thumbnails, track order, or another track's URL.

Only verified IDs may be stored in `ALBUMS`. If no reliable match exists, leave the ID absent. The UI must treat the track as unresolved metadata and offer a search link, not a Play control.

## 5. Preserve catalogue boundaries
- Keep album records and ordered tracklists separate from the user's personal saved-track queue.
- Do not alter the `yt-player-library-v1` localStorage schema when updating album metadata.
- Selecting an album track must not add it to the personal queue.
- Keep playback exclusively on the official YouTube IFrame Player API.

## 6. Record evidence and validate
For each album, retain the authoritative album/tracklist source. For matched tracks, retain enough source information to audit the match (YouTube URL, video ID, channel/source, and album metadata evidence). Explicitly mark unresolved tracks; never fill gaps with guessed IDs.

After changing JavaScript, run `node --check app.js`. Review the diff and update `CHANGELOG.md` for user-visible changes. Do not claim runtime playback or deployment was tested unless it was actually verified.


## Verified matches currently entered in the site

For *The Fairfield Four — I Couldn't Hear Nobody Pray* (1997), the following exact album recordings were matched to YouTube auto-generated releases credited to Curb Records:

| Track | YouTube video ID | Verification evidence |
|---|---|---|
| Noah | `0-hIsWQWyWY` | Curb Records attribution; album and 1997 ℗ metadata. |
| These Bones | `-f8frpwK238` | Curb Records attribution; album and 1997 ℗ metadata. |
| There Must Be a City | `ZEqFJDfI_5Q` | The Fairfield Four - Topic; Curb Records attribution; album and 1997 ℗ metadata. |
| I Couldn't Hear Nobody Pray | `vjQOwb_ez0Q` | Curb Records attribution; album and 1997 ℗ metadata. |

Primary album tracklist: https://www.curb.com/store/albums/10395/ . YouTube recording pages: https://www.youtube.com/watch?v=0-hIsWQWyWY , https://www.youtube.com/watch?v=-f8frpwK238 , https://www.youtube.com/watch?v=ZEqFJDfI_5Q , https://www.youtube.com/watch?v=vjQOwb_ez0Q .

The remaining tracks in this album and all tracks in *New Dawn* remain unresolved until an exact recording can be verified against the album/release metadata. Do not treat search-result title matches or unofficial reuploads as confirmed IDs.


## Album-level YouTube Music match: The Fairfield Four

The user directly supplied and identified this YouTube Music album page as *The Fairfield Four — I Couldn't Hear Nobody Pray*:

- Full album: https://music.youtube.com/playlist?list=OLAK5uy_kl_SxoXRLw-Zh6bCZVrweWzdNpPg3756c
- Album tracklist: 11 tracks, in the order listed above from the official Curb Records catalogue.
- Catalogue rule: when the YouTube Music album page is found, add the album as a whole and link to that release. Do not make album availability depend on whether every track has a separate YouTube video ID.


## Album playback behaviour

For the user-supplied Fairfield Four YouTube Music album playlist, each track row is a button. Selecting a track calls the official YouTube IFrame Player API `loadPlaylist({ list: playlistId, listType: "playlist", index })` with its zero-based album position. No separate per-track video ID is required. If selected before player initialisation, the selection is retained and loaded in the player-ready callback. Browser playback still requires a runtime test.
