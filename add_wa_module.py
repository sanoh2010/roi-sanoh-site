import re
from pathlib import Path

p = Path("index.html")
s = p.read_text(encoding="utf-8")
s = re.sub(r"<!-- WA_CHANNEL_ANALYZER_START -->[\s\S]*?<!-- WA_CHANNEL_ANALYZER_END -->", "", s)

html_block = """<!-- WA_CHANNEL_ANALYZER_START -->
<section id="wa-analyzer-public" style="width:92%;max-width:540px;margin:18px auto 28px auto;padding:14px;border-radius:14px;background:rgba(15,23,42,0.92);border:1px solid rgba(56,189,248,0.5);color:#ffffff;position:relative;z-index:45;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;">
  <div style="font-size:17px;font-weight:800;color:#38bdf8;margin-bottom:4px;text-align:center;">Analyse de chaîne WhatsApp</div>
  <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;text-align:center;">Collez le lien de la chaîne WhatsApp pour analyser les informations publiques accessibles.</div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;">
    <input id="wa-channel-url-input" type="url" placeholder="https://whatsapp.com/channel/..." style="flex:1;min-width:190px;padding:10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#ffffff;font-size:13px;box-sizing:border-box;" />
    <button id="wa-analyze-btn" type="button" style="padding:10px 16px;border-radius:8px;border:none;background:#16a34a;color:#ffffff;font-weight:800;cursor:pointer;">Analyser</button>
  </div>
  <div id="wa-public-status" style="margin-top:8px;font-size:12px;font-weight:700;color:#fbbf24;min-height:16px;"></div>
  <div id="wa-public-result" style="margin-top:10px;display:none;padding:12px;border-radius:10px;background:rgba(2,6,23,0.82);border:1px solid rgba(148,163,184,0.28);"></div>
  <div style="margin-top:12px;">
    <div style="font-size:12px;font-weight:700;color:#94a3b8;margin-bottom:6px;">Résultats récents</div>
    <div id="wa-public-history" style="display:flex;flex-direction:column;gap:6px;font-size:12px;"></div>
  </div>
</section>
<script>
(function(){
  const CFG_K = "roi_sanoh_wa_cfg_v1";
  const LOG_K = "roi_sanoh_wa_logs_v1";
  const DEF = { moduleActive: true, publicOpen: true, maxLinks: 50, maxAnalyses: 100 };

  function loadCfg(){
    try{ return Object.assign({}, DEF, JSON.parse(localStorage.getItem(CFG_K) || "{}")); }
    catch(e){ return Object.assign({}, DEF); }
  }
  function saveCfg(c){ localStorage.setItem(CFG_K, JSON.stringify(c)); }
  function loadLogs(){
    try{ const a = JSON.parse(localStorage.getItem(LOG_K) || "[]"); return Array.isArray(a) ? a : []; }
    catch(e){ return []; }
  }
  function saveLogs(l){ localStorage.setItem(LOG_K, JSON.stringify(l)); }
  function esc(v){
    return String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  function parseWa(raw){
    const t = String(raw || "").trim();
    if (!t) return { ok: false, reason: "Collez un lien de chaîne WhatsApp." };
    let u;
    try{ u = new URL(t); } catch(e){ return { ok: false, reason: "Lien invalide." }; }
    const h = u.hostname.toLowerCase();
    const m = u.pathname.match(/\\/channel\\/([A-Za-z0-9_-]+)/i);
    if (!(h === "whatsapp.com" || h === "www.whatsapp.com" || h.endsWith(".whatsapp.com")) || !m){
      return { ok: false, reason: "Lien requis : whatsapp.com/channel/..." };
    }
    return { ok: true, id: m[1], url: "https://whatsapp.com/channel/" + m[1] };
  }

  function parseHtmlMeta(htmlText, id, url){
    const doc = new DOMParser().parseFromString(htmlText, "text/html");
    const ogTitle = ((doc.querySelector("meta[property='og:title']") || {}).content || "").trim();
    const ogDesc = ((doc.querySelector("meta[property='og:description']") || {}).content || "").trim();
    const ogImg = ((doc.querySelector("meta[property='og:image']") || {}).content || "").trim();
    const titleTag = ((doc.querySelector("title") || {}).textContent || "").trim();
    const bodyTxt = (doc.body && doc.body.innerText) ? doc.body.innerText : "";
    const subM = bodyTxt.match(/(\\d[\\d\\s\\u00a0.,]*)\\s*(abonn[ée]s|followers|subscribers)/i);

    const name = (ogTitle || titleTag || "").replace(/\\s*-\\s*WhatsApp.*$/i, "").trim();
    if (!name && !ogDesc && !ogImg) return null;

    return {
      ok: true,
      id: id,
      url: url,
      name: name || ("Chaîne WhatsApp (" + id + ")"),
      desc: ogDesc || "Aucune description publique exposée.",
      ava: ogImg,
      subs: subM ? subM[0].trim() : "Non exposé publiquement",
      note: "Informations publiques récupérées avec succès."
    };
  }

  async function inspectWa(url, id){
    const endpoints = [
      async function(){
        const r = await fetch(url, { mode: "cors" });
        if (!r.ok) return null;
        return parseHtmlMeta(await r.text(), id, url);
      },
      async function(){
        const r = await fetch("https://r.jina.ai/http://" + url.replace(/^https?:\\/\\//i, ""));
        if (!r.ok) return null;
        const txt = await r.text();
        const titleM = txt.match(/^Title:\\s*(.+)$/im);
        const descM = txt.match(/^(?:Description|Markdown Content):\\s*(.+)$/im);
        const subM = txt.match(/(\\d[\\d\\s\\u00a0.,]*)\\s*(abonn[ée]s|followers|subscribers)/i);
        const tVal = (titleM ? titleM[1] : "").replace(/\\s*-\\s*WhatsApp.*$/i, "").trim();
        if (!tVal || /just a moment|log in|sign up/i.test(tVal)) return null;
        return {
          ok: true,
          id: id,
          url: url,
          name: tVal,
          desc: descM ? descM[1].trim().slice(0, 220) : "Description publique non affichée.",
          ava: "",
          subs: subM ? subM[0].trim() : "Non exposé publiquement",
          note: "Informations publiques récupérées via passerelle."
        };
      },
      async function(){
        const r = await fetch("https://api.allorigins.win/get?url=" + encodeURIComponent(url));
        if (!r.ok) return null;
        const j = await r.json();
        if (!j || !j.contents) return null;
        return parseHtmlMeta(j.contents, id, url);
      },
      async function(){
        const r = await fetch("https://corsproxy.io/?" + encodeURIComponent(url));
        if (!r.ok) return null;
        return parseHtmlMeta(await r.text(), id, url);
      }
    ];

    for (let i = 0; i < endpoints.length; i++){
      try{
        const res = await endpoints[i]();
        if (res && res.ok) return res;
      }catch(e){}
    }

    return {
      ok: false,
      id: id,
      url: url,
      name: "Chaîne WhatsApp (" + id + ")",
      desc: "WhatsApp limite ou bloque la lecture automatique des détails publics pour ce lien.",
      ava: "",
      subs: "Non accessible publiquement",
      note: "Lien valide ; détails bloqués par WhatsApp ou le réseau."
    };
  }

  function showRes(entry){
    const box = document.getElementById("wa-public-result");
    if (!box) return;
    box.style.display = "block";
    const avatar = entry.data.ava
      ? "<img src='" + esc(entry.data.ava) + "' alt='Profil' style='width:52px;height:52px;border-radius:50%;object-fit:cover;border:1px solid #38bdf8;' />"
      : "<div style='width:52px;height:52px;border-radius:50%;background:#1e293b;display:flex;align-items:center;justify-content:center;font-weight:800;color:#38bdf8;border:1px solid #38bdf8;'>WA</div>";
    box.innerHTML =
      "<div style='display:flex;gap:10px;align-items:center;'>" + avatar +
      "<div style='min-width:0;flex:1;'><div style='font-weight:800;font-size:14px;'>" + esc(entry.data.name) + "</div>" +
      "<div style='font-size:11px;color:#94a3b8;word-break:break-all;'>" + esc(entry.url) + "</div>" +
      "<div style='font-size:12px;font-weight:700;color:" + (entry.status === "succes" ? "#86efac" : "#fca5a5") + ";'>Statut : " + (entry.status === "succes" ? "Réussie" : "Échouée") + "</div></div></div>" +
      "<div style='margin-top:8px;font-size:12px;line-height:1.4;'>" +
      "<div><strong>Description :</strong> " + esc(entry.data.desc) + "</div>" +
      "<div><strong>Abonnés :</strong> " + esc(entry.data.subs) + "</div>" +
      "<div style='color:#94a3b8;font-size:11px;margin-top:4px;'>" + esc(entry.data.note) + "</div></div>";
  }

  function renderPub(){
    const cfg = loadCfg();
    const logs = loadLogs();
    const st = document.getElementById("wa-public-status");
    const hist = document.getElementById("wa-public-history");
    if (st){
      if (!cfg.moduleActive) st.textContent = "Module arrêté par l'administrateur.";
      else if (!cfg.publicOpen) st.textContent = "Analyses publiques fermées par l'administrateur.";
      else if (!st.dataset.custom) st.textContent = "";
    }
    if (hist){
      hist.innerHTML = logs.length
        ? logs.slice(0, 8).map(function(x){
            return "<div style='padding:7px 9px;border-radius:8px;background:rgba(30,41,59,0.72);'>" +
              "<strong>" + esc(x.data.name) + "</strong> — <span style='color:" + (x.status === "succes" ? "#86efac" : "#fca5a5") + ";'>" + (x.status === "succes" ? "Succès" : "Échec") + "</span>" +
              "<div style='color:#94a3b8;word-break:break-all;'>" + esc(x.url) + " • " + esc(x.time) + "</div></div>";
          }).join("")
        : "<div style='color:#64748b;'>Aucune analyse enregistrée.</div>";
    }
  }

  async function onAnalyze(){
    const cfg = loadCfg();
    const logs = loadLogs();
    const inp = document.getElementById("wa-channel-url-input");
    const st = document.getElementById("wa-public-status");
    if (!inp || !st) return;
    delete st.dataset.custom;
    if (!cfg.moduleActive){ st.textContent = "Module arrêté."; return; }
    if (!cfg.publicOpen){ st.textContent = "Analyses publiques fermées."; return; }

    const uniq = new Set(logs.map(function(i){ return i.url; })).size;
    const pWa = parseWa(inp.value);
    const now = new Date().toLocaleString("fr-FR");

    if (logs.length >= cfg.maxAnalyses){ st.textContent = "Limite d'analyses (" + cfg.maxAnalyses + ") atteinte."; return; }
    if (pWa.ok && !logs.some(function(i){ return i.url === pWa.url; }) && uniq >= cfg.maxLinks){
      st.textContent = "Limite de liens autorisés (" + cfg.maxLinks + ") atteinte.";
      return;
    }

    st.textContent = "Analyse en cours...";
    let item;
    if (!pWa.ok){
      item = {
        url: String(inp.value || "").trim() || "(vide)",
        time: now,
        status: "echec",
        data: { name: "Lien invalide", desc: pWa.reason, ava: "", subs: "N/A", note: pWa.reason }
      };
    } else {
      const r = await inspectWa(pWa.url, pWa.id);
      item = {
        url: pWa.url,
        time: now,
        status: r.ok ? "succes" : "echec",
        data: r
      };
    }
    logs.unshift(item);
    saveLogs(logs);
    st.dataset.custom = "1";
    st.textContent = item.status === "succes" ? "Analyse terminée." : item.data.note;
    showRes(item);
    renderPub();
    renderAdm();
  }

  function findAdmHost(){
    const els = Array.from(document.querySelectorAll("div,section,aside,form")).filter(function(el){
      if (el.id === "wa-adm-box" || el.closest("#wa-adm-box")) return false;
      const cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      const t = el.innerText || "";
      return (t.includes("Panel Administrateur") || t.includes("1. Arrière-plan") || t.includes("2. Arrière-plan")) && t.length < 7000;
    });
    els.sort(function(a,b){ return (a.innerText || "").length - (b.innerText || "").length; });
    return els[0] || null;
  }

  function renderAdm(){
    const host = findAdmHost();
    if (!host) return;
    let box = document.getElementById("wa-adm-box");
    if (!box){
      box = document.createElement("div");
      box.id = "wa-adm-box";
      box.style.cssText = "margin-top:16px;padding:14px;border-radius:12px;background:#0f172a;border:2px solid #22c55e;color:#fff;font-size:13px;";
      host.appendChild(box);
    }
    const cfg = loadCfg();
    const logs = loadLogs();
    const linksCount = new Set(logs.map(function(i){ return i.url; })).size;
    const okCount = logs.filter(function(i){ return i.status === "succes"; }).length;
    const koCount = logs.length - okCount;
    const actId = document.activeElement ? document.activeElement.id : "";
    const lVal = actId === "wa-in-links" ? document.getElementById("wa-in-links").value : String(cfg.maxLinks);
    const aVal = actId === "wa-in-analyses" ? document.getElementById("wa-in-analyses").value : String(cfg.maxAnalyses);

    const histHtml = logs.length
      ? logs.map(function(x){
          return "<div style='padding:8px;border-radius:8px;background:#1e293b;margin-bottom:6px;'>" +
            "<div><strong>" + esc(x.data.name) + "</strong> — <span style='color:" + (x.status === "succes" ? "#86efac" : "#fca5a5") + ";'>" + (x.status === "succes" ? "Réussie" : "Échouée") + "</span></div>" +
            "<div style='color:#cbd5e1;word-break:break-all;'>Lien : " + esc(x.url) + "</div>" +
            "<div style='color:#94a3b8;'>Date/Heure : " + esc(x.time) + "</div>" +
            "<div style='color:#e2e8f0;'>Abonnés : " + esc(x.data.subs) + " | Desc : " + esc(x.data.desc) + "</div>" +
            "<div style='color:#94a3b8;font-size:11px;'>Statistique/Note : " + esc(x.data.note) + "</div></div>";
        }).join("")
      : "<div style='color:#94a3b8;'>Aucune analyse enregistrée.</div>";

    box.innerHTML =
      "<div style='font-weight:800;font-size:15px;color:#4ade80;margin-bottom:10px;'>Contrôle Chaînes WhatsApp (Admin)</div>" +
      "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;background:#1e293b;padding:10px;border-radius:8px;margin-bottom:10px;'>" +
        "<div>Liens soumis : <strong>" + linksCount + "</strong></div>" +
        "<div>Analyses : <strong>" + logs.length + "</strong></div>" +
        "<div>Réussies : <strong style='color:#86efac;'>" + okCount + "</strong></div>" +
        "<div>Échouées : <strong style='color:#fca5a5;'>" + koCount + "</strong></div>" +
      "</div>" +
      "<div style='display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;'>" +
        "<button id='wa-b-pub' type='button' style='padding:7px 11px;border-radius:7px;border:none;background:#2563eb;color:#fff;font-weight:700;'>" + (cfg.publicOpen ? "Fermer analyses publiques" : "Réactiver analyses publiques") + "</button>" +
        "<button id='wa-b-mod' type='button' style='padding:7px 11px;border-radius:7px;border:none;background:" + (cfg.moduleActive ? "#dc2626" : "#16a34a") + ";color:#fff;font-weight:700;'>" + (cfg.moduleActive ? "Arrêter le module" : "Reprendre le module") + "</button>" +
      "</div>" +
      "<div style='margin-bottom:8px;'>" +
        "<div>Liens autorisés : <strong>" + cfg.maxLinks + "</strong></div>" +
        "<div style='display:flex;gap:6px;margin-top:4px;'>" +
          "<button id='wa-l-dec' type='button' style='padding:6px 10px;border-radius:6px;border:none;background:#334155;color:#fff;'>-</button>" +
          "<input id='wa-in-links' type='number' min='0' value='" + esc(lVal) + "' style='width:85px;padding:6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;' />" +
          "<button id='wa-l-inc' type='button' style='padding:6px 10px;border-radius:6px;border:none;background:#334155;color:#fff;'>+</button>" +
        "</div>" +
      "</div>" +
      "<div style='margin-bottom:10px;'>" +
        "<div>Analyses autorisées : <strong>" + cfg.maxAnalyses + "</strong></div>" +
        "<div style='display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;'>" +
          "<button id='wa-a-dec' type='button' style='padding:6px 10px;border-radius:6px;border:none;background:#334155;color:#fff;'>-</button>" +
          "<input id='wa-in-analyses' type='number' min='0' value='" + esc(aVal) + "' style='width:85px;padding:6px;border-radius:6px;border:1px solid #475569;background:#0f172a;color:#fff;' />" +
          "<button id='wa-a-inc' type='button' style='padding:6px 10px;border-radius:6px;border:none;background:#334155;color:#fff;'>+</button>" +
          "<button id='wa-b-save' type='button' style='padding:6px 12px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-weight:700;'>Valider limites</button>" +
        "</div>" +
      "</div>" +
      "<div style='font-weight:700;color:#38bdf8;margin-bottom:6px;'>Historique (" + logs.length + ")</div>" +
      "<div style='max-height:220px;overflow-y:auto;'>" + histHtml + "</div>";

    document.getElementById("wa-b-pub").onclick = function(){ const c = loadCfg(); c.publicOpen = !c.publicOpen; saveCfg(c); renderPub(); renderAdm(); };
    document.getElementById("wa-b-mod").onclick = function(){ const c = loadCfg(); c.moduleActive = !c.moduleActive; saveCfg(c); renderPub(); renderAdm(); };
    document.getElementById("wa-l-dec").onclick = function(){ const c = loadCfg(); c.maxLinks = Math.max(0, c.maxLinks - 1); saveCfg(c); renderAdm(); };
    document.getElementById("wa-l-inc").onclick = function(){ const c = loadCfg(); c.maxLinks += 1; saveCfg(c); renderAdm(); };
    document.getElementById("wa-a-dec").onclick = function(){ const c = loadCfg(); c.maxAnalyses = Math.max(0, c.maxAnalyses - 1); saveCfg(c); renderAdm(); };
    document.getElementById("wa-a-inc").onclick = function(){ const c = loadCfg(); c.maxAnalyses += 1; saveCfg(c); renderAdm(); };
    document.getElementById("wa-b-save").onclick = function(){
      const c = loadCfg();
      const lv = parseInt(document.getElementById("wa-in-links").value, 10);
      const av = parseInt(document.getElementById("wa-in-analyses").value, 10);
      if (Number.isFinite(lv) && lv >= 0) c.maxLinks = lv;
      if (Number.isFinite(av) && av >= 0) c.maxAnalyses = av;
      saveCfg(c); renderPub(); renderAdm();
    };
  }

  function start(){
    const b = document.getElementById("wa-analyze-btn");
    const i = document.getElementById("wa-channel-url-input");
    if (b && !b.dataset.b){ b.dataset.b = "1"; b.addEventListener("click", onAnalyze); }
    if (i && !i.dataset.b){ i.dataset.b = "1"; i.addEventListener("keydown", function(e){ if (e.key === "Enter") onAnalyze(); }); }
    renderPub();
    renderAdm();
  }

  setInterval(renderAdm, 800);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
</script>
<!-- WA_CHANNEL_ANALYZER_END -->
"""

if "</body>" in s:
    s = s.replace("</body>", html_block + "\n</body>", 1)
else:
    s = s + "\n" + html_block

p.write_text(s, encoding="utf-8")
print("WA_ALL_PATHS_OK")
