(function () {
  const CHANNEL_URL = "https://whatsapp.com/channel/0029Vb8LGM8JuyA7O0zugL2S";
  const CHANNEL_TITLE = "🌐 SITE OFFICIEL💻 ROI SANOH 🤖";
  const DEFAULT_API = "https://integration-immediate-dice-gap.trycloudflare.com/api/channel/analyze";

  const CMDS = [
    [".menu", "Système", "Menu principal ROI_SANOH (v2.0.0 · 221 cmd)"],
    [".ping", "Système", "Vérifie la réactivité du bot en mode public"],
    [".owner", "Infos", "Propriétaire roi_sanoh · SIGMA MINI · Propulsé par MR SAQIB"],
    [".channel", "WhatsApp", "Lien de la chaîne officielle ROI SANOH"],
    [".motivation", "Contenu", "Citation motivation ROI SANOH / PRO SANOH"],
    [".joker", "Contenu", "Parole de Joker pour WhatsApp"],
    [".francais", "Contenu", "Texte ou expression en français"],
    [".sticker", "Média", "Image en autocollant WhatsApp"]
  ];

  let cfg = {
    channelUrl: CHANNEL_URL,
    channelTitle: CHANNEL_TITLE,
    apiEndpoint: DEFAULT_API,
    limits: { dailyChannelAnalysesPerVisitor: 15 },
    features: {
      channelAnalyzer: true,
      whatsappShareGenerator: true,
      botCommandsShowcase: true,
      whatsappIdeasBox: true,
      whatsappStatusCards: true
    }
  };

  const track = (action) => fetch("/api/whatsapp-hub/click", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action })
  }).catch(() => {});

  const todayKey = () => {
    const d = new Date();
    return "roi_wh_" + d.getFullYear() + "_" + (d.getMonth() + 1) + "_" + d.getDate();
  };

  function render() {
    let sec = document.getElementById("roi-whatsapp-hub-section");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "roi-whatsapp-hub-section";
      document.body.appendChild(sec);
    }
    const f = cfg.features || {};
    sec.style.cssText = "max-width:980px;margin:24px auto;padding:18px;border-radius:16px;background:#120c24;border:1px solid #9333ea;color:#f8fafc;font-family:sans-serif;";
    sec.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div>
          <h2 style="margin:0;color:#d8b4fe;font-size:20px;">⚡ Espace WhatsApp — ROI_SANOH</h2>
          <small style="color:#cbd5e1;">ROI SANOH / PRO SANOH • Bot ROI_SANOH (préfixe . · v2.0.0 · 221 cmd · Mode public)</small>
        </div>
        <a id="rwh-ch-link" href="${cfg.channelUrl}" target="_blank" rel="noopener" style="padding:9px 13px;border-radius:9px;background:#9333ea;color:#fff;text-decoration:none;font-weight:bold;font-size:13px;">${cfg.channelTitle}</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:14px;">
        ${f.channelAnalyzer !== false ? `<div style="background:#1c1336;padding:14px;border-radius:12px;">
          <h3 style="margin:0 0 8px;color:#e9d5ff;">📊 Analyseur Chaîne WhatsApp</h3>
          <input id="rwh-url" type="url" placeholder="https://whatsapp.com/channel/..." style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <button id="rwh-go" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#a855f7;color:#fff;font-weight:bold;cursor:pointer;">Analyser</button>
          <div id="rwh-out" style="margin-top:8px;font-size:13px;color:#e2e8f0;">Prêt.</div>
        </div>` : ""}
        ${f.whatsappShareGenerator !== false ? `<div style="background:#1c1336;padding:14px;border-radius:12px;">
          <h3 style="margin:0 0 8px;color:#e9d5ff;">📤 Partage WhatsApp</h3>
          <select id="rwh-theme" style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;">
            <option>Motivation</option><option>Parole de Joker</option><option>Français</option><option>Publications</option>
          </select>
          <input id="rwh-msg" type="text" placeholder="Message ou citation..." style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <a id="rwh-wa" href="#" target="_blank" rel="noopener" style="display:inline-block;padding:8px 12px;border-radius:8px;background:#16a34a;color:#fff;text-decoration:none;font-weight:bold;font-size:13px;">Envoyer WhatsApp</a>
          <div id="rwh-prev" style="margin-top:8px;font-size:12px;color:#cbd5e1;white-space:pre-line;"></div>
        </div>` : ""}
        ${f.botCommandsShowcase !== false ? `<div style="background:#1c1336;padding:14px;border-radius:12px;">
          <h3 style="margin:0 0 8px;color:#e9d5ff;">🤖 Commandes Bot ROI_SANOH (.)</h3>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">Propriétaire : roi_sanoh • SIGMA MINI · Propulsé par MR SAQIB</div>
          <input id="rwh-q" type="search" placeholder="Chercher (.menu, .joker)..." style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <div id="rwh-cmds" style="max-height:170px;overflow:auto;"></div>
        </div>` : ""}
        ${f.whatsappStatusCards !== false ? `<div style="background:#1c1336;padding:14px;border-radius:12px;">
          <h3 style="margin:0 0 8px;color:#e9d5ff;">🖼️ Carte Statut WhatsApp</h3>
          <select id="rwh-tag" style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;">
            <option>MOTIVATION</option><option>PAROLE DE JOKER</option><option>FRANÇAIS</option><option>ROI_SANOH</option>
          </select>
          <input id="rwh-quote" type="text" value="La constance fait la différence." style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <button id="rwh-card-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#9333ea;color:#fff;font-weight:bold;cursor:pointer;">Générer carte</button>
          <div id="rwh-card-view" style="margin-top:10px;padding:14px;border-radius:12px;background:linear-gradient(135deg,#581c87,#1e1b4b);border:1px solid #c084fc;">
            <div id="rwh-c-tag" style="font-size:11px;color:#f0abfc;font-weight:bold;">MOTIVATION</div>
            <div id="rwh-c-txt" style="margin-top:6px;font-size:14px;font-weight:600;">La constance fait la différence.</div>
          </div>
        </div>` : ""}
        ${f.whatsappIdeasBox !== false ? `<div style="background:#1c1336;padding:14px;border-radius:12px;">
          <h3 style="margin:0 0 8px;color:#e9d5ff;">💡 Boîte à idées WhatsApp</h3>
          <input id="rwh-author" type="text" placeholder="Ton nom / pseudo" style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <input id="rwh-idea" type="text" placeholder="Ta proposition..." style="width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;border-radius:8px;border:1px solid #7e22ce;background:#0d081a;color:#fff;" />
          <button id="rwh-idea-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#9333ea;color:#fff;font-weight:bold;cursor:pointer;">Envoyer</button>
          <div id="rwh-idea-res" style="margin-top:8px;font-size:12px;color:#86efac;"></div>
        </div>` : ""}
      </div>
    `;

    document.getElementById("rwh-ch-link")?.addEventListener("click", () => track("officialChannelOpen"));

    document.getElementById("rwh-go")?.addEventListener("click", async () => {
      track("analyzerRun");
      const url = String(document.getElementById("rwh-url")?.value || "").trim();
      const out = document.getElementById("rwh-out");
      if (!url) return out && (out.textContent = "Colle un lien de chaîne.");
      const lim = Number(cfg.limits?.dailyChannelAnalysesPerVisitor ?? 15);
      const used = Number(localStorage.getItem(todayKey()) || "0");
      if (lim > 0 && used >= lim) return out && (out.textContent = "Limite atteinte (" + lim + "/jour).");
      out && (out.textContent = "Analyse...");
      try {
        const r = await fetch(cfg.apiEndpoint || DEFAULT_API, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url })
        });
        const j = await r.json();
        localStorage.setItem(todayKey(), String(used + 1));
        if (out) out.innerHTML = "<b>Nom :</b> " + (j.name || "-") + "<br/><b>Abonnés :</b> " + (j.subscribers || "-") + "<br/><b>Admins :</b> " + (j.adminsCount || "-") + "<br/><b>Description :</b> " + (j.description || "-");
        fetch("/api/whatsapp-hub/log-analysis", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, result: j })
        }).catch(() => {});
      } catch (_) {
        if (out) out.textContent = "API indisponible.";
      }
    });

    const syncShare = () => {
      const th = document.getElementById("rwh-theme")?.value || "Motivation";
      const txt = String(document.getElementById("rwh-msg")?.value || "").trim() || ("Découvre " + th + " sur ROI_SANOH !");
      const full = txt + "\nChaîne : " + cfg.channelUrl + "\nSite : " + location.href;
      const wa = document.getElementById("rwh-wa");
      const prev = document.getElementById("rwh-prev");
      if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(full);
      if (prev) prev.textContent = full;
    };
    document.getElementById("rwh-theme")?.addEventListener("change", syncShare);
    document.getElementById("rwh-msg")?.addEventListener("input", syncShare);
    document.getElementById("rwh-wa")?.addEventListener("click", () => { syncShare(); track("whatsappShare"); });
    syncShare();

    const drawCmds = () => {
      const box = document.getElementById("rwh-cmds");
      const q = String(document.getElementById("rwh-q")?.value || "").toLowerCase().trim();
      if (!box) return;
      box.innerHTML = CMDS.filter(x => !q || x[0].includes(q) || x[2].toLowerCase().includes(q)).map(x =>
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px;margin-bottom:6px;background:#110b22;border-radius:8px;font-size:12px;">
          <div><b>${x[0]}</b> — ${x[2]}</div>
          <button type="button" data-c="${x[0]}" style="padding:4px 8px;border:none;border-radius:6px;background:#7e22ce;color:#fff;cursor:pointer;">Copier</button>
        </div>`
      ).join("");
      box.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => {
        track("botCommandCopy");
        navigator.clipboard?.writeText(b.getAttribute("data-c")).catch(() => {});
        b.textContent = "OK";
        setTimeout(() => (b.textContent = "Copier"), 1000);
      }));
    };
    drawCmds();
    document.getElementById("rwh-q")?.addEventListener("input", drawCmds);

    document.getElementById("rwh-card-btn")?.addEventListener("click", () => {
      track("statusCardCreate");
      const t = document.getElementById("rwh-c-tag");
      const q = document.getElementById("rwh-c-txt");
      if (t) t.textContent = document.getElementById("rwh-tag")?.value || "ROI_SANOH";
      if (q) q.textContent = document.getElementById("rwh-quote")?.value || "";
    });

    document.getElementById("rwh-idea-btn")?.addEventListener("click", async () => {
      track("ideaSubmit");
      const author = document.getElementById("rwh-author")?.value || "Ami WhatsApp";
      const message = String(document.getElementById("rwh-idea")?.value || "").trim();
      const res = document.getElementById("rwh-idea-res");
      if (!message) return res && (res.textContent = "Écris une idée.");
      try {
        const r = await fetch("/api/whatsapp-hub/ideas", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ author, category: "WhatsApp", message })
        });
        const j = await r.json();
        if (res) res.textContent = j.ok ? "Idée envoyée !" : (j.error || "Erreur.");
        if (j.ok && document.getElementById("rwh-idea")) document.getElementById("rwh-idea").value = "";
      } catch (_) {
        if (res) res.textContent = "Erreur réseau.";
      }
    });
  }

  fetch("/api/whatsapp-hub/config").then(r => r.json()).then(j => { if (j && j.ok) cfg = { ...cfg, ...j }; render(); }).catch(render);
})();
