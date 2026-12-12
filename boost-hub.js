(function () {
  const KEY = "ROI_BOOST_HUB_V1";
  const DEFAULT_DATA = {
    enabled: true,
    startHour: "00:00",
    endHour: "23:59",
    maxLikes: 100,
    items: [
      {
        id: "tiktok",
        name: "Boost TikTok",
        url: "https://www.tiktok.com/@roisanoh6",
        maxClicks: 50,
        clicks: 0,
        likes: 0,
        active: true
      },
      {
        id: "snapchat",
        name: "Boost Snapchat",
        url: "https://www.snapchat.com/add/lepatronat224",
        maxClicks: 50,
        clicks: 0,
        likes: 0,
        active: true
      },
      {
        id: "instagram",
        name: "Boost Instagram",
        url: "https://www.instagram.com/pro_sanoh5/",
        maxClicks: 50,
        clicks: 0,
        likes: 0,
        active: true
      },
      {
        id: "ai-video",
        name: "Créer une vidéo avec l'IA",
        url: "https://theresanaiforthat.com/s/@puncvachongtham/",
        maxClicks: 50,
        clicks: 0,
        likes: 0,
        active: true
      }
    ]
  };

  function loadData() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATA));
      return {
        enabled: raw.enabled !== undefined ? !!raw.enabled : true,
        startHour: raw.startHour || "00:00",
        endHour: raw.endHour || "23:59",
        maxLikes: Number.isFinite(Number(raw.maxLikes)) ? Number(raw.maxLikes) : 100,
        items: Array.isArray(raw.items) && raw.items.length ? raw.items : JSON.parse(JSON.stringify(DEFAULT_DATA.items))
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }

  function saveData(d) {
    localStorage.setItem(KEY, JSON.stringify(d));
    render();
  }

  function isWithinHours(d) {
    const now = new Date();
    const cur = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    if (d.startHour <= d.endHour) {
      return cur >= d.startHour && cur <= d.endHour;
    }
    return cur >= d.startHour || cur <= d.endHour;
  }

  function renderPublic() {
    const box = document.getElementById("roi-boost-public");
    if (!box) return;
    const d = loadData();
    const inHours = isWithinHours(d);

    const cards = d.items.map((it, idx) => {
      const leftClicks = Math.max(0, Number(it.maxClicks || 0) - Number(it.clicks || 0));
      const canUse = d.enabled && inHours && it.active !== false && leftClicks > 0;
      const likesCount = Number(it.likes || 0);
      const canLike = likesCount < Number(d.maxLikes || 100);

      const actionHtml = canUse
        ? `<a href="${it.url}" target="_blank" rel="noopener noreferrer" data-click-idx="${idx}" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#111;color:#fff;text-decoration:none;font-weight:700;">Ouvrir (${leftClicks} clics restants)</a>`
        : `<button type="button" disabled style="padding:8px 14px;border-radius:8px;opacity:0.55;cursor:not-allowed;">Indisponible</button>`;

      return `
        <div style="border:1px solid #ddd;border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="font-weight:700;font-size:15px;">${it.name}</div>
          <div style="font-size:12px;margin:4px 0 8px 0;">Clics : ${it.clicks || 0} / ${it.maxClicks || 0} • J'aime : ${likesCount} / ${d.maxLikes}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${actionHtml}
            <button type="button" data-like-idx="${idx}" ${canLike ? "" : "disabled"} style="padding:8px 12px;border-radius:8px;cursor:pointer;">👍 J'aime (${likesCount})</button>
          </div>
        </div>
      `;
    }).join("");

    const statusMsg = !d.enabled
      ? "🔒 Accès fermé par l'administrateur."
      : (!inHours ? `⏰ Hors horaire autorisé (${d.startHour} - ${d.endHour}).` : `✅ Ouvert (${d.startHour} - ${d.endHour}).`);

    box.innerHTML = `
      <div style="padding:12px;border-radius:12px;border:1px solid #ccc;">
        <div style="font-weight:800;margin-bottom:6px;">🚀 Espace Public — Boost & Outils</div>
        <div style="font-size:12px;margin-bottom:10px;">${statusMsg}</div>
        ${cards}
      </div>
    `;

    box.querySelectorAll("[data-click-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        const i = Number(el.getAttribute("data-click-idx"));
        const cur = loadData();
        if (!cur.items[i]) return;
        cur.items[i].clicks = Number(cur.items[i].clicks || 0) + 1;
        localStorage.setItem(KEY, JSON.stringify(cur));
        setTimeout(render, 60);
      });
    });

    box.querySelectorAll("[data-like-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-like-idx"));
        const cur = loadData();
        if (!cur.items[i]) return;
        const currentLikes = Number(cur.items[i].likes || 0);
        if (currentLikes >= Number(cur.maxLikes || 100)) return;
        cur.items[i].likes = currentLikes + 1;
        saveData(cur);
      });
    });
  }

  function renderAdmin() {
    const panel = document.getElementById("roi-boost-admin");
    if (!panel) return;
    const d = loadData();

    const rowsHtml = d.items.map((it, idx) => `
      <div style="border:1px solid #bbb;border-radius:8px;padding:10px;margin-top:8px;">
        <div><strong>${it.name}</strong> — Statut : ${it.active !== false ? "Actif" : "Bloqué"}</div>
        <div style="margin-top:6px;">
          <label>Lien : <input type="text" data-adm-url="${idx}" value="${it.url}" style="width:100%;"></label>
        </div>
        <div style="margin-top:6px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <label>Limite clics : <input type="number" min="0" data-adm-maxc="${idx}" value="${it.maxClicks || 0}" style="width:80px;"></label>
          <span>Clics reçus : <strong>${it.clicks || 0}</strong></span>
          <span>J'aime reçus : <strong>${it.likes || 0}</strong></span>
        </div>
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" data-adm-toggle-item="${idx}">${it.active !== false ? "Bloquer ce lien" : "Ouvrir ce lien"}</button>
          <button type="button" data-adm-reset-clicks="${idx}">Reset clics</button>
          <button type="button" data-adm-reset-likes="${idx}">Reset j'aime</button>
        </div>
      </div>
    `).join("");

    panel.innerHTML = `
      <div style="border:2px solid #333;border-radius:12px;padding:12px;margin-top:14px;">
        <div style="font-weight:800;font-size:15px;">🛠️ Contrôle Admin — Boost, Limites, Horaires & Clics</div>
        <div style="margin-top:8px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="adm-global-toggle">${d.enabled ? "Bloquer tout l'accès" : "Ouvrir tout l'accès"}</button>
          <label>Heure début : <input id="adm-start" type="time" value="${d.startHour}"></label>
          <label>Heure fin : <input id="adm-end" type="time" value="${d.endHour}"></label>
          <label>Limite max j'aime : <input id="adm-max-likes" type="number" min="0" value="${d.maxLikes}" style="width:85px;"></label>
          <button type="button" id="adm-save-all">Enregistrer réglages</button>
        </div>
        ${rowsHtml}
      </div>
    `;

    document.getElementById("adm-global-toggle").onclick = () => {
      const cur = loadData();
      cur.enabled = !cur.enabled;
      saveData(cur);
    };

    document.getElementById("adm-save-all").onclick = () => {
      const cur = loadData();
      cur.startHour = document.getElementById("adm-start").value || "00:00";
      cur.endHour = document.getElementById("adm-end").value || "23:59";
      cur.maxLikes = Math.max(0, parseInt(document.getElementById("adm-max-likes").value, 10) || 0);
      cur.items.forEach((it, idx) => {
        const u = panel.querySelector(`[data-adm-url="${idx}"]`);
        const mc = panel.querySelector(`[data-adm-maxc="${idx}"]`);
        if (u && u.value.trim()) it.url = u.value.trim();
        if (mc) it.maxClicks = Math.max(0, parseInt(mc.value, 10) || 0);
      });
      saveData(cur);
    };

    panel.querySelectorAll("[data-adm-toggle-item]").forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.getAttribute("data-adm-toggle-item"));
        const cur = loadData();
        if (!cur.items[i]) return;
        cur.items[i].active = cur.items[i].active === false ? true : false;
        saveData(cur);
      };
    });

    panel.querySelectorAll("[data-adm-reset-clicks]").forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.getAttribute("data-adm-reset-clicks"));
        const cur = loadData();
        if (!cur.items[i]) return;
        cur.items[i].clicks = 0;
        saveData(cur);
      };
    });

    panel.querySelectorAll("[data-adm-reset-likes]").forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.getAttribute("data-adm-reset-likes"));
        const cur = loadData();
        if (!cur.items[i]) return;
        cur.items[i].likes = 0;
        saveData(cur);
      };
    });
  }

  function render() {
    renderPublic();
    renderAdmin();
  }

  window.RoiBoostHub = { loadData, saveData, render };
  document.addEventListener("DOMContentLoaded", render);
})();
