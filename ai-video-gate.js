(function () {
  const STORAGE_KEY = "ROI_AI_VIDEO_GATE_CONFIG";
  const DEFAULT_CONFIG = {
    enabled: true,
    maxClicks: 50,
    clicks: 0,
    url: "https://theresanaiforthat.com/s/@puncvachongtham/",
    label: "🎬 Créer une vidéo avec l'IA"
  };

  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Object.assign({}, DEFAULT_CONFIG, saved || {});
    } catch (e) {
      return Object.assign({}, DEFAULT_CONFIG);
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    renderAll();
  }

  function renderPublicLink() {
    const host = document.getElementById("ai-video-public-box");
    if (!host) return;
    const cfg = getConfig();
    const remaining = Math.max(0, cfg.maxClicks - cfg.clicks);
    const allowed = cfg.enabled && remaining > 0;

    host.innerHTML = allowed
      ? `<a id="ai-video-cta" href="${cfg.url}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:700;">${cfg.label}</a><div style="font-size:12px;margin-top:6px;">Clics restants : ${remaining} / ${cfg.maxClicks}</div>`
      : `<button type="button" disabled style="padding:12px 18px;border-radius:10px;opacity:0.6;cursor:not-allowed;">🔒 Accès vidéo IA temporairement fermé</button><div style="font-size:12px;margin-top:6px;">Clics utilisés : ${cfg.clicks} / ${cfg.maxClicks}</div>`;

    const cta = document.getElementById("ai-video-cta");
    if (cta) {
      cta.addEventListener("click", () => {
        const latest = getConfig();
        if (!latest.enabled || latest.clicks >= latest.maxClicks) return;
        latest.clicks += 1;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(latest));
        setTimeout(renderAll, 50);
      });
    }
  }

  function renderAdminControls() {
    const panel = document.getElementById("ai-video-admin-box");
    if (!panel) return;
    const cfg = getConfig();

    panel.innerHTML = `
      <div style="border:1px solid #ccc;padding:12px;border-radius:10px;margin-top:12px;">
        <strong>Contrôle Admin — Vidéo IA</strong>
        <div style="margin-top:8px;">
          <label>URL outil IA : <input id="aiv-url" type="text" value="${cfg.url}" style="width:100%;"></label>
        </div>
        <div style="margin-top:8px;">
          <label>Limite max de clics : <input id="aiv-max" type="number" min="0" value="${cfg.maxClicks}"></label>
          <span style="margin-left:10px;">Clics actuels : <strong id="aiv-cur">${cfg.clicks}</strong></span>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="aiv-toggle">${cfg.enabled ? "Bloquer l'accès" : "Ouvrir l'accès"}</button>
          <button type="button" id="aiv-save">Enregistrer limite & lien</button>
          <button type="button" id="aiv-reset">Réinitialiser compteur (0)</button>
        </div>
      </div>
    `;

    document.getElementById("aiv-toggle").onclick = () => {
      const c = getConfig();
      c.enabled = !c.enabled;
      saveConfig(c);
    };
    document.getElementById("aiv-save").onclick = () => {
      const c = getConfig();
      c.url = document.getElementById("aiv-url").value.trim() || DEFAULT_CONFIG.url;
      c.maxClicks = Math.max(0, parseInt(document.getElementById("aiv-max").value, 10) || 0);
      saveConfig(c);
    };
    document.getElementById("aiv-reset").onclick = () => {
      const c = getConfig();
      c.clicks = 0;
      saveConfig(c);
    };
  }

  function renderAll() {
    renderPublicLink();
    renderAdminControls();
  }

  window.RoiAiVideoGate = { getConfig, saveConfig, renderAll };
  document.addEventListener("DOMContentLoaded", renderAll);
})();
