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
    previous: document.querySelector("#previous-track"),
    next: document.querySelector("#next-track")
  };

  let tracks = readLibrary();
  let selectedTrackId = tracks.length ? tracks[0].id : null;
  let player = null;
  let playerReady = false;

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
      const host = url.hostname.replace(/^www\./, "").toLowerCase();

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
      select.setAttribute("aria-label", "Select " + track.title);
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
      player.cueVideoById(track.videoId);
      setStatus("Track ready in YouTube player", "ready");
    } else {
      setStatus("Connect YouTube player to play");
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

  function createPlayer() {
    if (player || !window.YT || !window.YT.Player) return;

    const track = currentTrack();
    player = new window.YT.Player("youtube-player", {
      width: "100%",
      height: "100%",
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
          setStatus("YouTube player ready", "ready");
          const selected = currentTrack();
          if (selected) player.cueVideoById(selected.videoId);
        },
        onStateChange: (event) => {
          const states = window.YT.PlayerState;
          if (event.data === states.PLAYING) setStatus("Playing on YouTube", "ready");
          else if (event.data === states.PAUSED) setStatus("Paused");
          else if (event.data === states.BUFFERING) setStatus("Buffering");
          else if (event.data === states.ENDED) setStatus("Track ended");
          else if (event.data === states.CUED) setStatus("Ready to play", "ready");
        },
        onError: (event) => {
          const messages = {
            2: "Invalid YouTube video ID",
            5: "YouTube HTML5 player error",
            100: "Video unavailable or removed",
            101: "Embedding is disabled for this video",
            150: "Embedding is disabled for this video",
            153: "YouTube could not verify the player origin"
          };
          setStatus(messages[event.data] || "YouTube playback error", "error");
        }
      }
    });
  }

  function loadPlayerApi() {
    if (player) return;
    setStatus("Loading YouTube player");

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    if (!document.querySelector("#youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => setStatus("YouTube API could not be loaded", "error");
      document.head.append(script);
    }
  }

  ui.loadPlayer.addEventListener("click", loadPlayerApi);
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
  window.onYouTubeIframeAPIReady = createPlayer;
})();
