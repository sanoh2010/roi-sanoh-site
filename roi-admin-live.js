(function () {
  const API_BASE = window.ROI_API_BASE || "https://integration-immediate-dice-gap.trycloudflare.com";
  const SITE_NAME = "ROI_ SANOH_OFFICIEL";
  let latestState = null;
  let isSeekingBySystem = false;

  function enforceSiteNameOnly() {
    document.title = SITE_NAME;
    const topEl = Array.from(document.querySelectorAll("h1, header *")).find((el) => {
      const t = (el.textContent || "").trim().toUpperCase();
      return t && t.includes("ROI_") && t.includes("OFFICIEL");
    });
    if (topEl && !topEl.dataset.roiNameLocked) {
      topEl.dataset.roiNameLocked = "1";
      topEl.textContent = SITE_NAME;
      const parent = topEl.parentElement;
      if (parent && parent.tagName !== "BODY") {
        Array.from(parent.children).forEach((child) => {
          if (child !== topEl && !child.contains(topEl)) {
            const ct = (child.textContent || "").trim().toLowerCase();
            if (ct && ct !== "se connecter") child.remove();
          }
        });
      }
    }
  }

  function hookConnect() {
    const btn = Array.from(document.querySelectorAll("button, a")).find(
      (el) => (el.textContent || "").trim().toLowerCase() === "se connecter"
    );
    if (btn && !btn.dataset.roiAdminPageHooked) {
      btn.dataset.roiAdminPageHooked = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "./admin.html";
      });
    }
  }

  function keepOnlyNames() {
    document.querySelectorAll("h2, h3, h4, strong, .title, .name").forEach((h) => {
      const txt = (h.textContent || "").trim();
      if (!txt || txt.toUpperCase() === SITE_NAME.toUpperCase() || txt.toUpperCase() === "SE CONNECTER") return;
      const card = h.closest("div, section, article, li");
      if (!card || card.dataset.roiNamesCleaned || card.querySelector("video")) return;
      if (card.querySelector("p, button, a, span")) {
        card.dataset.roiNamesCleaned = "1";
        card.querySelectorAll("span, small, p, button, a").forEach((el) => {
          if (el !== h && !h.contains(el)) el.remove();
        });
      }
    });
  }
  function findTargets() {
    const video = document.querySelector("video");
    const adBox = Array.from(document.querySelectorAll("div, section")).find((el) => {
      const t = (el.textContent || "").toUpperCase();
      return (t.includes("VOTRE PUBLICITÉ ICI") || t.includes("PUBLICITÉS - ADMIN")) && el.children.length <= 3;
    });
    return { video, adBox };
  }

  function renderAd(ad, adBox) {
    if (!ad || !adBox) return;
    let target = adBox.querySelector("[data-roi-ad-view='1']");
    if (!target) {
      const inner = adBox.lastElementChild || adBox;
      target = document.createElement("div");
      target.dataset.roiAdView = "1";
      target.style.cssText = "width:100%;min-height:90px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px;text-align:center;box-sizing:border-box;";
      inner.innerHTML = "";
      inner.appendChild(target);
    }
    if (ad.mode === "photo" && ad.imageUrl) {
      target.style.background = "#111827";
      target.style.color = "#ffffff";
      target.innerHTML = `<img src="${ad.imageUrl}" alt="Statut Pub" style="max-width:100%;max-height:140px;border-radius:6px;object-fit:cover;margin-bottom:6px;" /><div style="font-weight:700;font-size:13px;white-space:pre-wrap;">${ad.text || ""}</div>`;
    } else if (ad.text) {
      target.style.background = ad.bgColor || "#0f766e";
      target.style.color = ad.textColor || "#ffffff";
      target.innerHTML = `<div style="font-weight:700;font-size:13px;white-space:pre-wrap;">${ad.text}</div>`;
    }
  }

  function renderLive(live, video) {
    if (!live || !live.currentItem || !video) return;
    video.controls = false;
    video.playsInline = true;
    video.autoplay = true;
    if (video.src !== live.currentItem.url) video.src = live.currentItem.url;
    if (!video.dataset.roiVisitorLock) {
      video.dataset.roiVisitorLock = "1";
      video.addEventListener("pause", () => { if (latestState && !latestState.live.isPaused) video.play().catch(() => {}); });
      video.addEventListener("seeking", () => {
        if (!isSeekingBySystem && latestState) {
          isSeekingBySystem = true;
          video.currentTime = Number(latestState.live.currentTimeSec) || 0;
          setTimeout(() => { isSeekingBySystem = false; }, 120);
        }
      });
    }
    const targetTime = Number(live.currentTimeSec) || 0;
    if (Math.abs((video.currentTime || 0) - targetTime) > 2) {
      isSeekingBySystem = true;
      video.currentTime = targetTime;
      setTimeout(() => { isSeekingBySystem = false; }, 120);
    }
    if (live.isPaused) { if (!video.paused) video.pause(); }
    else if (video.paused) { video.play().catch(() => {}); }
  }

  async function loop() {
    enforceSiteNameOnly();
    hookConnect();
    keepOnlyNames();
    try {
      const res = await fetch(`${API_BASE}/api/state`);
      const data = await res.json();
      if (!data.ok) return;
      latestState = data;
      const { video, adBox } = findTargets();
      renderAd(data.ad, adBox);
      renderLive(data.live, video);
    } catch (_) {}
  }

  enforceSiteNameOnly();
  hookConnect();
  keepOnlyNames();
  loop();
  setInterval(loop, 2500);
})();
