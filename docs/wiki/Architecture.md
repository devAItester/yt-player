# Architecture

> Draft for the GitHub Wiki. Publish as the Wiki page named Architecture.

## Overview

    GitHub Pages
      index.html / styles.css / app.js
      privacy.html / terms.html
            |
            v
          Browser
      - Catalogue UI
      - localStorage
      - YouTube IFrame Player API
            |
            v
      Official YouTube embedded player

## Static frontend

GitHub Pages serves the files directly. There is no application backend, database, build tool, or server-side proxy.

## Catalogue data

Each saved track contains a local ID, YouTube video ID, title, optional artist label, and timestamp. The collection is stored in browser local storage. It is not a cloud library and does not sync across devices.

## Playback

The official YouTube IFrame Player API creates the visible embedded player. The app can cue a selected video and expose navigation around the user's list. Playback quality, ads, availability, and restrictions are controlled by YouTube.

## Explicit non-goals

- Extracting YouTube media URLs or audio-only streams.
- Hosting or proxying YouTube media.
- Storing Google login credentials or YouTube cookies.
- Circumventing ads, regional restrictions, or embedding restrictions.
