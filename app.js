(() => {
  "use strict";

  const LIBRARY_KEY = "yt-player-library-v1";
  const SEED_TRACK = {
    id: "seed-i-have-a-dream",
    videoId: "LxBbX9IdA2Y",
    title: "I Have A Dream",
    artist: "",
    addedAt: "2026-12-20T00:00:00.000Z"
  };

  const ui = {
    status: document.querySelector("#player-status"),
    currentTitle: document.querySelector("#current-title"),
    currentArtist: document.querySelector("#current-artist"),
    openYouTube: document.querySelector("#open-youtube"),
    trackList: document.querySelector("#track-list"),
    trackCount: document.querySelector("#track-count"),
    librarySummary: document.querySelector("#library-summary"),
    search: document.querySelector("#library-search"),
    form: document.querySelector("#add-track-form"),
    videoUrl: document.querySelector("#video-url"),
    title: document.querySelector("#track-title"),
    artist: document.querySelector("#track-artist"),
    formMessage: document.querySelector("#form-message"),
    loadPlayer: document.querySelector("#load-player"),
    playPause: document.querySelector("#play-pause"),
    playerHelp: document.querySelector("#player-help"),
    previous: document.querySelector("#previous-track"),
    next: document.querySelector("#next-track")
  };

  let tracks = readLibrary();
  let selectedTrackId = tracks.length ? tracks[0].id : null;
  let player = null;
  let playerReady = false;
  let apiScript = null;
  let apiLoadTimeout = null;

  function readLibrary() {
    try {
      const saved = localStorage.getItem(LIBRARY_KEY);
      if (saved === null) return [{ ...SEED_TRACK }];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [{ ...SEED_TRACK }];
      return parsed.filter((track) =>
        track &&
        typeof track.videoId === "string" &&
        /^[A-Za-z0-9_-]{11}$/.test(track.videoId) &&
        typeof track.title === "string"
      );
    } catch (error) {
      console.warn("Could not read the saved library:", error);
      return [{ ...SEED_TRACK }];
    }
  }

  function saveLibrary() {
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(tracks));
      return true;
    } catch (error) {
      console.error("Could not save the library:", error);
      showMessage("The browser could not save this library. Check local storage permissions.", true);
      return false;
    }
  }

  function parseVideoId(value) {
    const input = value.trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;

    try {
      const url = new URL(input);
      const host = url.hostname.replace(/^www\\./, "").toLowerCase();

      if (host === "youtu.be") {
        const id = url.pathname.split("/").filter(Boolean)[0];
        return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }

      if (host !== "youtube.com" && host !== "music.youtube.com" && !host.endsWith(".youtube.com")) return null;

      const queryId = url.searchParams.get("v");
      if (queryId && /^[A-Za-z0-9_-]{11}$/.test(queryId)) return queryId;

      const path = url.pathname.split("/").filter(Boolean);
      const marker = path.findIndex((part) => ["embed", "shorts", "live", "v"].includes(part));
      const pathId = marker >= 0 ? path[marker + 1] : null;
      return pathId && /^[A-Za-z0-9_-]{11}$/.test(pathId) ? pathId : null;
    } catch {
      return null;
    }
  }

  function showMessage(message, isError) {
    ui.formMessage.textContent = message;
    ui.formMessage.classList.toggle("error", Boolean(isError));
  }

  function setStatus(message, state) {
    ui.status.textContent = message;
    ui.status.classList.toggle("ready", state === "ready");
    ui.status.classList.toggle("error", state === "error");
  }

  function currentTrack() {
    return tracks.find((track) => track.id === selectedTrackId) || null;
  }

  function updateCurrentTrack() {
    const track = currentTrack();
    ui.currentTitle.textContent = track ? track.title : "Nothing selected";
    ui.currentArtist.textContent = track ? (track.artist || "Artist not set") : "Choose a track from your library";
    ui.openYouTube.href = track ? "https://www.youtube.com/watch?v=" + encodeURIComponent(track.videoId) : "https://www.youtube.com/";
    ui.openYouTube.hidden = !track;
    ui.previous.disabled = tracks.length < 2;
    ui.next.disabled = tracks.length < 2;
    ui.playPause.disabled = !playerReady || !track;
  }

  function renderLibrary() {
    const query = ui.search.value.trim().toLowerCase();
    const filtered = tracks.filter((track) => (track.title + " " + track.artist).toLowerCase().includes(query));

    ui.trackList.replaceChildren();
    ui.trackCount.textContent = String(tracks.length).padStart(2, "0");
    ui.librarySummary.textContent = tracks.length + (tracks.length === 1 ? " track in this browser" : " tracks in this browser");

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = tracks.length ? "No tracks match this search." : "Your library is empty. Add a YouTube link to start your collection.";
      ui.trackList.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((track) => {
      const row = document.createElement("div");
      row.className = "track-row" + (track.id === selectedTrackId ? " active" : "");

      const index = document.createElement("span");
      index.className = "track-index";
      index.textContent = String(tracks.indexOf(track) + 1).padStart(2, "0");

      const select = document.createElement("button");
      select.className = "track-select";
      select.type = "button";
      select.setAttribute("aria-label", "Play " + track.title);
      select.addEventListener("click", () => selectTrack(track.id));

      const art = document.createElement("span");
      art.className = "track-art";
      art.setAttribute("aria-hidden", "true");
      art.textContent = "♫";

      const copy = document.createElement("span");
      copy.className = "track-copy";

      const title = document.createElement("strong");
      title.textContent = track.title;
      const artist = document.createElement("small");
      artist.textContent = track.artist || "Artist not set";
      copy.append(title, artist);
      select.append(art, copy);

      const remove = document.createElement("button");
      remove.className = "remove-track";
      remove.type = "button";
      remove.textContent = "×";
      remove.title = "Remove " + track.title;
      remove.setAttribute("aria-label", "Remove " + track.title + " from library");
      remove.addEventListener("click", () => removeTrack(track.id));

      row.append(index, select, remove);
      fragment.append(row);
    });
    ui.trackList.append(fragment);
  }

  function selectTrack(id) {
    const track = tracks.find((item) => item.id === id);
    if (!track) return;

    selectedTrackId = track.id;
    updateCurrentTrack();
    renderLibrary();

    if (playerReady && player) {
      player.loadVideoById(track.videoId);
      setStatus("Loading selected track");
      ui.playerHelp.textContent = "If YouTube blocks embedding for this video, use Open on YouTube.";
    } else {
      setStatus("Connect YouTube player to play");
      ui.playerHelp.textContent = "Connect the player first, then select a track to start playback.";
    }
  }

  function removeTrack(id) {
    const index = tracks.findIndex((track) => track.id === id);
    if (index < 0) return;

    const wasSelected = selectedTrackId === id;
    tracks = tracks.filter((track) => track.id !== id);

    if (wasSelected) {
      const next = tracks[Math.min(index, tracks.length - 1)] || null;
      selectedTrackId = next ? next.id : null;
      if (playerReady && player) {
        if (next) player.cueVideoById(next.videoId);
        else player.stopVideo();
      }
    }

    saveLibrary();
    updateCurrentTrack();
    renderLibrary();
  }

  function moveSelection(direction) {
    if (tracks.length < 2) return;
    const index = tracks.findIndex((track) => track.id === selectedTrackId);
    const nextIndex = (index + direction + tracks.length) % tracks.length;
    selectTrack(tracks[nextIndex].id);
  }

  function explainPlayerError(code) {
    const messages = {
      2: "YouTube rejected this video ID (error 2).",
      5: "The YouTube HTML5 player reported an error (error 5).",
      100: "This video is unavailable, private, or removed (error 100).",
      101: "The video owner does not allow playback on external sites (error 101).",
      150: "The video owner does not allow playback on external sites (error 150).",
      153: "YouTube did not receive an HTTP Referer (error 153). Check browser privacy settings or extensions that strip referrers."
    };
    return messages[code] || "YouTube player error " + code + ".";
  }

  function createPlayer() {
    if (player || !window.YT || !window.YT.Player) return;

    const track = currentTrack();
    try {
      player = new window.YT.Player("youtube-player", {
        width: 640,
        height: 360,
        videoId: track ? track.videoId : undefined,
        playerVars: {
          controls: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin
        },
        events: {
          onReady: () => {
            playerReady = true;
            ui.loadPlayer.hidden = true;
            updateCurrentTrack();
            setStatus("YouTube player ready", "ready");
            ui.playerHelp.textContent = "Select a track to start it. You can also use YouTube's controls inside the player.";
            const selected = currentTrack();
            if (selected) player.cueVideoById(selected.videoId);
          },
          onStateChange: (event) => {
            const states = window.YT.PlayerState;
            if (event.data === states.PLAYING) {
              setStatus("Playing on YouTube", "ready");
              ui.playPause.textContent = "Pause";
            } else if (event.data === states.PAUSED) {
              setStatus("Paused");
              ui.playPause.textContent = "Play selected track";
            } else if (event.data === states.BUFFERING) {
              setStatus("Buffering");
            } else if (event.data === states.ENDED) {
              setStatus("Track ended");
              ui.playPause.textContent = "Play selected track";
            } else if (event.data === states.CUED) {
              setStatus("Ready to play", "ready");
              ui.playPause.textContent = "Play selected track";
            }
          },
          onError: (event) => {
            setStatus("Playback error " + event.data, "error");
            ui.playerHelp.textContent = explainPlayerError(event.data) + " You can still open the track directly on YouTube.";
            ui.playPause.textContent = "Play selected track";
          }
        }
      });

      const iframe = player.getIframe && player.getIframe();
      if (iframe) iframe.referrerPolicy = "strict-origin-when-cross-origin";
    } catch (error) {
      console.error("Could not create the YouTube player:", error);
      setStatus("Could not create YouTube player", "error");
      ui.playerHelp.textContent = "The YouTube API loaded but the player could not be created. Reload the page and try again.";
    }
  }

  function loadPlayerApi() {
    if (player) return;

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    if (apiScript) {
      setStatus("Loading YouTube player");
      return;
    }

    setStatus("Loading YouTube player");
    ui.playerHelp.textContent = "Waiting for the official YouTube player API.";

    apiScript = document.createElement("script");
    apiScript.id = "youtube-iframe-api";
    apiScript.src = "https://www.youtube.com/iframe_api";
    apiScript.async = true;
    apiScript.onerror = () => {
      setStatus("YouTube API could not be loaded", "error");
      ui.playerHelp.textContent = "The browser could not load youtube.com/iframe_api. Check network access, DNS, tracking protection, or content-blocking extensions, then retry.";
      apiScript.remove();
      apiScript = null;
      if (apiLoadTimeout) window.clearTimeout(apiLoadTimeout);
      apiLoadTimeout = null;
    };
    document.head.append(apiScript);

    apiLoadTimeout = window.setTimeout(() => {
      if (!player && !(window.YT && window.YT.Player)) {
        setStatus("YouTube API timed out", "error");
        ui.playerHelp.textContent = "The YouTube player API did not initialise. Check network access or content blockers, then retry.";
        if (apiScript) apiScript.remove();
        apiScript = null;
      }
    }, 15000);
  }

  ui.loadPlayer.addEventListener("click", loadPlayerApi);
  ui.playPause.addEventListener("click", () => {
    if (!playerReady || !player) return;
    const currentlyPlaying = player.getPlayerState() === window.YT.PlayerState.PLAYING;
    if (currentlyPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  });
  ui.search.addEventListener("input", renderLibrary);
  ui.previous.addEventListener("click", () => moveSelection(-1));
  ui.next.addEventListener("click", () => moveSelection(1));

  ui.form.addEventListener("submit", (event) => {
    event.preventDefault();

    const videoId = parseVideoId(ui.videoUrl.value);
    if (!videoId) {
      showMessage("Enter a valid YouTube / YouTube Music URL, youtu.be URL, or 11-character video ID.", true);
      ui.videoUrl.focus();
      return;
    }

    const track = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "track-" + Date.now(),
      videoId: videoId,
      title: ui.title.value.trim() || "YouTube track " + (tracks.length + 1),
      artist: ui.artist.value.trim(),
      addedAt: new Date().toISOString()
    };

    tracks.unshift(track);
    selectedTrackId = track.id;
    saveLibrary();
    ui.form.reset();
    showMessage("Added to your local library.", false);
    updateCurrentTrack();
    renderLibrary();
    if (playerReady && player) player.cueVideoById(track.videoId);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      ui.search.focus();
    }
  });

  updateCurrentTrack();
  renderLibrary();

  window.onYouTubeIframeAPIReady = () => {
    if (apiLoadTimeout) window.clearTimeout(apiLoadTimeout);
    apiLoadTimeout = null;
    apiScript = null;
    createPlayer();
  };
})();
