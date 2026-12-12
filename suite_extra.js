(function(){
  const CFG_K = "roi_sanoh_suite_cfg_v1", LOG_K = "roi_sanoh_suite_logs_v1", VIS_K = "roi_sanoh_suite_visits_v1";
  const DEF = { suiteActive: true, urlTool: true, textTool: true, deviceTool: true, diffTool: true, maxAnalyses: 100, maxLogs: 80 };
  const esc = v => String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const loadCfg = () => { try{ return Object.assign({}, DEF, JSON.parse(localStorage.getItem(CFG_K) || "{}")); }catch(e){ return Object.assign({}, DEF); } };
  const saveCfg = c => localStorage.setItem(CFG_K, JSON.stringify(c));
  const loadLogs = () => { try{ const a = JSON.parse(localStorage.getItem(LOG_K) || "[]"); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
  const saveLogs = a => { const lim = Math.max(1, parseInt(loadCfg().maxLogs, 10) || 80); localStorage.setItem(LOG_K, JSON.stringify(a.slice(0, lim))); };
  const loadVisits = () => { try{ const v = JSON.parse(localStorage.getItem(VIS_K) || "{}"); return { count: Math.max(0, parseInt(v.count, 10) || 0), lastVisit: String(v.lastVisit || "") }; }catch(e){ return { count: 0, lastVisit: "" }; } };
  const recordVisit = () => { const v = loadVisits(); v.count += 1; v.lastVisit = new Date().toLocaleString("fr-FR"); localStorage.setItem(VIS_K, JSON.stringify(v)); return v; };

  function canRun(flag, out){
    const c = loadCfg(), logs = loadLogs(), maxA = Math.max(0, parseInt(c.maxAnalyses, 10));
    if (!c.suiteActive || !flag){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Outil OFF</span>"; return false; }
    if (Number.isFinite(maxA) && logs.length >= maxA){ if (out) out.innerHTML = "<span style='color:#fca5a5;'>Limite " + maxA + " atteinte</span>"; return false; }
    return true;
  }
  function addLog(tool, sum){ const logs = loadLogs(); logs.unshift({ tool: tool, summary: sum, time: new Date().toLocaleString("fr-FR") }); saveLogs(logs); renderAdm(); }

  function runUrl(){
    const c = loadCfg(), out = document.getElementById("suite-url-out"); if (!canRun(c.urlTool, out)) return;
    let raw = (document.getElementById("suite-url-input").value || "").trim(); if (!raw){ out.innerHTML = "<span style='color:#fbbf24;'>Collez un lien</span>"; return; }
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    try{ const u = new URL(raw), segs = u.pathname.split("/").filter(Boolean), h = u.hostname.toLowerCase();
      const plat = h.includes("whatsapp.com")?"WhatsApp":h.includes("tiktok.com")?"TikTok":h.includes("youtube.com")||h.includes("youtu.be")?"YouTube":h.includes("snapchat.com")?"Snapchat":h.includes("instagram.com")?"Instagram":h.includes("facebook.com")?"Facebook":h;
      out.innerHTML = "<div><strong>" + esc(plat) + "</strong> • " + (u.protocol==="https:"?"HTTPS":"HTTP") + "</div><div>ID : " + esc(segs[segs.length-1]||"racine") + " • Params : " + Array.from(u.searchParams.keys()).length + "</div>";
      addLog("Liens", plat + " • " + (segs[segs.length-1]||"racine"));
    }catch(e){ out.innerHTML = "<span style='color:#fca5a5;'>URL invalide</span>"; }
  }
  function runTxt(){
    const c = loadCfg(), out = document.getElementById("suite-text-out"); if (!canRun(c.textTool, out)) return;
    const t = (document.getElementById("suite-text-input").value || "").trim(); if (!t){ out.innerHTML = "<span style='color:#fbbf24;'>Collez un texte</span>"; return; }
    const w = t.split(/\s+/).filter(Boolean).length, sc = Math.min(100, Math.max(15, Math.round(Math.min(w,40)*1.6 + ((t.match(/#[\w\u00C0-\u017F_]+/g)||[]).length*6) + ((t.match(/@[\w\u00C0-\u017F._-]+/g)||[]).length*6))));
    out.innerHTML = "<div><strong>" + t.length + " car.</strong> • " + w + " mots</div><div>Score : <strong>" + sc + "/100</strong></div>";
    addLog("Texte", w + " mots • " + sc + "/100");
  }
  function runDev(){
    const c = loadCfg(), out = document.getElementById("suite-dev-out"); if (!canRun(c.deviceTool, out)) return;
    const w = window.innerWidth, h = window.innerHeight, conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    out.innerHTML = "<div><strong>" + w + "x" + h + "</strong> (" + (w>=h?"Paysage":"Portrait") + ")</div><div>" + (navigator.onLine?"En ligne":"Hors ligne") + " • " + esc((conn&&conn.effectiveType)||"std") + "</div>";
    addLog("Appareil", w + "x" + h);
  }
  function runDiff(){
    const c = loadCfg(), out = document.getElementById("suite-diff-out"); if (!canRun(c.diffTool, out)) return;
    const a = (document.getElementById("suite-diff-a").value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const b = (document.getElementById("suite-diff-b").value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const uniq = Array.from(new Set(a.concat(b))), com = a.filter(x=>b.includes(x));
    out.innerHTML = "<div><strong>" + uniq.length + " uniques</strong> • " + com.length + " communs</div><div style='margin-top:4px;padding:5px;border-radius:2px;background:#0f172a;color:#93c5fd;word-break:break-word;'>" + esc(uniq.join(" | ")||"Vide") + "</div>";
    addLog("Comparateur", uniq.length + " uniques");
  }

  function findWaChannelBox(){
    const els = Array.from(document.querySelectorAll("div,section,form")).filter(function(el){
      if (el.id === "roi-sanoh-analysis-suite" || el.closest("#roi-sanoh-analysis-suite,#roi-suite-admin-panel,#wa-public-history")) return false;
      const t = (el.innerText || "").toLowerCase();
      return t.includes("analyse de chaîne whatsapp") || t.includes("analyse de chaine whatsapp") || t.includes("collez le lien de la chaîne whatsapp");
    });
    els.sort((a,b)=>(a.innerText||"").length-(b.innerText||"").length);
    return els[0] || null;
  }

  function syncBottomCenter(){
    document.documentElement.style.overflowX = "clip";
    document.body.style.overflowX = "clip";
    const waBox = findWaChannelBox();
    if (waBox){
      if (waBox.parentElement !== document.body) document.body.appendChild(waBox);
      waBox.style.cssText = "float:none;clear:both;display:block;width:92%;max-width:440px;margin:28px auto 18px auto;padding:12px;border-radius:2px;position:relative;left:auto;right:auto;top:auto;z-index:44;box-sizing:border-box;";
    }
    const sec = document.getElementById("roi-sanoh-analysis-suite");
    if (sec){
      if (sec.parentElement !== document.body) document.body.appendChild(sec);
      sec.style.cssText = "float:none;clear:both;display:block;width:92%;max-width:440px;margin:18px auto 18px auto;padding:12px;border-radius:2px;background:rgba(15,23,42,0.96);border:2px solid rgba(56,189,248,0.8);color:#fff;position:relative;left:auto;right:auto;top:auto;z-index:45;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;";
    }
    const hist = document.getElementById("wa-public-history");
    if (hist){
      if (hist.parentElement !== document.body) document.body.appendChild(hist);
      hist.style.cssText = "float:none;clear:both;width:92%;max-width:440px;margin:18px auto 52px auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;position:relative;left:auto;right:auto;top:auto;z-index:44;box-sizing:border-box;";
      Array.from(hist.children).forEach(function(ch){
        ch.style.borderRadius = "2px";
        ch.style.padding = "8px";
        ch.style.fontSize = "11px";
        ch.style.lineHeight = "1.35";
        ch.style.wordBreak = "break-word";
        ch.style.overflowWrap = "anywhere";
        ch.style.boxSizing = "border-box";
      });
    }
    const titleEl = document.querySelector(".site-title, h1");
    if (titleEl && !titleEl.dataset.roimoved){
      titleEl.dataset.roimoved = "1";
      titleEl.style.marginTop = "22px";
      titleEl.style.fontSize = "clamp(18px, 5vw, 28px)";
      titleEl.style.whiteSpace = "nowrap";
    }
  }

  function initRoamingIcons(){
    if (document.getElementById("roi-roam-style")) return;
    const st = document.createElement("style");
    st.id = "roi-roam-style";
    st.textContent = "@keyframes roiSnapRoam{0%{transform:translate(0,0) rotate(0deg);}25%{transform:translate(32px,20px) rotate(8deg);}50%{transform:translate(10px,46px) rotate(-6deg);}75%{transform:translate(-16px,24px) rotate(6deg);}100%{transform:translate(0,0) rotate(0deg);}}@keyframes roiTikRoam{0%{transform:translate(0,0) rotate(0deg);}25%{transform:translate(-28px,22px) rotate(-8deg);}50%{transform:translate(-10px,48px) rotate(7deg);}75%{transform:translate(16px,18px) rotate(-5deg);}100%{transform:translate(0,0) rotate(0deg);}}.roi-roam-snap{animation:roiSnapRoam 7s ease-in-out infinite;}.roi-roam-tik{animation:roiTikRoam 8s ease-in-out infinite;}";
    document.head.appendChild(st);
    setInterval(function(){
      document.querySelectorAll("a,img,span,div,button").forEach(function(el){
        if (el.closest("#roi-sanoh-analysis-suite,#roi-suite-admin-panel,#wa-public-history")) return;
        const h = (el.getAttribute && el.getAttribute("href")) || "";
        const alt = (el.getAttribute && el.getAttribute("alt")) || "";
        const txt = (el.innerText || "");
        if (h.includes("snapchat.com") || alt.toLowerCase().includes("snap") || txt.includes("👻")){
          el.classList.add("roi-roam-snap");
          if (getComputedStyle(el).position === "static") el.style.position = "relative";
        }
        if (h.includes("tiktok.com") || alt.toLowerCase().includes("tiktok") || txt.toLowerCase().includes("tiktok")){
          el.classList.add("roi-roam-tik");
          if (getComputedStyle(el).position === "static") el.style.position = "relative";
        }
      });
    }, 1200);
  }

  function applyState(){
    syncBottomCenter();
    const c = loadCfg(), logs = loadLogs(), sec = document.getElementById("roi-sanoh-analysis-suite"), msg = document.getElementById("suite-global-msg");
    if (sec) sec.style.display = c.suiteActive ? "block" : "none";
    if (msg) msg.textContent = c.suiteActive ? ([c.urlTool,c.textTool,c.deviceTool,c.diffTool].filter(Boolean).length + "/4 actifs • " + logs.length + "/" + c.maxAnalyses) : "Suite OFF";
  }
  function findAdm(){
    const els = Array.from(document.querySelectorAll("div,section,aside,form,dialog")).filter(el => !el.id.includes("roi-") && !el.closest("#roi-suite-admin-panel,#roi-sanoh-analysis-suite") && getComputedStyle(el).display!=="none" && getComputedStyle(el).visibility!=="hidden" && /administrateur|admin|arrière-plan|arriere-plan/i.test(el.innerText||"") && (el.innerText||"").length>10 && (el.innerText||"").length<15000);
    els.sort((a,b)=>(a.innerText||"").length-(b.innerText||"").length); return els[0]||null;
  }
  function renderAdm(){
    syncBottomCenter();
    const host = findAdm(); let p = document.getElementById("roi-suite-admin-panel");
    if (!host){ if (p) p.remove(); return; }
    if (!p){ p = document.createElement("div"); p.id = "roi-suite-admin-panel"; p.style.cssText = "margin-top:14px;padding:12px;border-radius:2px;background:#0f172a;border:2px solid #38bdf8;color:#fff;font-size:12px;box-sizing:border-box;"; host.appendChild(p); }
    const c = loadCfg(), logs = loadLogs(), v = loadVisits(), act = document.activeElement?document.activeElement.id:"";
    const maV = act==="suite-max-analyses-input"?document.getElementById("suite-max-analyses-input").value:String(c.maxAnalyses);
    const mlV = act==="suite-max-logs-input"?document.getElementById("suite-max-logs-input").value:String(c.maxLogs);
    const sq = "background:#1e293b;border:1px solid #334155;border-radius:2px;padding:8px;text-align:center;box-sizing:border-box;";
    p.innerHTML = "<div style='font-weight:800;font-size:14px;color:#38bdf8;margin-bottom:8px;text-align:center;'>Contrôle &amp; Stats (Admin)</div>" +
      "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;'>" +
        "<div style='"+sq+"'><div style='color:#94a3b8;font-size:11px;'>Visites</div><strong style='font-size:14px;'>"+v.count+"</strong></div>" +
        "<div style='"+sq+"'><div style='color:#94a3b8;font-size:11px;'>Analyses</div><strong style='font-size:14px;'>"+logs.length+"/"+c.maxAnalyses+"</strong></div>" +
        "<div style='"+sq+"'><div style='color:#4ade80;font-size:11px;'>Liens</div><strong style='font-size:14px;'>"+logs.filter(i=>i.tool==="Liens").length+"</strong></div>" +
        "<div style='"+sq+"'><div style='color:#38bdf8;font-size:11px;'>Texte / App / Comp</div><strong style='font-size:12px;'>"+logs.filter(i=>i.tool==="Texte").length+" / "+logs.filter(i=>i.tool==="Appareil").length+" / "+logs.filter(i=>i.tool==="Comparateur").length+"</strong></div>" +
      "</div>" +
      "<div style='font-size:11px;color:#94a3b8;margin-bottom:8px;text-align:center;'>Dernière visite : "+esc(v.lastVisit||"Maintenant")+"</div>" +
      "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;'>" +
        "<button id='adm-suite-master' type='button' style='grid-column:1/-1;padding:6px;border-radius:2px;border:none;background:"+(c.suiteActive?"#dc2626":"#16a34a")+";color:#fff;font-weight:700;'>"+(c.suiteActive?"Désactiver suite":"Activer suite")+"</button>" +
        "<button id='adm-suite-t1' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.urlTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Liens:"+(c.urlTool?"ON":"OFF")+"</button>" +
        "<button id='adm-suite-t2' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.textTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Texte:"+(c.textTool?"ON":"OFF")+"</button>" +
        "<button id='adm-suite-t3' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.deviceTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Appareil:"+(c.deviceTool?"ON":"OFF")+"</button>" +
        "<button id='adm-suite-t4' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.diffTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Comp:"+(c.diffTool?"ON":"OFF")+"</button>" +
      "</div>" +
      "<div style='display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:6px;'><span>Max analyses :</span><button id='adm-maxa-dec' type='button' style='padding:4px 8px;border-radius:2px;border:none;background:#334155;color:#fff;'>-</button><input id='suite-max-analyses-input' type='number' min='0' value='"+esc(maV)+"' style='width:64px;padding:4px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;' /><button id='adm-maxa-inc' type='button' style='padding:4px 8px;border-radius:2px;border:none;background:#334155;color:#fff;'>+</button></div>" +
      "<div style='display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:8px;'><span>Max journal :</span><input id='suite-max-logs-input' type='number' min='1' value='"+esc(mlV)+"' style='width:64px;padding:4px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;' /><button id='adm-suite-save-lim' type='button' style='padding:4px 10px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:700;'>OK</button></div>" +
      "<div style='max-height:140px;overflow-y:auto;'>" + (logs.length?logs.slice(0,8).map(i=>"<div style='padding:5px;border-radius:2px;background:#1e293b;margin-bottom:4px;'><strong>["+esc(i.tool)+"]</strong> "+esc(i.summary)+"<div style='font-size:10px;color:#94a3b8;'>"+esc(i.time)+"</div></div>").join(""):"<div style='color:#94a3b8;text-align:center;'>Aucune analyse</div>") + "</div>";
    document.getElementById("adm-suite-master").onclick=()=>{const x=loadCfg();x.suiteActive=!x.suiteActive;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t1").onclick=()=>{const x=loadCfg();x.urlTool=!x.urlTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t2").onclick=()=>{const x=loadCfg();x.textTool=!x.textTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t3").onclick=()=>{const x=loadCfg();x.deviceTool=!x.deviceTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t4").onclick=()=>{const x=loadCfg();x.diffTool=!x.diffTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-maxa-dec").onclick=()=>{const x=loadCfg();x.maxAnalyses=Math.max(0,x.maxAnalyses-1);saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-maxa-inc").onclick=()=>{const x=loadCfg();x.maxAnalyses+=1;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-save-lim").onclick=()=>{const x=loadCfg(),va=parseInt(document.getElementById("suite-max-analyses-input").value,10),vl=parseInt(document.getElementById("suite-max-logs-input").value,10);if(Number.isFinite(va)&&va>=0)x.maxAnalyses=va;if(Number.isFinite(vl)&&vl>=1)x.maxLogs=vl;saveCfg(x);saveLogs(loadLogs());applyState();renderAdm();};
  }
  function start(){
    recordVisit();
    initRoamingIcons();
    [["suite-url-btn",runUrl],["suite-text-btn",runTxt],["suite-dev-btn",runDev],["suite-diff-btn",runDiff]].forEach(([id,fn])=>{const b=document.getElementById(id);if(b&&!b.dataset.b){b.dataset.b="1";b.addEventListener("click",fn);}});
    applyState(); renderAdm();
  }
  setInterval(renderAdm, 900);
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
