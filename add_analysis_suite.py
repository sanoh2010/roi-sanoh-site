import re
from pathlib import Path

p = Path("index.html")
s = p.read_text(encoding="utf-8")
s = re.sub(r"<!-- ROI_SANOH_ANALYSIS_SUITE_START -->[\s\S]*?<!-- ROI_SANOH_ANALYSIS_SUITE_END -->", "", s)

suite_block = """<!-- ROI_SANOH_ANALYSIS_SUITE_START -->
<section id="roi-sanoh-analysis-suite" style="clear:both;display:block;width:90%;max-width:440px;margin:48px auto 52px auto;padding:16px;border-radius:2px;background:rgba(15,23,42,0.96);border:2px solid rgba(56,189,248,0.75);color:#ffffff;position:relative;z-index:45;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;">
  <div style="font-size:17px;font-weight:800;color:#38bdf8;text-align:center;margin-bottom:4px;">Suite d'Analyses ROI_SANOH</div>
  <div style="font-size:12px;color:#cbd5e1;text-align:center;margin-bottom:12px;">Diagnostic instantané des liens, textes/bios, appareils et comparaisons.</div>
  <div id="suite-global-msg" style="font-size:12px;font-weight:700;color:#fbbf24;text-align:center;margin-bottom:10px;min-height:16px;"></div>

  <div id="mod-url-analyzer" style="padding:12px;border-radius:2px;background:rgba(2,6,23,0.88);border:1px solid rgba(148,163,184,0.35);margin-bottom:10px;box-sizing:border-box;">
    <div style="font-size:14px;font-weight:800;color:#4ade80;margin-bottom:6px;">1. Analyseur de liens &amp; URLs</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <input id="suite-url-input" type="text" placeholder="https://... ou lien social" style="flex:1;min-width:160px;padding:9px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;box-sizing:border-box;" />
      <button id="suite-url-btn" type="button" style="padding:9px 14px;border-radius:2px;border:none;background:#16a34a;color:#fff;font-weight:800;cursor:pointer;">Analyser lien</button>
    </div>
    <div id="suite-url-out" style="margin-top:8px;font-size:12px;line-height:1.45;color:#e2e8f0;border-radius:2px;"></div>
  </div>

  <div id="mod-text-analyzer" style="padding:12px;border-radius:2px;background:rgba(2,6,23,0.88);border:1px solid rgba(148,163,184,0.35);margin-bottom:10px;box-sizing:border-box;">
    <div style="font-size:14px;font-weight:800;color:#38bdf8;margin-bottom:6px;">2. Diagnostic de texte &amp; bio</div>
    <textarea id="suite-text-input" rows="3" placeholder="Collez une bio, description ou texte à analyser..." style="width:100%;padding:9px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;box-sizing:border-box;"></textarea>
    <button id="suite-text-btn" type="button" style="margin-top:6px;padding:8px 14px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Diagnostiquer texte</button>
    <div id="suite-text-out" style="margin-top:8px;font-size:12px;line-height:1.45;color:#e2e8f0;border-radius:2px;"></div>
  </div>

  <div id="mod-device-analyzer" style="padding:12px;border-radius:2px;background:rgba(2,6,23,0.88);border:1px solid rgba(148,163,184,0.35);margin-bottom:10px;box-sizing:border-box;">
    <div style="font-size:14px;font-weight:800;color:#facc15;margin-bottom:6px;">3. Analyseur d'appareil &amp; connexion</div>
    <button id="suite-dev-btn" type="button" style="padding:8px 14px;border-radius:2px;border:none;background:#ca8a04;color:#fff;font-weight:800;cursor:pointer;">Scanner mon appareil</button>
    <div id="suite-dev-out" style="margin-top:8px;font-size:12px;line-height:1.45;color:#e2e8f0;border-radius:2px;"></div>
  </div>

  <div id="mod-diff-analyzer" style="padding:12px;border-radius:2px;background:rgba(2,6,23,0.88);border:1px solid rgba(148,163,184,0.35);box-sizing:border-box;">
    <div style="font-size:14px;font-weight:800;color:#c084fc;margin-bottom:6px;">4. Comparateur &amp; détecteur de doublons/formats</div>
    <textarea id="suite-diff-a" rows="2" placeholder="Texte ou liste A (une ligne par élément)..." style="width:100%;padding:8px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;box-sizing:border-box;margin-bottom:6px;"></textarea>
    <textarea id="suite-diff-b" rows="2" placeholder="Texte ou liste B à comparer..." style="width:100%;padding:8px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:12px;box-sizing:border-box;"></textarea>
    <button id="suite-diff-btn" type="button" style="margin-top:6px;padding:8px 14px;border-radius:2px;border:none;background:#9333ea;color:#fff;font-weight:800;cursor:pointer;">Comparer &amp; nettoyer</button>
    <div id="suite-diff-out" style="margin-top:8px;font-size:12px;line-height:1.45;color:#e2e8f0;border-radius:2px;"></div>
  </div>
</section>
<script>
(function(){
  const CFG_KEY = "roi_sanoh_suite_cfg_v1";
  const LOG_KEY = "roi_sanoh_suite_logs_v1";
  const DEF_CFG = {
    suiteActive: true,
    urlTool: true,
    textTool: true,
    deviceTool: true,
    diffTool: true,
    maxLogs: 80
  };

  function loadCfg(){
    try{ return Object.assign({}, DEF_CFG, JSON.parse(localStorage.getItem(CFG_KEY) || "{}")); }
    catch(e){ return Object.assign({}, DEF_CFG); }
  }
  function saveCfg(c){ localStorage.setItem(CFG_KEY, JSON.stringify(c)); }
  function loadLogs(){
    try{ const arr = JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); return Array.isArray(arr) ? arr : []; }
    catch(e){ return []; }
  }
  function saveLogs(arr){
    const c = loadCfg();
    const limit = Math.max(1, parseInt(c.maxLogs, 10) || 80);
    localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(0, limit)));
  }
  function esc(v){
    return String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function addLog(tool, summary){
    const logs = loadLogs();
    logs.unshift({ tool: tool, summary: summary, time: new Date().toLocaleString("fr-FR") });
    saveLogs(logs);
    renderAdminSuite();
  }

  function detectPlatform(hostname, pathname){
    const h = hostname.toLowerCase();
    if (h.includes("whatsapp.com")) return "WhatsApp";
    if (h.includes("tiktok.com")) return "TikTok";
    if (h.includes("youtube.com") || h.includes("youtu.be")) return "YouTube";
    if (h.includes("snapchat.com")) return "Snapchat";
    if (h.includes("instagram.com")) return "Instagram";
    if (h.includes("facebook.com") || h.includes("fb.watch")) return "Facebook";
    if (h.includes("github.com")) return "GitHub";
    return "Lien web (" + h + ")";
  }

  function runUrlAnalysis(){
    const cfg = loadCfg();
    const out = document.getElementById("suite-url-out");
    if (!cfg.suiteActive || !cfg.urlTool){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Outil désactivé par l'administrateur.</span>"; return; }
    const raw = (document.getElementById("suite-url-input").value || "").trim();
    if (!raw){ out.innerHTML = "<span style='color:#fbbf24;'>Collez un lien à analyser.</span>"; return; }
    let target = raw;
    if (!/^https?:\/\//i.test(target)) target = "https://" + target;
    try{
      const u = new URL(target);
      const platform = detectPlatform(u.hostname, u.pathname);
      const segs = u.pathname.split("/").filter(Boolean);
      const handle = segs.length ? segs[segs.length - 1] : "racine";
      const paramsCount = Array.from(u.searchParams.keys()).length;
      const httpsOk = u.protocol === "https:";
      const shortener = /(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|cutt\.ly|rb\.gy)/i.test(u.hostname);
      const html =
        "<div><strong>Plateforme :</strong> " + esc(platform) + "</div>" +
        "<div><strong>Sécurité :</strong> " + (httpsOk ? "HTTPS actif" : "HTTP non sécurisé") + "</div>" +
        "<div><strong>Identifiant / segment final :</strong> " + esc(handle) + "</div>" +
        "<div><strong>Paramètres URL :</strong> " + paramsCount + (shortener ? " • <span style='color:#fbbf24;'>Lien raccourci détecté</span>" : "") + "</div>";
      out.innerHTML = html;
      addLog("Lien/URL", platform + " • " + handle);
    }catch(e){
      out.innerHTML = "<span style='color:#fca5a5;'>Format d'URL invalide.</span>";
    }
  }

  function runTextAnalysis(){
    const cfg = loadCfg();
    const out = document.getElementById("suite-text-out");
    if (!cfg.suiteActive || !cfg.textTool){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Outil désactivé par l'administrateur.</span>"; return; }
    const txt = (document.getElementById("suite-text-input").value || "").trim();
    if (!txt){ out.innerHTML = "<span style='color:#fbbf24;'>Collez un texte ou une bio à analyser.</span>"; return; }
    const chars = txt.length;
    const words = txt.split(/\s+/).filter(Boolean).length;
    const hashtags = (txt.match(/#[\w\u00C0-\u017F_]+/g) || []).length;
    const mentions = (txt.match(/@[\w\u00C0-\u017F._-]+/g) || []).length;
    const urls = (txt.match(/https?:\/\/\S+/gi) || []).length;
    const score = Math.min(100, Math.max(15, Math.round((Math.min(words, 40) * 1.6) + (hashtags * 6) + (mentions * 6) + (urls * 8))));
    out.innerHTML =
      "<div><strong>Caractères :</strong> " + chars + " | <strong>Mots :</strong> " + words + "</div>" +
      "<div><strong>Hashtags :</strong> " + hashtags + " | <strong>Mentions (@) :</strong> " + mentions + " | <strong>Liens :</strong> " + urls + "</div>" +
      "<div><strong>Indice de complétude :</strong> " + score + "/100</div>";
    addLog("Texte/Bio", words + " mots • score " + score + "/100");
  }

  function runDeviceAnalysis(){
    const cfg = loadCfg();
    const out = document.getElementById("suite-dev-out");
    if (!cfg.suiteActive || !cfg.deviceTool){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Outil désactivé par l'administrateur.</span>"; return; }
    const w = window.innerWidth, h = window.innerHeight;
    const orient = w >= h ? "Paysage" : "Portrait";
    const lang = navigator.language || "inconnu";
    const online = navigator.onLine ? "En ligne" : "Hors ligne";
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const netType = conn && conn.effectiveType ? conn.effectiveType.toUpperCase() : "Standard";
    const touch = ("ontouchstart" in window || navigator.maxTouchPoints > 0) ? "Tactile" : "Non tactile";
    out.innerHTML =
      "<div><strong>Écran :</strong> " + w + "x" + h + " px (" + orient + ") • <strong>Saisie :</strong> " + touch + "</div>" +
      "<div><strong>Réseau :</strong> " + online + " (" + esc(netType) + ") • <strong>Langue :</strong> " + esc(lang) + "</div>";
    addLog("Appareil", w + "x" + h + " • " + online);
  }

  function runDiffAnalysis(){
    const cfg = loadCfg();
    const out = document.getElementById("suite-diff-out");
    if (!cfg.suiteActive || !cfg.diffTool){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Outil désactivé par l'administrateur.</span>"; return; }
    const aLines = (document.getElementById("suite-diff-a").value || "").split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean);
    const bLines = (document.getElementById("suite-diff-b").value || "").split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean);
    const uniqueAll = Array.from(new Set(aLines.concat(bLines)));
    const common = aLines.filter(function(x){ return bLines.includes(x); });
    const onlyA = aLines.filter(function(x){ return !bLines.includes(x); });
    const onlyB = bLines.filter(function(x){ return !aLines.includes(x); });
    out.innerHTML =
      "<div><strong>Éléments uniques combinés :</strong> " + uniqueAll.length + " | <strong>Communs :</strong> " + common.length + "</div>" +
      "<div><strong>Uniquement dans A :</strong> " + onlyA.length + " | <strong>Uniquement dans B :</strong> " + onlyB.length + "</div>" +
      "<div style='margin-top:4px;padding:6px;border-radius:2px;background:#0f172a;color:#93c5fd;word-break:break-word;'><strong>Liste nettoyée sans doublons :</strong> " + (uniqueAll.length ? esc(uniqueAll.join(" | ")) : "Aucun élément") + "</div>";
    addLog("Comparateur", uniqueAll.length + " uniques • " + common.length + " communs");
  }

  function applySuiteState(){
    const cfg = loadCfg();
    const sec = document.getElementById("roi-sanoh-analysis-suite");
    const msg = document.getElementById("suite-global-msg");
    if (sec) sec.style.display = cfg.suiteActive ? "block" : "none";
    if (msg){
      const activeCount = [cfg.urlTool, cfg.textTool, cfg.deviceTool, cfg.diffTool].filter(Boolean).length;
      msg.textContent = cfg.suiteActive
        ? (activeCount + "/4 outils d'analyse actifs")
        : "Suite d'analyses mise en pause dans le panneau administrateur.";
    }
    const m1 = document.getElementById("mod-url-analyzer");
    const m2 = document.getElementById("mod-text-analyzer");
    const m3 = document.getElementById("mod-device-analyzer");
    const m4 = document.getElementById("mod-diff-analyzer");
    if (m1) m1.style.opacity = cfg.urlTool ? "1" : "0.45";
    if (m2) m2.style.opacity = cfg.textTool ? "1" : "0.45";
    if (m3) m3.style.opacity = cfg.deviceTool ? "1" : "0.45";
    if (m4) m4.style.opacity = cfg.diffTool ? "1" : "0.45";
  }

  function findAdminContainer(){
    const candidates = Array.from(document.querySelectorAll("div,section,aside,form")).filter(function(el){
      if (el.id === "roi-suite-admin-panel" || el.closest("#roi-suite-admin-panel")) return false;
      const cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      const txt = el.innerText || "";
      return (txt.includes("Panel Administrateur") || txt.includes("1. Arrière-plan") || txt.includes("2. Arrière-plan")) && txt.length < 7500;
    });
    candidates.sort(function(a,b){ return (a.innerText || "").length - (b.innerText || "").length; });
    return candidates[0] || null;
  }

  function renderAdminSuite(){
    const host = findAdminContainer();
    if (!host) return;
    let panel = document.getElementById("roi-suite-admin-panel");
    if (!panel){
      panel = document.createElement("div");
      panel.id = "roi-suite-admin-panel";
      panel.style.cssText = "margin-top:16px;padding:14px;border-radius:2px;background:#0f172a;border:2px solid #38bdf8;color:#fff;font-size:13px;box-sizing:border-box;";
      host.appendChild(panel);
    }
    const cfg = loadCfg();
    const logs = loadLogs();
    const activeEl = document.activeElement ? document.activeElement.id : "";
    const maxVal = activeEl === "suite-max-logs-input" ? document.getElementById("suite-max-logs-input").value : String(cfg.maxLogs);

    const logRows = logs.length
      ? logs.slice(0, 12).map(function(item){
          return "<div style='padding:7px 9px;border-radius:2px;background:#1e293b;margin-bottom:6px;'>" +
            "<strong style='color:#38bdf8;'>[" + esc(item.tool) + "]</strong> " + esc(item.summary) +
            "<div style='font-size:11px;color:#94a3b8;'>" + esc(item.time) + "</div></div>";
        }).join("")
      : "<div style='color:#94a3b8;'>Aucune activité enregistrée.</div>";

    panel.innerHTML =
      "<div style='font-weight:800;font-size:15px;color:#38bdf8;margin-bottom:10px;'>Contrôle Suite d'Analyses (Admin)</div>" +
      "<div style='display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;'>" +
        "<button id='adm-suite-master' type='button' style='padding:7px 11px;border-radius:2px;border:none;background:" + (cfg.suiteActive ? "#dc2626" : "#16a34a") + ";color:#fff;font-weight:700;'>" + (cfg.suiteActive ? "Désactiver toute la suite" : "Activer toute la suite") + "</button>" +
        "<button id='adm-suite-t1' type='button' style='padding:7px 11px;border-radius:2px;border:none;background:" + (cfg.urlTool ? "#2563eb" : "#334155") + ";color:#fff;font-weight:700;'>Liens/URLs : " + (cfg.urlTool ? "ON" : "OFF") + "</button>" +
        "<button id='adm-suite-t2' type='button' style='padding:7px 11px;border-radius:2px;border:none;background:" + (cfg.textTool ? "#2563eb" : "#334155") + ";color:#fff;font-weight:700;'>Texte/Bio : " + (cfg.textTool ? "ON" : "OFF") + "</button>" +
        "<button id='adm-suite-t3' type='button' style='padding:7px 11px;border-radius:2px;border:none;background:" + (cfg.deviceTool ? "#2563eb" : "#334155") + ";color:#fff;font-weight:700;'>Appareil : " + (cfg.deviceTool ? "ON" : "OFF") + "</button>" +
        "<button id='adm-suite-t4' type='button' style='padding:7px 11px;border-radius:2px;border:none;background:" + (cfg.diffTool ? "#2563eb" : "#334155") + ";color:#fff;font-weight:700;'>Comparateur : " + (cfg.diffTool ? "ON" : "OFF") + "</button>" +
      "</div>" +
      "<div style='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;'>" +
        "<span>Limite historique :</span>" +
        "<input id='suite-max-logs-input' type='number' min='1' max='500' value='" + esc(maxVal) + "' style='width:80px;padding:6px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;' />" +
        "<button id='adm-suite-save-lim' type='button' style='padding:6px 12px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:700;'>Appliquer</button>" +
      "</div>" +
      "<div style='font-weight:700;color:#4ade80;margin-bottom:6px;'>Journal d'analyses (" + logs.length + ")</div>" +
      "<div style='max-height:190px;overflow-y:auto;border-radius:2px;'>" + logRows + "</div>";

    document.getElementById("adm-suite-master").onclick = function(){ const c = loadCfg(); c.suiteActive = !c.suiteActive; saveCfg(c); applySuiteState(); renderAdminSuite(); };
    document.getElementById("adm-suite-t1").onclick = function(){ const c = loadCfg(); c.urlTool = !c.urlTool; saveCfg(c); applySuiteState(); renderAdminSuite(); };
    document.getElementById("adm-suite-t2").onclick = function(){ const c = loadCfg(); c.textTool = !c.textTool; saveCfg(c); applySuiteState(); renderAdminSuite(); };
    document.getElementById("adm-suite-t3").onclick = function(){ const c = loadCfg(); c.deviceTool = !c.deviceTool; saveCfg(c); applySuiteState(); renderAdminSuite(); };
    document.getElementById("adm-suite-t4").onclick = function(){ const c = loadCfg(); c.diffTool = !c.diffTool; saveCfg(c); applySuiteState(); renderAdminSuite(); };
    document.getElementById("adm-suite-save-lim").onclick = function(){
      const c = loadCfg();
      const v = parseInt(document.getElementById("suite-max-logs-input").value, 10);
      if (Number.isFinite(v) && v >= 1) c.maxLogs = v;
      saveCfg(c);
      saveLogs(loadLogs());
      renderAdminSuite();
    };
  }

  function bindSuite(){
    const b1 = document.getElementById("suite-url-btn");
    const b2 = document.getElementById("suite-text-btn");
    const b3 = document.getElementById("suite-dev-btn");
    const b4 = document.getElementById("suite-diff-btn");
    if (b1 && !b1.dataset.b){ b1.dataset.b = "1"; b1.addEventListener("click", runUrlAnalysis); }
    if (b2 && !b2.dataset.b){ b2.dataset.b = "1"; b2.addEventListener("click", runTextAnalysis); }
    if (b3 && !b3.dataset.b){ b3.dataset.b = "1"; b3.addEventListener("click", runDeviceAnalysis); }
    if (b4 && !b4.dataset.b){ b4.dataset.b = "1"; b4.addEventListener("click", runDiffAnalysis); }
    applySuiteState();
    renderAdminSuite();
  }

  setInterval(renderAdminSuite, 900);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindSuite);
  else bindSuite();
})();
</script>
<!-- ROI_SANOH_ANALYSIS_SUITE_END -->
"""

if "</body>" in s:
    s = s.replace("</body>", suite_block + "\n</body>", 1)
else:
    s = s + "\n" + suite_block

p.write_text(s, encoding="utf-8")
print("ROI_ANALYSIS_SUITE_ALL_SQUARE_OK")
