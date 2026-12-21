(() => {
  "use strict";

  const STORAGE_KEY = "yt-player-library-v1";
  const UI_STATE_KEY = "yt-player-ui-state-v1";
  const uiState = readUiState();
  const SEED = { id: "seed-i-have-a-dream", videoId: "LxBbX9IdA2Y", title: "I Have A Dream", artist: "" };
  const ALBUMS = [
    {
      id: "fairfield-four-i-couldnt-hear-nobody-pray",
      title: "I Couldn't Hear Nobody Pray",
      artist: "The Fairfield Four",
      year: 1997,
      sourceUrl: "https://www.curb.com/store/albums/10395/",
      youtubeMusicUrl: "https://music.youtube.com/playlist?list=OLAK5uy_kl_SxoXRLw-Zh6bCZVrweWzdNpPg3756c",
      youtubeMusicPlaylistId: "OLAK5uy_kl_SxoXRLw-Zh6bCZVrweWzdNpPg3756c",
      tracks: [
        ["Noah", "0-hIsWQWyWY"], ["These Bones", "-f8frpwK238"],
        ["Come On In This House"], ["There Must Be a City", "ZEqFJDfI_5Q"],
        ["Get Away Jordan"], ["I Couldn't Hear Nobody Pray", "vjQOwb_ez0Q"],
        ["That Day Is Done"], ["Help for the Needy (Today)"],
        ["Shadrack"], ["Four and Twenty Elders"],
        ["Amazing Grace / The Prodigal Son / I Believe I'll Go Back Home"]
      ]
    },
    {
      id: "youtube-music-album-2",
      title: "YouTube Music album",
      artist: "Album details unavailable",
      youtubeMusicUrl: "https://music.youtube.com/playlist?list=OLAK5uy_kW5tkYBU6bvKD3aVynxiD9yl6js3YgBGc",
      youtubeMusicPlaylistId: "OLAK5uy_kW5tkYBU6bvKD3aVynxiD9yl6js3YgBGc",
      tracks: []
    }
  ];
  const el = (selector) => document.querySelector(selector);
  const ui = {
    status: el("#player-status"), title: el("#current-title"), artist: el("#current-artist"),
    open: el("#open-youtube"), list: el("#track-list"), count: el("#track-count"),
    summary: el("#library-summary"), search: el("#library-search"), albums: el("#album-list"), albumCount: el("#album-count"), form: el("#add-track-form"),
    url: el("#video-url"), inputTitle: el("#track-title"), inputArtist: el("#track-artist"),
    formMessage: el("#form-message"), play: el("#play-pause"), help: el("#player-help"),
    previous: el("#previous-track"), next: el("#next-track"),
    notice: el("#connection-notice"), noticeTitle: el("#connection-title"),
    noticeMessage: el("#connection-message"), retry: el("#retry-connection"),
    dismiss: el("#dismiss-notice")
  };

  let tracks = readLibrary();
  let selectedId = tracks.some((track) => track.id === uiState.selectedId)
    ? uiState.selectedId : (tracks[0]?.id ?? null);
  let activeAlbumTrack = restoreAlbumSelection(uiState.activeAlbumTrack);
  let openAlbumIds = new Set(Array.isArray(uiState.openAlbumIds) ? uiState.openAlbumIds : []);
  let restorePending = Boolean(activeAlbumTrack);
  let playbackTimeSeconds = Number.isFinite(uiState.playbackTimeSeconds) && uiState.playbackTimeSeconds > 0
    ? uiState.playbackTimeSeconds : 0;
  let pendingSeekSeconds = playbackTimeSeconds;
  let scrollSaveTimer = null;
  let player = null;
  let playerReady = false;
  let apiScript = null;
  let apiTimer = null;
  let readyTimer = null;
  let retryLoading = true;

  function readUiState() {
    try {
      const raw = localStorage.getItem(UI_STATE_KEY);
      if (!raw) return {};
      const value = JSON.parse(raw);
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch (error) {
      console.warn("Could not read the saved interface state:", error);
      return {};
    }
  }

  function restoreAlbumSelection(saved) {
    if (!saved || typeof saved.albumId !== "string") return null;
    const album = ALBUMS.find((item) => item.id === saved.albumId);
    if (!album || album.youtubeMusicPlaylistId !== saved.playlistId) return null;
    const index = Number.isInteger(saved.playlistIndex) && saved.playlistIndex >= 0
      ? saved.playlistIndex : 0;
    const fullAlbum = saved.fullAlbum === true;
    return {
      albumId: album.id,
      title: fullAlbum ? album.title : (album.tracks[index]?.[0] || album.title),
      artist: album.artist,
      videoId: null,
      albumUrl: album.youtubeMusicUrl,
      playlistId: album.youtubeMusicPlaylistId,
      playlistIndex: index,
      fullAlbum
    };
  }

  function saveUiState() {
    if (playerReady && player) {
      try {
        if (player.getPlayerState() === window.YT.PlayerState.ENDED) {
          playbackTimeSeconds = 0;
        } else {
          const currentTime = player.getCurrentTime();
          if (Number.isFinite(currentTime) && currentTime >= 0) playbackTimeSeconds = currentTime;
        }
        if (activeAlbumTrack) {
          const currentIndex = player.getPlaylistIndex();
          if (Number.isInteger(currentIndex) && currentIndex >= 0) activeAlbumTrack.playlistIndex = currentIndex;
        }
      } catch (error) {
        console.warn("Could not read the current YouTube playback position:", error);
      }
    }
    try {
      localStorage.setItem(UI_STATE_KEY, JSON.stringify({
        selectedId,
        activeAlbumTrack: activeAlbumTrack ? {
          albumId: activeAlbumTrack.albumId,
          playlistId: activeAlbumTrack.playlistId,
          playlistIndex: activeAlbumTrack.playlistIndex,
          fullAlbum: activeAlbumTrack.fullAlbum === true
        } : null,
        openAlbumIds: [...openAlbumIds],
        search: ui.search.value,
        scrollY: window.scrollY,
        playbackTimeSeconds
      }));
    } catch (error) {
      console.warn("Could not save the interface state:", error);
    }
  }

  function readLibrary() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return [{ ...SEED }];
      const value = JSON.parse(raw);
      return Array.isArray(value) ? value.filter((item) =>
        item && typeof item.title === "string" && typeof item.videoId === "string" &&
        /^[A-Za-z0-9_-]{11}$/.test(item.videoId)
      ) : [{ ...SEED }];
    } catch (error) {
      console.warn("Could not read the local library:", error);
      return [{ ...SEED }];
    }
  }

  function saveLibrary() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tracks));
    } catch (error) {
      console.error("Could not save the local library:", error);
      showFormMessage("Браузеру не удалось сохранить библиотеку. Проверь разрешения локального хранилища.", true);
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
      const fromQuery = url.searchParams.get("v");
      if (fromQuery && /^[A-Za-z0-9_-]{11}$/.test(fromQuery)) return fromQuery;
      const parts = url.pathname.split("/").filter(Boolean);
      const marker = parts.findIndex((part) => ["embed", "shorts", "live", "v"].includes(part));
      const fromPath = marker >= 0 ? parts[marker + 1] : null;
      return fromPath && /^[A-Za-z0-9_-]{11}$/.test(fromPath) ? fromPath : null;
    } catch {
      return null;
    }
  }

  function showFormMessage(message, isError) {
    ui.formMessage.textContent = message;
    ui.formMessage.classList.toggle("error", Boolean(isError));
  }

  function setStatus(message, state) {
    ui.status.textContent = message;
    ui.status.classList.toggle("ready", state === "ready");
    ui.status.classList.toggle("error", state === "error");
  }

  function setПовторитьLoading(loading) {
    retryLoading = loading;
    ui.notice.classList.toggle("is-loading", loading);
    ui.notice.setAttribute("aria-busy", String(loading));
    ui.retry.disabled = loading;
    ui.retry.setAttribute("aria-busy", String(loading));
    ui.retry.textContent = loading ? "Подключение…" : "Повторить";
    ui.dismiss.hidden = loading;
  }

  function updateNoticeProgress(title, message) {
    ui.noticeTitle.textContent = title;
    ui.noticeMessage.textContent = message;
    ui.retry.hidden = false;
    ui.notice.hidden = false;
  }

  function showNotice(title, message, retryable) {
    setRetryLoading(false);
    ui.noticeTitle.textContent = title;
    ui.noticeMessage.textContent = message;
    ui.retry.hidden = !retryable;
    ui.notice.hidden = false;
  }

  function hideNotice() {
    ui.notice.hidden = true;
  }

  function clearTimers() {
    if (apiTimer) clearTimeout(apiTimer);
    if (readyTimer) clearTimeout(readyTimer);
    apiTimer = null;
    readyTimer = null;
  }

  function currentTrack() {
    return tracks.find((track) => track.id === selectedId) || null;
  }

  function updateCurrent() {
    const track = activeAlbumTrack || currentTrack();
    ui.title.textContent = track ? track.title : "Ничего не выбрано";
    ui.artist.textContent = track ? (track.artist || "Исполнитель не указан") : "Выбери композицию из библиотеки";
    const albumUrl = activeAlbumTrack?.albumUrl;
    ui.open.href = track ? (track.videoId ? "https://www.youtube.com/watch?v=" + encodeURIComponent(track.videoId) : albumUrl) : "https://www.youtube.com/";
    ui.open.hidden = !track;
    ui.previous.disabled = tracks.length < 2;
    ui.next.disabled = tracks.length < 2;
    ui.play.disabled = !playerReady || !track;
  }

  function renderAlbums(query) {
    const visible = ALBUMS.filter((album) =>
      (album.title + " " + album.artist + " " + album.tracks.map((track) => track[0]).join(" ")).toLowerCase().includes(query)
    );
    const previouslyOpen = new Set(
      Array.from(ui.albums.querySelectorAll("details[open]")).map((card) => card.dataset.albumId)
    );
    previouslyOpen.forEach((id) => openAlbumIds.add(id));
    ui.albums.replaceChildren();
    ui.albumCount.textContent = String(ALBUMS.length).padStart(2, "0");
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "По этому запросу альбомы не найдены.";
      ui.albums.append(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    visible.forEach((album) => {
      const card = document.createElement("details");
      card.className = "album-card";
      card.dataset.albumId = album.id;
      card.open = openAlbumIds.has(album.id);
      card.addEventListener("toggle", () => {
        if (card.open) openAlbumIds.add(album.id);
        else openAlbumIds.delete(album.id);
        saveUiState();
      });
      const summary = document.createElement("summary");
      const cover = document.createElement("span");
      cover.className = "album-cover";
      cover.setAttribute("aria-hidden", "true");
      cover.textContent = "♫";
      const meta = document.createElement("span");
      meta.className = "album-meta";
      const title = document.createElement("strong");
      title.textContent = album.title;
      const artist = document.createElement("small");
      artist.textContent = [album.artist, album.year, album.tracks.length + " композиций"].filter(Boolean).join(" · ");
      meta.append(title, artist);
      const arrow = document.createElement("span");
      arrow.className = "album-chevron";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "⌄";
      summary.append(cover, meta, arrow);
      const list = document.createElement("ol");
      list.className = "album-tracklist";
      album.tracks.forEach(([trackTitle], index) => {
        const item = document.createElement("li");
        if (album.youtubeMusicPlaylistId) {
          const play = document.createElement("button");
          play.className = "album-track-play";
          play.type = "button";
          play.textContent = trackTitle;
          play.setAttribute("aria-label", "Воспроизвести " + trackTitle + " — " + album.artist);
          play.addEventListener("click", () => selectAlbumTrack(album, trackTitle, index));
          item.append(play);
        } else {
          item.textContent = trackTitle;
        }
        list.append(item);
      });
      if (album.youtubeMusicPlaylistId && album.tracks.length === 0) {
        const item = document.createElement("li");
        const playAlbum = document.createElement("button");
        playAlbum.className = "album-track-play";
        playAlbum.type = "button";
        playAlbum.textContent = "Воспроизвести весь альбом";
        playAlbum.addEventListener("click", () => selectAlbumPlaylist(album));
        item.append(playAlbum);
        list.append(item);
      }
      const links = document.createElement("div");
      links.className = "album-source-links";
      if (album.youtubeMusicUrl) {
        const music = document.createElement("a");
        music.className = "album-source";
        music.href = album.youtubeMusicUrl;
        music.target = "_blank";
        music.rel = "noopener noreferrer";
        music.textContent = "Открыть альбом в YouTube Music ↗";
        links.append(music);
      }
      const source = document.createElement("a");
      source.className = "album-source";
      source.href = album.sourceUrl;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "Сведения об альбоме ↗";
      links.append(source);
      card.append(summary, list, links);
      fragment.append(card);
    });
    ui.albums.append(fragment);
  }

  function renderLibrary() {
    const query = ui.search.value.trim().toLowerCase();
    const visible = tracks.filter((track) => (track.title + " " + track.artist).toLowerCase().includes(query));
    renderAlbums(query);
    ui.list.replaceChildren();
    ui.count.textContent = String(tracks.length).padStart(2, "0");
    ui.summary.textContent = "Альбомов: " + ALBUMS.length + " · сохранённых треков: " + tracks.length;

    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = tracks.length ? "По этому запросу композиции не найдены." : "Библиотека пуста. Добавь ссылку YouTube, чтобы начать собирать коллекцию.";
      ui.list.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    visible.forEach((track) => {
      const row = document.createElement("div");
      row.className = "track-row" + (track.id === selectedId ? " active" : "");
      const index = document.createElement("span");
      index.className = "track-index";
      index.textContent = String(tracks.indexOf(track) + 1).padStart(2, "0");

      const select = document.createElement("button");
      select.className = "track-select";
      select.type = "button";
      select.setAttribute("aria-label", "Воспроизвести " + track.title);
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
      artist.textContent = track.artist || "Исполнитель не указан";
      copy.append(title, artist);
      select.append(art, copy);

      const remove = document.createElement("button");
      remove.className = "remove-track";
      remove.type = "button";
      remove.textContent = "×";
      remove.title = "Удалить " + track.title;
      remove.setAttribute("aria-label", "Удалить " + track.title + " из библиотеки");
      remove.addEventListener("click", () => removeTrack(track.id));
      row.append(index, select, remove);
      fragment.append(row);
    });
    ui.list.append(fragment);
  }

  function selectAlbumPlaylist(album) {
    restorePending = false;
    playbackTimeSeconds = 0;
    pendingSeekSeconds = null;
    activeAlbumTrack = {
      albumId: album.id, title: album.title, artist: album.artist, videoId: null,
      albumUrl: album.youtubeMusicUrl, playlistId: album.youtubeMusicPlaylistId,
      playlistIndex: 0, fullAlbum: true
    };
    saveUiState();
    updateCurrent();
    if (playerReady && player) {
      player.loadPlaylist({ list: album.youtubeMusicPlaylistId, listType: "playlist", index: 0 });
      setStatus("Загрузка альбома");
      ui.help.textContent = "Воспроизводится весь альбом. Каталог альбомов остаётся открытым.";
    } else {
      setStatus("Подключение к YouTube");
      ui.help.textContent = "Альбом загрузится, когда проигрыватель YouTube будет готов.";
    }
  }

  function selectAlbumTrack(album, title, index) {
    restorePending = false;
    playbackTimeSeconds = 0;
    pendingSeekSeconds = null;
    activeAlbumTrack = {
      albumId: album.id, title, artist: album.artist, videoId: null,
      albumUrl: album.youtubeMusicUrl,
      playlistId: album.youtubeMusicPlaylistId,
      playlistIndex: index,
      fullAlbum: false
    };
    saveUiState();
    updateCurrent();
    renderLibrary();
    if (playerReady && player) {
      player.loadPlaylist({ list: album.youtubeMusicPlaylistId, listType: "playlist", index });
      setStatus("Загрузка выбранной композиции");
      ui.help.textContent = "Воспроизводится «" + title + "» из альбома «" + album.title + "». Элементы управления YouTube доступны в проигрывателе.";
    } else {
      setStatus("Подключение к YouTube");
      ui.help.textContent = "Композиция альбома выбрана. Она загрузится из альбома YouTube Music, когда проигрыватель будет готов.";
    }
  }

  function selectTrack(id) {
    const track = tracks.find((item) => item.id === id);
    if (!track) return;
    selectedId = track.id;
    activeAlbumTrack = null;
    restorePending = false;
    playbackTimeSeconds = 0;
    pendingSeekSeconds = null;
    saveUiState();
    updateCurrent();
    renderLibrary();
    if (playerReady && player) {
      player.loadVideoById(track.videoId);
      setStatus("Загрузка выбранной композиции");
      ui.help.textContent = "Если YouTube запретит встраивание этого видео, открой его непосредственно на YouTube.";
    } else {
      setStatus("Подключение к YouTube");
      ui.help.textContent = "Выбранная композиция будет готова после подключения проигрывателя YouTube.";
    }
  }

  function removeTrack(id) {
    const index = tracks.findIndex((track) => track.id === id);
    if (index < 0) return;
    const wasSelected = selectedId === id;
    tracks = tracks.filter((track) => track.id !== id);
    if (wasSelected) {
      const next = tracks[Math.min(index, tracks.length - 1)] || null;
      selectedId = next ? next.id : null;
      if (playerReady && player) {
        if (next) player.cueVideoById(next.videoId);
        else player.stopVideo();
      }
    }
    saveLibrary();
    saveUiState();
    updateCurrent();
    renderLibrary();
  }

  function moveSelection(direction) {
    if (tracks.length < 2) return;
    const index = tracks.findIndex((track) => track.id === selectedId);
    selectTrack(tracks[(index + direction + tracks.length) % tracks.length].id);
  }

  function playerErrorMessage(code) {
    const errors = {
      2: "YouTube отклонил ID видео.",
      5: "Встроенный HTML5-проигрыватель YouTube сообщил об ошибке.",
      100: "Видео недоступно, закрыто или удалено.",
      101: "Владелец видео запретил воспроизведение на внешних сайтах.",
      150: "The video owner does not allow playback on external sites.",
      153: "YouTube не получил HTTP Referer. Настройка приватности браузера или расширение может удалять этот заголовок."
    };
    return errors[code] || "Ошибка проигрывателя YouTube: " + code + ".";
  }

  function handlePlayerError(event) {
    const code = event.data;
    const message = playerErrorMessage(code);
    setStatus("Ошибка воспроизведения " + code, "error");
    ui.help.textContent = message + " Композицию можно открыть непосредственно на YouTube.";
    showNotice("YouTube не смог воспроизвести эту композицию", message + " Открой видео на YouTube, чтобы проверить его доступность.", code === 5 || code === 153);
    ui.play.textContent = "Воспроизвести выбранную композицию";
    if (readyTimer) clearTimeout(readyTimer);
  }

  function handlePlayerState(event) {
    const state = window.YT.PlayerState;
    if (event.data === state.CUED && pendingSeekSeconds !== null && pendingSeekSeconds > 0) {
      const seekTo = pendingSeekSeconds;
      pendingSeekSeconds = null;
      player.seekTo(seekTo, true);
      playbackTimeSeconds = seekTo;
      saveUiState();
    }
    if (event.data === state.PLAYING) {
      setStatus("Воспроизводится на YouTube", "ready");
      ui.play.textContent = "Пауза";
      hideNotice();
    } else if (event.data === state.PAUSED || event.data === state.ENDED || event.data === state.CUED) {
      if (event.data === state.ENDED) playbackTimeSeconds = 0;
      saveUiState();
      setStatus(event.data === state.ENDED ? "Композиция завершена" : "Готово к воспроизведению", "ready");
      ui.play.textContent = "Воспроизвести выбранную композицию";
    } else if (event.data === state.BUFFERING) {
      setStatus("Буферизация");
    }
  }

  function createPlayer() {
    if (player || !window.YT || !window.YT.Player) return;
    if (retryLoading) {
      updateNoticeProgress("Подготовка проигрывателя YouTube", "The player API is loaded. Waiting for the embedded player to become ready…");
    }
    const track = currentTrack();
    try {
      player = new window.YT.Player("youtube-player", {
        width: 640,
        height: 360,
        videoId: track ? track.videoId : undefined,
        playerVars: { controls: 1, playsinline: 1, rel: 0, autoplay: 0, origin: window.location.origin },
        events: {
          onReady: () => {
            playerReady = true;
            clearTimers();
            setRetryLoading(false);
            updateCurrent();
            setStatus("Проигрыватель YouTube готов", "ready");
            ui.help.textContent = "Подключено к YouTube. Воспроизведение начнётся после выбора композиции или нажатия кнопки Play.";
            hideNotice();
            if (activeAlbumTrack?.playlistId) {
              const playlistOptions = {
                list: activeAlbumTrack.playlistId,
                listType: "playlist",
                index: activeAlbumTrack.playlistIndex
              };
              if (restorePending) {
                player.cuePlaylist(playlistOptions);
                restorePending = false;
              } else {
                player.loadPlaylist(playlistOptions);
              }
            } else {
              const selected = currentTrack();
              if (selected) player.cueVideoById(selected.videoId);
            }
          },
          onStateChange: handlePlayerState,
          onError: handlePlayerError
        }
      });
      readyTimer = window.setTimeout(() => {
        if (!playerReady) {
          setStatus("Проигрыватель YouTube не ответил", "error");
          ui.help.textContent = "API проигрывателя загрузился, но встроенный проигрыватель не перешёл в состояние готовности.";
          showNotice("YouTube не отвечает", "Встроенный проигрыватель не стал готов. Проверь доступность YouTube и повтори попытку.", true);
        }
      }, 20000);
    } catch (error) {
      console.error("Не удалось создать проигрыватель YouTube:", error);
      player = null;
      setStatus("Не удалось создать проигрыватель YouTube", "error");
      showNotice("Не удалось создать проигрыватель YouTube", "API YouTube загрузился, но создать проигрыватель не удалось. Повтори подключение.", true);
    }
  }

  function onYouTubeIframeAPIReady() {
    clearTimers();
    apiScript = null;
    if (retryLoading) {
      updateNoticeProgress("Preparing YouTube player", "YouTube ответил. Инициализируем встроенный проигрыватель…");
    }
    createPlayer();
  }

  function loadYouTubePlayer() {
    if (playerReady) {
      setRetryLoading(false);
      hideNotice();
      return;
    }
    if (!navigator.onLine) {
      setStatus("Нет подключения к сети", "error");
      showNotice("Нет подключения к интернету", "Браузер сообщает об отсутствии сети. Восстанови подключение и повтори попытку.", true);
      return;
    }

    if (player) {
      try { player.destroy(); } catch (error) { console.warn("Could not reset the YouTube player:", error); }
      player = null;
    }
    playerReady = false;
    updateCurrent();

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }
    if (apiScript) return;

    setStatus("Подключение к YouTube");
    ui.help.textContent = "Загружаем официальный проигрыватель YouTube в фоновом режиме.";
    if (retryLoading) {
      updateNoticeProgress("Подключение к YouTube", "Сеть доступна. Загружаем официальный YouTube Player API…");
    }
    apiScript = document.createElement("script");
    apiScript.src = "https://www.youtube.com/iframe_api";
    apiScript.async = true;
    apiScript.onerror = () => {
      apiScript.remove();
      apiScript = null;
      clearTimers();
      setStatus("Нет доступа к YouTube", "error");
      ui.help.textContent = "Браузер не смог загрузить youtube.com/iframe_api. Проверь доступ к сети, DNS, защиту браузера и расширения блокировки содержимого.";
      showNotice("Не удалось подключиться к YouTube", "Не удалось загрузить YouTube Player API. Проверь подключение и блокировщики содержимого, затем повтори попытку.", true);
    };
    document.head.append(apiScript);

    apiTimer = window.setTimeout(() => {
      if (!window.YT || !window.YT.Player) {
        if (apiScript) apiScript.remove();
        apiScript = null;
        clearTimers();
        setStatus("Истекло время ожидания YouTube", "error");
        ui.help.textContent = "YouTube Player API не загрузился за 15 секунд.";
        showNotice("YouTube не отвечает", "Player API не загрузился за 15 секунд. Проверь, доступен ли YouTube в этом браузере, затем повтори попытку.", true);
      }
    }, 15000);
  }

  function retryConnection() {
    if (retryLoading) return;

    setRetryLoading(true);
    setStatus("Повторное подключение к YouTube");
    updateNoticeProgress("Reconnecting to YouTube", "Проверяем подключение к сети…");
    ui.help.textContent = "Запрошено повторное подключение. Проверяем сеть и подключаем проигрыватель YouTube.";

    if (player) {
      try { player.destroy(); } catch (error) { console.warn("Could not reset the player:", error); }
      player = null;
    }
    playerReady = false;
    updateCurrent();

    if (apiScript) {
      apiScript.remove();
      apiScript = null;
    }
    clearTimers();

    loadYouTubePlayer();
  }

  ui.play.addEventListener("click", () => {
    if (!playerReady || !player) return;
    if (player.getPlayerState() === window.YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  });
  ui.retry.addEventListener("click", retryConnection);
  ui.dismiss.addEventListener("click", hideNotice);
  ui.search.value = typeof uiState.search === "string" ? uiState.search : "";
  ui.search.addEventListener("input", () => {
    saveUiState();
    renderLibrary();
  });
  ui.previous.addEventListener("click", () => moveSelection(-1));
  ui.next.addEventListener("click", () => moveSelection(1));

  ui.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const videoId = parseVideoId(ui.url.value);
    if (!videoId) {
      showFormMessage("Введи корректную ссылку YouTube или YouTube Music, ссылку youtu.be либо 11-символьный ID видео.", true);
      ui.url.focus();
      return;
    }
    const track = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "track-" + Date.now(),
      videoId,
      title: ui.inputTitle.value.trim() || "Трек YouTube " + (tracks.length + 1),
      artist: ui.inputArtist.value.trim(),
      addedAt: new Date().toISOString()
    };
    tracks.unshift(track);
    selectedId = track.id;
    saveLibrary();
    saveUiState();
    ui.form.reset();
    showFormMessage("Добавлено в локальную библиотеку.", false);
    updateCurrent();
    renderLibrary();
    if (playerReady && player) player.cueVideoById(track.videoId);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      ui.search.focus();
    }
  });

  window.addEventListener("scroll", () => {
    if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
    scrollSaveTimer = window.setTimeout(saveUiState, 180);
  }, { passive: true });

  window.addEventListener("pagehide", saveUiState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveUiState();
  });
  window.setInterval(() => {
    if (playerReady && player && player.getPlayerState() === window.YT.PlayerState.PLAYING) {
      saveUiState();
    }
  }, 2000);

  window.addEventListener("offline", () => {
    setStatus("Нет подключения к сети", "error");
    showNotice("Нет подключения к интернету", "Your browser reports that it is offline. Проигрыватель повторит попытку автоматически после восстановления подключения.", false);
  });

  window.addEventListener("online", () => {
    if (playerReady) {
      hideNotice();
      setStatus("Проигрыватель YouTube готов", "ready");
    } else {
      showNotice("Подключение восстановлено", "Повторное подключение к YouTube…", false);
      retryConnection();
    }
  });

  window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
  updateCurrent();
  renderLibrary();
  if (Number.isFinite(uiState.scrollY) && uiState.scrollY > 0) {
    window.requestAnimationFrame(() => window.scrollTo(0, uiState.scrollY));
  }

  // Connect in the background; do not start audio automatically.
  loadYouTubePlayer();
})();
