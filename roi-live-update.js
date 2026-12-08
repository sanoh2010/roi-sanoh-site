(() => {
  const ADS_KEY = "ROI_SANOH_MANUAL_ADS_V1";
  const LIVE_KEY = "ROI_SANOH_LIVE_STREAMS_V1";

  const pubsSection = document.getElementById("roi-top-admin-pubs");
  const liveFeed = document.getElementById("roi-studio-live-feed");
  const filterButtons = Array.from(document.querySelectorAll("[data-roi-filter]"));

  let activeFilter = "matchs";
  let currentStreams = [];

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
      if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "");
      if (u.hostname.includes("youtube.com")) {
        if (u.searchParams.get("v")) return u.searchParams.get("v");
        const parts = u.pathname.split("/").filter(Boolean);
        const i = parts.findIndex((p) => p === "embed" || p === "live" || p === "shorts");
        if (i !== -1 && parts[i + 1]) return parts[i + 1];
      }
    } catch (_) {}
    return null;
  }

  function loadStreams() {
    try {
      const saved = JSON.parse(localStorage.getItem(LIVE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  function renderStreams() {
    if (!liveFeed) return;
    const list = currentStreams.filter((item) => {
      if (!item || !item.url) return false;
      if (activeFilter === "tout") return true;
      return (item.category || "matchs") === activeFilter;
    });

    if (!list.length) {
      liveFeed.innerHTML = `<div style="padding:16px;text-align:center;">Aucun flux actif dans cette rubrique (${activeFilter}).</div>`;
      return;
    }

    liveFeed.innerHTML = "";

    list.forEach((item) => {
      const card = document.createElement("div");
      card.className = "roi-live-card";
      card.style.cssText = "background:#090d16;border:1px solid #1e293b;border-radius:10px;padding:10px;margin-bottom:12px;";

      const title = document.createElement("div");
      title.textContent = item.titre || "Direct";
      title.style.cssText = "font-weight:700;margin-bottom:8px;";
      card.appendChild(title);

      const url = String(item.url).trim();
      const ytId = getYouTubeId(url);

      if (window.location.protocol === "https:" && url.startsWith("http://")) {
        const warn = document.createElement("div");
        warn.textContent = "Lien HTTP bloqué sur HTTPS : utilise un lien HTTPS.";
        warn.style.cssText = "color:#f87171;padding:12px;";
        card.appendChild(warn);
        liveFeed.appendChild(card);
        return;
      }

      if (ytId) {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&playsinline=1`;
        iframe.style.cssText = "width:100%;aspect-ratio:16/9;border:0;border-radius:8px;";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        card.appendChild(iframe);
      } else {
        const video = document.createElement("video");
        video.controls = true;
        video.autoplay = true;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute("webkit-playsinline", "");
        video.style.cssText = "width:100%;aspect-ratio:16/9;background:#000;border-radius:8px;";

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
          video.addEventListener("loadedmetadata", () => {
            video.play().catch(() => {});
          }, { once: true });
        }

        const unmuteBtn = document.createElement("button");
        unmuteBtn.type = "button";
        unmuteBtn.textContent = "🔊 Son";
        unmuteBtn.style.cssText = "margin-top:8px;padding:6px 10px;border-radius:6px;cursor:pointer;";
        unmuteBtn.addEventListener("click", () => {
          video.muted = false;
          video.play().catch(() => {});
        });

        card.appendChild(video);
        card.appendChild(unmuteBtn);
      }

      liveFeed.appendChild(card);
    });
  }

  window.roiSetStreams = function (items) {
    currentStreams = Array.isArray(items) ? items : [];
    localStorage.setItem(LIVE_KEY, JSON.stringify(currentStreams));
    renderStreams();
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.roiFilter || "tout";
      renderStreams();
    });
  });

  currentStreams = loadStreams();
  renderManualAds();
  renderStreams();
})();
