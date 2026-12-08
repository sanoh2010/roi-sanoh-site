(() => {
  const ADS_KEY = "ROI_SANOH_MANUAL_ADS_V1";
  const LIVE_KEY = "ROI_SANOH_LIVE_STREAMS_V1";
  const ROTATION_SECONDS = 10;

  // Vidéos YouTube fiables (défilement 10s en boucle)
  const DEFAULT_VIDEOS = [
    {
      id: "yt-pub-1",
      category: "pubs",
      badge: "📣 PUB 10S",
      titre: "Pub Flash #1 — Direct & Matchs",
      info: "Publicité 10s",
      url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
    },
    {
      id: "yt-pub-2",
      category: "pubs",
      badge: "📣 PUB SPONSOR 10S",
      titre: "Pub Flash #2 — Spécial Studio Live",
      info: "Publicité 10s",
      url: "https://www.youtube.com/watch?v=jNQXAC9IVRw"
    },
    {
      id: "yt-match-1",
      category: "matchs",
      badge: "⚽ MATCH 10S",
      titre: "Temps forts & Direct — Extrait 10s",
      info: "Football / Match",
      url: "https://www.youtube.com/watch?v=ScMzIvxBSi4"
    },
    {
      id: "yt-serie-1",
      category: "series",
      badge: "📺 SÉRIE 10S",
      titre: "Épisode à l'affiche — Extrait 10s",
      info: "Série / Programme",
      url: "https://www.youtube.com/watch?v=C0DPdy98e4c"
    }
  ];

  const pubsSection = document.getElementById("roi-top-admin-pubs");
  const liveFeed = document.getElementById("roi-studio-live-feed");
  const topTvMedia = document.getElementById("roiTvMedia");
  const topTvTitle = document.getElementById("roiTvNowTitle");
  const topTvMeta = document.getElementById("roiTvNowMeta");
  const filterButtons = Array.from(document.querySelectorAll("[data-roi-filter]"));

  let activeFilter = "tout";
  let currentStreams = [];
  let currentIndex = 0;
  let secondsLeft = ROTATION_SECONDS;
  let rotationTimer = null;
  let countdownTimer = null;

  function moveStudioToTop() {
    if (!liveFeed) return;
    const cardBox = liveFeed.closest("section, article, .card, .box, .panel, [class*='card'], [class*='box'], [class*='panel']") || liveFeed.parentElement;
    if (!cardBox || !cardBox.parentElement) return;
    const parent = cardBox.parentElement;
    parent.style.display = "flex";
    parent.style.flexDirection = "column";
    cardBox.style.order = "-1";
  }

  function normalizeItem(item, idx = 0) {
    if (!item || typeof item !== "object") return null;
    const rawUrl = String(item.url || item.streamUrl || "").trim();
    if (!rawUrl) return null;

    // Évite les anciens liens Google Storage cassés qui affichent l'icône grisée
    if (rawUrl.includes("commondatastorage.googleapis.com/gtv-videos-bucket/sample/")) {
      return null;
    }

    const rawCat = String(item.category || item.cat || "pubs").toLowerCase().trim();
    const category = ["pubs", "matchs", "series", "films"].includes(rawCat) ? rawCat : "pubs";

    return {
      id: item.id || `vid-${idx}-${Date.now()}`,
      category,
      badge: item.badge || (category === "pubs" ? "📣 PUB 10S" : "🎬 STUDIO LIVE"),
      titre: String(item.titre || item.title || `Vidéo #${idx + 1}`).trim(),
      info: String(item.info || "Diffusion automatique 10s").trim(),
      url: rawUrl
    };
  }

  function loadAds() {
    try {
      const raw = JSON.parse(localStorage.getItem(ADS_KEY) || "[]");
      return Array.isArray(raw)
        ? raw.filter((a) => a && typeof a.image === "string" && a.image.trim() !== "")
        : [];
    } catch (_) {
      return [];
    }
  }

  function renderManualAds() {
    if (!pubsSection) return;
    const ads = loadAds();
    if (!ads.length) {
      pubsSection.innerHTML = "";
      pubsSection.style.display = "none";
      return;
    }

    pubsSection.style.display = "block";
    pubsSection.innerHTML = ads
      .map((ad, idx) => {
        const imgTag = `<img src="${ad.image.trim()}" alt="${ad.titre || "Pub #" + (idx + 1)}" style="width:100%;max-height:340px;object-fit:cover;border-radius:10px;display:block;" />`;
        const caption = ad.titre ? `<div style="margin-top:6px;font-weight:600;">${ad.titre}</div>` : "";
        const wrapped = ad.lien
          ? `<a href="${ad.lien.trim()}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;">${imgTag}${caption}</a>`
          : `${imgTag}${caption}`;
        return `<div class="roi-manual-ad-card" style="margin-bottom:12px;">${wrapped}</div>`;
      })
      .join("");
  }

  window.roiAddAd = function (ad) {
    if (!ad || !ad.image) return;
    const ads = loadAds();
    ads.push({
      image: String(ad.image).trim(),
      titre: ad.titre ? String(ad.titre).trim() : "",
      lien: ad.lien ? String(ad.lien).trim() : ""
    });
    localStorage.setItem(ADS_KEY, JSON.stringify(ads));
    renderManualAds();
  };

  window.roiSetAds = function (list) {
    const clean = Array.isArray(list)
      ? list.filter((a) => a && a.image).map((a) => ({
          image: String(a.image).trim(),
          titre: a.titre ? String(a.titre).trim() : "",
          lien: a.lien ? String(a.lien).trim() : ""
        }))
      : [];
    localStorage.setItem(ADS_KEY, JSON.stringify(clean));
    renderManualAds();
  };

  window.roiClearAds = function () {
    localStorage.removeItem(ADS_KEY);
    renderManualAds();
  };

  function getYouTubeId(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "").split("/")[0] || null;
      if (u.hostname.includes("youtube.com")) {
        if (u.searchParams.get("v")) return u.searchParams.get("v");
        const parts = u.pathname.split("/").filter(Boolean);
        const i = parts.findIndex((p) => ["embed", "live", "shorts", "v"].includes(p));
        if (i !== -1 && parts[i + 1]) return parts[i + 1];
      }
    } catch (_) {}
    return null;
  }

  function buildPlayerElement(url, heightCss) {
    const ytId = getYouTubeId(url);
    if (ytId) {
      const wrap = document.createElement("div");
      wrap.style.cssText = `width:100%;height:${heightCss};position:relative;background:#000;border-radius:8px;overflow:hidden;`;

      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1`;
      iframe.style.cssText = "width:100%;height:100%;border:0;display:block;";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
      iframe.allowFullscreen = true;

      const ytLink = document.createElement("a");
      ytLink.href = `https://www.youtube.com/watch?v=${ytId}`;
      ytLink.target = "_blank";
      ytLink.rel = "noopener noreferrer";
      ytLink.textContent = "▶ Ouvrir sur YouTube";
      ytLink.style.cssText = "position:absolute;bottom:8px;right:8px;background:rgba(15,23,42,0.88);color:#fff;text-decoration:none;font-size:12px;font-weight:700;padding:5px 9px;border-radius:6px;border:1px solid #334155;";

      wrap.appendChild(iframe);
      wrap.appendChild(ytLink);
      return wrap;
    }

    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("webkit-playsinline", "");
    video.style.cssText = `width:100%;height:${heightCss};object-fit:cover;background:#000;border-radius:8px;display:block;`;

    const isHls = url.toLowerCase().includes(".m3u8");
    if (isHls && window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({ enableWorker: true });
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
    } else {
      video.src = url;
      video.addEventListener(
        "loadedmetadata",
        () => {
          video.play().catch(() => {});
        },
        { once: true }
      );
    }

    video.addEventListener("ended", () => {
      advanceNextVideo();
    });

    return video;
  }

  function loadLocalStreams() {
    try {
      const saved = JSON.parse(localStorage.getItem(LIVE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.map((it, idx) => normalizeItem(it, idx)).filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  async function loadRemoteStreams() {
    const endpoints = ["/api/tv/streams", "tv-streams.json"];
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        const list = Array.isArray(data) ? data : (Array.isArray(data?.streams) ? data.streams : []);
        const normalized = list.map((it, idx) => normalizeItem(it, idx)).filter(Boolean);
        if (normalized.length) return normalized;
      } catch (_) {}
    }
    return [];
  }

  function getFilteredPlaylist() {
    const base = currentStreams.length ? currentStreams : DEFAULT_VIDEOS;
    if (activeFilter === "tout" || activeFilter === "all") return base;
    const filtered = base.filter((item) => item.category === activeFilter);
    return filtered.length ? filtered : base;
  }

  function clearRotationTimers() {
    if (rotationTimer) {
      clearTimeout(rotationTimer);
      rotationTimer = null;
    }
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function advanceNextVideo() {
    const playlist = getFilteredPlaylist();
    if (!playlist.length) return;
    currentIndex = (currentIndex + 1) % playlist.length;
    renderCurrentVideo();
  }

  function startRotationCycle(playlist) {
    clearRotationTimers();
    if (playlist.length <= 1) return;

    secondsLeft = ROTATION_SECONDS;
    const badgeEl = document.getElementById("roi-rotation-countdown");
    if (badgeEl) badgeEl.textContent = `Suivante dans ${secondsLeft}s`;

    countdownTimer = setInterval(() => {
      secondsLeft = Math.max(0, secondsLeft - 1);
      const el = document.getElementById("roi-rotation-countdown");
      if (el) el.textContent = `Suivante dans ${secondsLeft}s`;
    }, 1000);

    rotationTimer = setTimeout(() => {
      advanceNextVideo();
    }, ROTATION_SECONDS * 1000);
  }

  function syncTopTvSlot(item, playlist) {
    if (topTvTitle) {
      topTvTitle.textContent = `${item.badge} — ${item.titre}`;
    }
    if (topTvMeta) {
      topTvMeta.textContent = `Vidéo ${currentIndex + 1}/${playlist.length} • Rotation automatique toutes les ${ROTATION_SECONDS}s`;
    }
    if (topTvMedia) {
      topTvMedia.innerHTML = "";
      topTvMedia.appendChild(buildPlayerElement(item.url, "100%"));
    }
  }

  function renderCurrentVideo() {
    moveStudioToTop();
    const playlist = getFilteredPlaylist();
    if (!playlist.length) return;

    if (currentIndex >= playlist.length) {
      currentIndex = 0;
    }

    const item = playlist[currentIndex];
    const url = item.url;

    syncTopTvSlot(item, playlist);

    if (liveFeed) {
      liveFeed.innerHTML = "";

      const card = document.createElement("div");
      card.className = "roi-live-card";
      card.style.cssText = "background:#090d16;border:1px solid #1e293b;border-radius:12px;padding:12px;margin-bottom:12px;";

      const header = document.createElement("div");
      header.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;";

      const titleEl = document.createElement("div");
      titleEl.textContent = `${item.badge} — ${item.titre}`;
      titleEl.style.cssText = "font-weight:700;font-size:15px;";

      const metaRight = document.createElement("div");
      metaRight.style.cssText = "display:flex;align-items:center;gap:8px;font-size:12px;";

      const countEl = document.createElement("span");
      countEl.textContent = `Vidéo ${currentIndex + 1}/${playlist.length}`;
      countEl.style.cssText = "background:#1e293b;padding:4px 8px;border-radius:999px;";

      const timerEl = document.createElement("span");
      timerEl.id = "roi-rotation-countdown";
      timerEl.textContent = playlist.length > 1 ? `Suivante dans ${ROTATION_SECONDS}s` : "Boucle 10s";
      timerEl.style.cssText = "background:#2563eb;color:#fff;padding:4px 8px;border-radius:999px;font-weight:600;";

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.textContent = "⏭ Suivante";
      nextBtn.style.cssText = "background:#0f172a;color:#fff;border:1px solid #334155;padding:4px 10px;border-radius:6px;cursor:pointer;";
      nextBtn.addEventListener("click", () => {
        advanceNextVideo();
      });

      metaRight.appendChild(countEl);
      metaRight.appendChild(timerEl);
      metaRight.appendChild(nextBtn);
      header.appendChild(titleEl);
      header.appendChild(metaRight);
      card.appendChild(header);

      if (window.location.protocol === "https:" && url.startsWith("http://")) {
        const warn = document.createElement("div");
        warn.textContent = "Lien HTTP non sécurisé sur HTTPS — passage automatique à la vidéo suivante...";
        warn.style.cssText = "color:#f87171;padding:12px;";
        card.appendChild(warn);
        liveFeed.appendChild(card);
        clearRotationTimers();
        rotationTimer = setTimeout(advanceNextVideo, 2000);
        return;
      }

      card.appendChild(buildPlayerElement(url, "220px"));
      liveFeed.appendChild(card);
    }

    startRotationCycle(playlist);
  }

  window.roiSetStreams = function (items) {
    const clean = Array.isArray(items)
      ? items.map((it, idx) => normalizeItem(it, idx)).filter(Boolean)
      : [];
    currentStreams = clean.length ? clean : DEFAULT_VIDEOS;
    localStorage.setItem(LIVE_KEY, JSON.stringify(currentStreams));
    currentIndex = 0;
    renderCurrentVideo();
  };

  window.roiAddStream = function (item) {
    const norm = normalizeItem(item, currentStreams.length);
    if (!norm) return;
    const base = currentStreams.length ? [...currentStreams] : [...DEFAULT_VIDEOS];
    base.unshift(norm);
    window.roiSetStreams(base);
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.roiFilter || "tout";
      currentIndex = 0;
      renderCurrentVideo();
    });
  });

  async function init() {
    moveStudioToTop();
    renderManualAds();
    const local = loadLocalStreams();
    currentStreams = local.length ? local : DEFAULT_VIDEOS;
    localStorage.setItem(LIVE_KEY, JSON.stringify(currentStreams));
    renderCurrentVideo();

    const remote = await loadRemoteStreams();
    if (remote.length) {
      const seenUrls = new Set();
      const merged = [];
      for (const v of [...local, ...remote]) {
        if (!seenUrls.has(v.url)) {
          seenUrls.add(v.url);
          merged.push(v);
        }
      }
      if (merged.length) {
        currentStreams = merged;
        localStorage.setItem(LIVE_KEY, JSON.stringify(currentStreams));
        currentIndex = 0;
        renderCurrentVideo();
      }
    }
  }

  init();
})();
