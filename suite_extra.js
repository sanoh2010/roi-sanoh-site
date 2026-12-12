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
