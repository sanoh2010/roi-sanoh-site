(function () {
  // Remplace cette URL par l'URL publique de ton backend quand il est en ligne (ex: https://ton-backend.onrender.com)
  // En local sur ton téléphone, laisse http://localhost:3000
  const API_BASE = window.ROI_API_BASE || "http://localhost:3000";

  let adminToken = sessionStorage.getItem("roi_site_admin_token") || "";
  let latestState = null;
  let uploadedAdPhoto = "";
  let isSeekingBySystem = false;

  // Créer une modale de connexion propre
  const modal = document.createElement("div");
  modal.id = "roiLoginModal";
  modal.style.cssText =
    "position:fixed;inset:0;background:rgba(0,0,0,.78);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px;";
  modal.innerHTML = `
    <div style="background:#111b21;color:#fff;border:1px solid #2a3942;border-radius:14px;padding:18px;width:100%;max-width:360px;font-family:system-ui,sans-serif;">
      <div style="font-weight:700;font-size:16px;margin-bottom:10px;">Connexion Admin</div>
      <input id="roiAdminPwdInput" type="password" placeholder="Mot de passe admin"
        style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#fff;margin-bottom:10px;box-sizing:border-box;" />
      <div id="roiAdminPwdErr" style="color:#f87171;font-size:13px;min-height:18px;margin-bottom:8px;"></div>
      <div style="display:flex;gap:8px;">
        <button id="roiAdminPwdSubmit" type="button"
          style="flex:1;padding:9px 12px;border:none;border-radius:8px;background:#00a884;color:#061310;font-weight:700;cursor:pointer;">Valider</button>
        <button id="roiAdminPwdCancel" type="button"
          style="padding:9px 12px;border:none;border-radius:8px;background:#334155;color:#fff;font-weight:600;cursor:pointer;">Annuler</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Créer le panneau admin (caché tant que non connecté)
  const panel = document.createElement("div");
  panel.id = "roiAdminLivePanel";
  panel.style.cssText =
    "display:none;max-width:920px;margin:14px auto;background:#111b21;color:#e9edef;border:2px solid #00a884;border-radius:14px;padding:16px;font-family:system-ui,sans-serif;";
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
      <strong style="color:#34d399;font-size:16px;">CONTRÔLE ADMIN — DIRECT & PUBLICITÉS</strong>
      <button id="roiAdminLogoutBtn" type="button"
        style="padding:7px 12px;border:none;border-radius:8px;background:#334155;color:#fff;font-weight:600;cursor:pointer;">Déconnexion</button>
    </div>

    <div style="border-top:1px solid #222e35;padding-top:12px;margin-top:10px;">
      <div style="font-weight:700;margin-bottom:8px;">Publicité (Style Statut WhatsApp)</div>
      <select id="roiAdMode" style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;margin-bottom:8px;">
        <option value="color">Couleur seulement (texte sur fond couleur)</option>
        <option value="photo">Photo statut WhatsApp (photo + texte)</option>
      </select>
      <div id="roiAdPhotoWrap" style="display:none;margin-bottom:8px;">
        <input id="roiAdFile" type="file" accept="image/*" style="width:100%;margin-bottom:6px;color:#cbd5e1;" />
        <input id="roiAdPhotoUrl" type="text" placeholder="Ou lien image (https://...)"
          style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;box-sizing:border-box;" />
      </div>
      <textarea id="roiAdText" rows="2" placeholder="Texte de la publicité..."
        style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;margin-bottom:8px;box-sizing:border-box;"></textarea>
      <div id="roiAdColorWrap" style="display:flex;gap:12px;margin-bottom:10px;">
        <label style="font-size:13px;">Fond <input id="roiAdBg" type="color" value="#1d4ed8" /></label>
        <label style="font-size:13px;">Texte <input id="roiAdFg" type="color" value="#ffffff" /></label>
      </div>
      <button id="roiPublishAdBtn" type="button"
        style="padding:9px 14px;border:none;border-radius:8px;background:#00a884;color:#061310;font-weight:700;cursor:pointer;">Publier / Changer la pub</button>
      <span id="roiAdStatus" style="margin-left:10px;font-size:13px;color:#34d399;"></span>
    </div>

    <div style="border-top:1px solid #222e35;padding-top:12px;margin-top:14px;">
      <div style="font-weight:700;margin-bottom:8px;">Écran TV en Direct (Plusieurs liens & Pause Admin uniquement)</div>
      <div style="margin-bottom:10px;">
        <button id="roiTogglePauseBtn" type="button"
          style="padding:9px 14px;border:none;border-radius:8px;background:#f59e0b;color:#111827;font-weight:700;cursor:pointer;">Mettre en pause (Admin)</button>
      </div>
      <input id="roiVidTitle" type="text" placeholder="Titre du direct (optionnel)"
        style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;margin-bottom:8px;box-sizing:border-box;" />
      <textarea id="roiVidUrls" rows="2" placeholder="Colle un ou plusieurs liens vidéo (1 lien par ligne)"
        style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;margin-bottom:8px;box-sizing:border-box;"></textarea>
      <input id="roiVidDuration" type="number" min="0" placeholder="Durée en secondes (optionnel, ex: 120)"
        style="width:100%;padding:9px;border-radius:8px;background:#202c33;color:#fff;border:1px solid #334155;margin-bottom:8px;box-sizing:border-box;" />
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <button id="roiAddVidBtn" type="button"
          style="padding:9px 14px;border:none;border-radius:8px;background:#00a884;color:#061310;font-weight:700;cursor:pointer;">Ajouter lien(s)</button>
        <button id="roiAddPlayVidBtn" type="button"
          style="padding:9px 14px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">Ajouter et diffuser</button>
      </div>
      <div id="roiVidStatus" style="font-size:13px;color:#34d399;margin-bottom:8px;"></div>
      <div id="roiLinksContainer"></div>
    </div>
  `;
  document.body.appendChild(panel);

  function findConnectButton() {
    const btns = Array.from(document.querySelectorAll("button, a"));
    return btns.find((el) => (el.textContent || "").trim().toLowerCase() === "se connecter");
  }

  function findVideoAndAdElements() {
    let video = document.querySelector("video");
    const allNodes = Array.from(document.querySelectorAll("div, section"));
    const adCandidate = allNodes.find((el) => {
      const txt = (el.textContent || "").toUpperCase();
      return (txt.includes("VOTRE PUBLICITÉ ICI") || txt.includes("ÉCRAN PUBLICITÉ")) && el.children.length <= 4;
    });
    return { video, adCandidate };
  }

  function applyAdminRoleUI() {
    const isAdmin = Boolean(adminToken);
    panel.style.display = isAdmin ? "block" : "none";
    const { video } = findVideoAndAdElements();
    if (video) {
      video.controls = isAdmin;
      if (!isAdmin) {
        video.autoplay = true;
        video.playsInline = true;
      }
    }
  }

  function hookLoginButton() {
    const btn = findConnectButton();
    if (btn && !btn.dataset.roiHooked) {
      btn.dataset.roiHooked = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById("roiAdminPwdErr").textContent = "";
        document.getElementById("roiAdminPwdInput").value = "";
        modal.style.display = "flex";
        document.getElementById("roiAdminPwdInput").focus();
      });
    }
  }

  document.getElementById("roiAdminPwdCancel").addEventListener("click", () => {
    modal.style.display = "none";
  });

  document.getElementById("roiAdminPwdSubmit").addEventListener("click", async () => {
    const password = document.getElementById("roiAdminPwdInput").value;
    const errEl = document.getElementById("roiAdminPwdErr");
    errEl.textContent = "";
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        errEl.textContent = data.error || "Mot de passe incorrect.";
        return;
      }
      adminToken = data.token;
      sessionStorage.setItem("roi_site_admin_token", adminToken);
      modal.style.display = "none";
      applyAdminRoleUI();
      syncState();
    } catch (_) {
      errEl.textContent = "Impossible de joindre le serveur.";
    }
  });

  document.getElementById("roiAdminLogoutBtn").addEventListener("click", () => {
    adminToken = "";
    sessionStorage.removeItem("roi_site_admin_token");
    applyAdminRoleUI();
  });

  document.getElementById("roiAdMode").addEventListener("change", (e) => {
    const isPhoto = e.target.value === "photo";
    document.getElementById("roiAdPhotoWrap").style.display = isPhoto ? "block" : "none";
    document.getElementById("roiAdColorWrap").style.display = isPhoto ? "none" : "flex";
  });

  document.getElementById("roiAdFile").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { uploadedAdPhoto = r.result; };
    r.readAsDataURL(f);
  });

  document.getElementById("roiPublishAdBtn").addEventListener("click", async () => {
    const statusEl = document.getElementById("roiAdStatus");
    statusEl.textContent = "";
    const mode = document.getElementById("roiAdMode").value;
    const text = document.getElementById("roiAdText").value;
    const bgColor = document.getElementById("roiAdBg").value;
    const textColor = document.getElementById("roiAdFg").value;
    const imageUrl = uploadedAdPhoto || document.getElementById("roiAdPhotoUrl").value.trim() || (latestState?.ad?.imageUrl || "");

    const res = await fetch(`${API_BASE}/api/admin/ad`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` },
      body: JSON.stringify({ mode, text, bgColor, textColor, imageUrl })
    });
    const data = await res.json();
    if (data.ok) {
      uploadedAdPhoto = "";
      statusEl.textContent = "Publié !";
      syncState();
    } else {
      statusEl.textContent = data.error || "Erreur";
    }
  });

  document.getElementById("roiTogglePauseBtn").addEventListener("click", async () => {
    await fetch(`${API_BASE}/api/admin/live/toggle-pause`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${adminToken}` }
    });
    syncState();
  });

  async function sendLinks(switchNow) {
    const statusEl = document.getElementById("roiVidStatus");
    statusEl.textContent = "";
    const title = document.getElementById("roiVidTitle").value;
    const url = document.getElementById("roiVidUrls").value;
    const durationSec = document.getElementById("roiVidDuration").value;
    const res = await fetch(`${API_BASE}/api/admin/live/links`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` },
      body: JSON.stringify({ title, url, durationSec, switchNow })
    });
    const data = await res.json();
    if (data.ok) {
      document.getElementById("roiVidUrls").value = "";
      statusEl.textContent = switchNow ? "Ajouté et diffusé !" : "Ajouté à la liste !";
      syncState();
    } else {
      statusEl.textContent = data.error || "Erreur";
    }
  }

  document.getElementById("roiAddVidBtn").addEventListener("click", () => sendLinks(false));
  document.getElementById("roiAddPlayVidBtn").addEventListener("click", () => sendLinks(true));

  window.roiSelectLink = async function (idx) {
    await fetch(`${API_BASE}/api/admin/live/select`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` },
      body: JSON.stringify({ index: idx })
    });
    syncState();
  };

  window.roiRemoveLink = async function (idx) {
    await fetch(`${API_BASE}/api/admin/live/remove`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminToken}` },
      body: JSON.stringify({ index: idx })
    });
    syncState();
  };

  function renderAdOnPage(ad, adCandidate) {
    if (!adCandidate || !ad) return;
    let displayBox = document.getElementById("roiRenderedAdBox");
    if (!displayBox) {
      displayBox = document.createElement("div");
      displayBox.id = "roiRenderedAdBox";
      displayBox.style.cssText =
        "width:100%;height:100%;min-height:110px;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px;text-align:center;box-sizing:border-box;";
      adCandidate.innerHTML = "";
      adCandidate.appendChild(displayBox);
    }

    if (ad.mode === "photo" && ad.imageUrl) {
      displayBox.style.background = "#111b21";
      displayBox.style.color = "#ffffff";
      displayBox.innerHTML = `
        <img src="${ad.imageUrl}" alt="Statut Pub" style="max-width:100%;max-height:150px;border-radius:6px;object-fit:cover;margin-bottom:6px;" />
        <div style="font-weight:700;font-size:13px;white-space:pre-wrap;">${ad.text || ""}</div>
      `;
    } else {
      displayBox.style.background = ad.bgColor || "#1d4ed8";
      displayBox.style.color = ad.textColor || "#ffffff";
      displayBox.innerHTML = `<div style="font-weight:700;font-size:14px;white-space:pre-wrap;">${ad.text || ""}</div>`;
    }
  }

  function renderLiveOnPage(live, video) {
    if (!live || !live.currentItem) return;
    if (video) {
      if (video.src !== live.currentItem.url) {
        video.src = live.currentItem.url;
      }
      if (!video.dataset.roiGuardBound) {
        video.dataset.roiGuardBound = "1";
        video.addEventListener("pause", () => {
          if (!adminToken && latestState && !latestState.live.isPaused) {
            video.play().catch(() => {});
          }
        });
        video.addEventListener("seeking", () => {
          if (!adminToken && !isSeekingBySystem && latestState) {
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

      if (live.isPaused) {
        if (!video.paused) video.pause();
      } else {
        if (video.paused) video.play().catch(() => {});
      }
    }

    const pauseBtn = document.getElementById("roiTogglePauseBtn");
    if (pauseBtn) {
      pauseBtn.textContent = live.isPaused ? "Reprendre le direct (Admin)" : "Mettre en pause (Admin)";
    }

    const listEl = document.getElementById("roiLinksContainer");
    if (listEl) {
      listEl.innerHTML = "";
      (live.links || []).forEach((lnk, idx) => {
        const row = document.createElement("div");
        row.style.cssText =
          "display:flex;justify-content:space-between;align-items:center;gap:8px;background:#202c33;padding:8px 10px;border-radius:8px;margin-bottom:6px;font-size:12px;flex-wrap:wrap;";
        row.innerHTML = `
          <div style="max-width:480px;overflow:hidden;text-overflow:ellipsis;">
            <strong>${lnk.title}</strong> ${idx === live.currentIndex ? '<span style="background:#00a884;color:#061310;padding:1px 6px;border-radius:999px;font-weight:700;">EN COURS</span>' : ""}
            <div style="color:#9ca3af;word-break:break-all;">${lnk.url}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="roiSelectLink(${idx})" style="padding:5px 10px;border:none;border-radius:6px;background:#00a884;color:#061310;font-weight:700;cursor:pointer;">Diffuser</button>
            <button type="button" onclick="roiRemoveLink(${idx})" style="padding:5px 10px;border:none;border-radius:6px;background:#dc2626;color:#fff;font-weight:700;cursor:pointer;">Suppr.</button>
          </div>
        `;
        listEl.appendChild(row);
      });
    }
  }

  async function syncState() {
    hookLoginButton();
    applyAdminRoleUI();
    try {
      const res = await fetch(`${API_BASE}/api/state`);
      const data = await res.json();
      if (!data.ok) return;
      latestState = data;
      const { video, adCandidate } = findVideoAndAdElements();
      renderAdOnPage(data.ad, adCandidate);
      renderLiveOnPage(data.live, video);
    } catch (_) {}
  }

  hookLoginButton();
  applyAdminRoleUI();
  syncState();
  setInterval(syncState, 2500);
})();
