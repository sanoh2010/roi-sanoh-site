(function(){
  const CFG_K="roi_sanoh_suite_cfg_v1",LOG_K="roi_sanoh_suite_logs_v1",VIS_K="roi_sanoh_suite_visits_v1",SCH_K="roi_sanoh_sched_v1";
  const DEF={suiteActive:true,urlTool:true,textTool:true,deviceTool:true,diffTool:true,maxAnalyses:100,maxLogs:80};
  const SCH_DEF={enabled:false,days:[1,2,3,4,5,6],openTime:"01:15:00",closeTime:"01:16:00",manualOverride:"auto",notice:"Site temporairement fermé."};
  const DAY_NAMES=["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"];
  const esc=v=>String(v||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const loadCfg=()=>{try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(CFG_K)||"{}"));}catch(e){return Object.assign({},DEF);}};
  const saveCfg=c=>localStorage.setItem(CFG_K,JSON.stringify(c));
  const loadLogs=()=>{try{const a=JSON.parse(localStorage.getItem(LOG_K)||"[]");return Array.isArray(a)?a:[];}catch(e){return[];}};
  const saveLogs=a=>{const lim=Math.max(1,parseInt(loadCfg().maxLogs,10)||80);localStorage.setItem(LOG_K,JSON.stringify(a.slice(0,lim)));};
  const loadVisits=()=>{try{const v=JSON.parse(localStorage.getItem(VIS_K)||"{}");return{count:Math.max(0,parseInt(v.count,10)||0),lastVisit:String(v.lastVisit||"")};}catch(e){return{count:0,lastVisit:""};}};
  const recordVisit=()=>{const v=loadVisits();v.count+=1;v.lastVisit=new Date().toLocaleString("fr-FR");localStorage.setItem(VIS_K,JSON.stringify(v));return v;};
  function normTime(val,fb){const m=String(val||"").trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);if(!m)return fb;const h=Math.min(23,Math.max(0,parseInt(m[1],10))),mi=Math.min(59,Math.max(0,parseInt(m[2],10))),s=Math.min(59,Math.max(0,parseInt(m[3]||"0",10)));return String(h).padStart(2,"0")+":"+String(mi).padStart(2,"0")+":"+String(s).padStart(2,"0");}
  function toSec(t){const p=normTime(t,"00:00:00").split(":").map(Number);return p[0]*3600+p[1]*60+p[2];}
  function loadSch(){try{const r=JSON.parse(localStorage.getItem(SCH_K)||"{}");const days=Array.isArray(r.days)?r.days.map(Number).filter(d=>d>=0&&d<=6):SCH_DEF.days.slice();return{enabled:Boolean(r.enabled),days:Array.from(new Set(days)),openTime:normTime(r.openTime,SCH_DEF.openTime),closeTime:normTime(r.closeTime,SCH_DEF.closeTime),manualOverride:["auto","open","closed"].includes(r.manualOverride)?r.manualOverride:"auto",notice:String(r.notice||SCH_DEF.notice)};}catch(e){return Object.assign({},SCH_DEF,{days:SCH_DEF.days.slice()});}}
  function saveSch(s){localStorage.setItem(SCH_K,JSON.stringify(s));}
  function evalSchedule(now){
    const sc=loadSch();
    if(!sc.enabled){if(sc.manualOverride==="closed")return{isOpen:false,nextLabel:"Fermé manuellement",diffSec:null};return{isOpen:true,nextLabel:"Actif",diffSec:null};}
    if(sc.manualOverride==="open")return{isOpen:true,nextLabel:"Fermeture "+sc.closeTime,diffSec:null};
    if(sc.manualOverride==="closed")return{isOpen:false,nextLabel:"Ouverture "+sc.openTime,diffSec:null};
    const dNow=now.getDay(),secNow=now.getHours()*3600+now.getMinutes()*60+now.getSeconds(),oSec=toSec(sc.openTime),cSec=toSec(sc.closeTime),dayAllowed=sc.days.includes(dNow);
    let openNow=false;if(dayAllowed){if(oSec===cSec)openNow=true;else if(oSec<cSec)openNow=(secNow>=oSec&&secNow<cSec);else openNow=(secNow>=oSec||secNow<cSec);}
    function nextOpen(){for(let add=0;add<=7;add++){const c=new Date(now.getFullYear(),now.getMonth(),now.getDate()+add,Math.floor(oSec/3600),Math.floor((oSec%3600)/60),oSec%60);if(sc.days.includes(c.getDay())&&c.getTime()>now.getTime())return c;}return new Date(now.getTime()+86400000);}
    function nextClose(){
      const ct=new Date(now.getFullYear(),now.getMonth(),now.getDate(),Math.floor(cSec/3600),Math.floor((cSec%3600)/60),cSec%60);
      if(oSec<cSec){if(ct.getTime()>now.getTime())return ct;return new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,Math.floor(cSec/3600),Math.floor((cSec%3600)/60),cSec%60);}
      if(oSec>cSec){if(secNow>=oSec)return new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,Math.floor(cSec/3600),Math.floor((cSec%3600)/60),cSec%60);if(ct.getTime()>now.getTime())return ct;}
      return new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,Math.floor(cSec/3600),Math.floor((cSec%3600)/60),cSec%60);
    }
    if(openNow){const n=nextClose();return{isOpen:true,nextLabel:"Fermeture dans",diffSec:Math.max(0,Math.floor((n.getTime()-now.getTime())/1000))};}
    const n=nextOpen();return{isOpen:false,nextLabel:"Ouverture ("+DAY_NAMES[n.getDay()]+" "+sc.openTime+")",diffSec:Math.max(0,Math.floor((n.getTime()-now.getTime())/1000))};
  }
  function fmtCountdown(sec){if(sec===null||!Number.isFinite(sec))return"--:--:--";const d=Math.floor(sec/86400),h=Math.floor((sec%86400)/3600),m=Math.floor((sec%3600)/60),s=sec%60;return(d>0?d+"j ":"")+String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");}
  function findAdm(){const els=Array.from(document.querySelectorAll("div,section,aside,form,dialog")).filter(el=>!el.id.includes("roi-")&&!el.closest("#roi-suite-admin-panel,#roi-sanoh-analysis-suite,#roi-gate-overlay")&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden"&&/administrateur|admin|arrière-plan|arriere-plan/i.test(el.innerText||"")&&(el.innerText||"").length>10&&(el.innerText||"").length<15000);els.sort((a,b)=>(a.innerText||"").length-(b.innerText||"").length);return els[0]||null;}
  function enforceScheduleGate(){
    const now=new Date(),st=evalSchedule(now),sc=loadSch(),admHost=findAdm();let gate=document.getElementById("roi-gate-overlay");
    if(!st.isOpen&&!admHost){
      if(!gate){gate=document.createElement("div");gate.id="roi-gate-overlay";gate.style.cssText="position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.97);color:#fff;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif;";document.body.appendChild(gate);}
      gate.innerHTML="<div style='width:100%;max-width:340px;padding:16px;border-radius:2px;background:#0f172a;border:2px solid #38bdf8;text-align:center;box-sizing:border-box;'><div style='font-size:15px;font-weight:800;color:#38bdf8;margin-bottom:6px;'>ROI_SANOH_OFFICIEL</div><div style='font-size:12px;font-weight:700;color:#f87171;margin-bottom:6px;'>SITE FERMÉ</div><div style='font-size:11px;color:#cbd5e1;margin-bottom:10px;'>"+esc(sc.notice)+"</div><div style='padding:8px;border-radius:2px;background:#1e293b;border:1px solid #334155;margin-bottom:8px;'><div style='font-size:10px;color:#94a3b8;'>"+esc(st.nextLabel)+"</div><div style='font-size:18px;font-weight:800;color:#4ade80;margin-top:2px;'>"+esc(fmtCountdown(st.diffSec))+"</div></div><div style='font-size:10px;color:#94a3b8;margin-bottom:10px;'>Heure : "+esc(now.toLocaleTimeString("fr-FR"))+"</div><button id='roi-gate-admin-btn' type='button' style='width:100%;padding:8px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:800;font-size:11px;cursor:pointer;'>Connexion Admin</button></div>";
      const gb=document.getElementById("roi-gate-admin-btn");
      if(gb&&!gb.dataset.b){gb.dataset.b="1";gb.onclick=function(){const trg=Array.from(document.querySelectorAll("button,a,div,span")).find(el=>/administrateur|admin|déverrouiller|deverrouiller|panel/i.test((el.innerText||"").trim())&&(el.innerText||"").trim().length<45);if(trg)trg.click();gate.style.display="none";};}
    }else if(gate){gate.remove();}
    const liveBox=document.getElementById("roi-sched-live-status");
    if(liveBox)liveBox.innerHTML="<span style='color:"+(st.isOpen?"#4ade80":"#f87171")+";font-weight:800;'>"+(st.isOpen?"OUVERT":"FERMÉ")+"</span> • "+esc(st.nextLabel)+" : <strong>"+esc(fmtCountdown(st.diffSec))+"</strong> ("+esc(now.toLocaleTimeString("fr-FR"))+")";
  }
  function canRun(flag,out){if(!evalSchedule(new Date()).isOpen){if(out)out.innerHTML="<span style='color:#fca5a5;'>Site fermé</span>";return false;}const c=loadCfg(),logs=loadLogs(),maxA=Math.max(0,parseInt(c.maxAnalyses,10));if(!c.suiteActive||!flag){if(out)out.innerHTML="<span style='color:#fca5a5;'>OFF</span>";return false;}if(Number.isFinite(maxA)&&logs.length>=maxA){if(out)out.innerHTML="<span style='color:#fca5a5;'>Max "+maxA+"</span>";return false;}return true;}
  function addLog(tool,sum){const logs=loadLogs();logs.unshift({tool:tool,summary:sum,time:new Date().toLocaleString("fr-FR")});saveLogs(logs);renderAdm();}
  function runUrl(){const c=loadCfg(),out=document.getElementById("suite-url-out");if(!canRun(c.urlTool,out))return;let raw=(document.getElementById("suite-url-input").value||"").trim();if(!raw){out.innerHTML="<span style='color:#fbbf24;'>Lien requis</span>";return;}if(!/^https?:\/\//i.test(raw))raw="https://"+raw;try{const u=new URL(raw),segs=u.pathname.split("/").filter(Boolean),h=u.hostname.toLowerCase();const plat=h.includes("whatsapp.com")?"WhatsApp":h.includes("tiktok.com")?"TikTok":h.includes("youtube.com")||h.includes("youtu.be")?"YouTube":h.includes("snapchat.com")?"Snapchat":h.includes("instagram.com")?"Instagram":h.includes("facebook.com")?"Facebook":h;out.innerHTML="<strong>"+esc(plat)+"</strong> • "+esc(segs[segs.length-1]||"racine");addLog("Liens",plat+" • "+(segs[segs.length-1]||"racine"));}catch(e){out.innerHTML="<span style='color:#fca5a5;'>URL invalide</span>";}}
  function runTxt(){const c=loadCfg(),out=document.getElementById("suite-text-out");if(!canRun(c.textTool,out))return;const t=(document.getElementById("suite-text-input").value||"").trim();if(!t){out.innerHTML="<span style='color:#fbbf24;'>Texte requis</span>";return;}const w=t.split(/\s+/).filter(Boolean).length,sc=Math.min(100,Math.max(15,Math.round(Math.min(w,40)*1.6+((t.match(/#[\w\u00C0-\u017F_]+/g)||[]).length*6)+((t.match(/@[\w\u00C0-\u017F._-]+/g)||[]).length*6))));out.innerHTML="<strong>"+w+" mots</strong> • Score <strong>"+sc+"/100</strong>";addLog("Texte",w+" mots • "+sc+"/100");}
  function runDev(){const c=loadCfg(),out=document.getElementById("suite-dev-out");if(!canRun(c.deviceTool,out))return;const w=window.innerWidth,h=window.innerHeight;out.innerHTML="<strong>"+w+"x"+h+"</strong> • "+(navigator.onLine?"Actif":"Hors ligne");addLog("Appareil",w+"x"+h);}
  function runDiff(){const c=loadCfg(),out=document.getElementById("suite-diff-out");if(!canRun(c.diffTool,out))return;const a=(document.getElementById("suite-diff-a").value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);const b=(document.getElementById("suite-diff-b").value||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);const uniq=Array.from(new Set(a.concat(b)));out.innerHTML="<strong>"+uniq.length+" uniques</strong> : "+esc(uniq.slice(0,3).join(", ")||"Vide");addLog("Comparateur",uniq.length+" uniques");}
  function applySquarePlatform(){
    document.documentElement.style.overflowX="clip";document.body.style.overflowX="clip";document.body.style.maxWidth="100vw";
    const titleEl=document.querySelector(".site-title, h1");
    if(titleEl){titleEl.style.borderRadius="0px";titleEl.style.background="transparent";titleEl.style.border="none";titleEl.style.marginTop="20px";titleEl.style.fontSize="clamp(16px, 4.5vw, 24px)";titleEl.style.maxWidth="170px";titleEl.style.wordBreak="break-word";}
    document.querySelectorAll("section,div,button,input,textarea,select,a").forEach(function(el){
      if(el===titleEl||(titleEl&&titleEl.contains(el))||el.id==="roi-gate-overlay")return;
      if(el.offsetWidth>0&&el.offsetHeight>0&&el.offsetWidth<700&&el.offsetHeight<700){const r=getComputedStyle(el).borderRadius;if(r&&r!=="0px"&&r!=="2px")el.style.borderRadius="2px";}
    });
    const hist=document.getElementById("wa-public-history");
    if(hist){hist.style.borderRadius="2px";hist.style.width="100%";hist.style.boxSizing="border-box";hist.style.display="grid";hist.style.gridTemplateColumns="repeat(2, minmax(0, 1fr))";hist.style.gap="8px";Array.from(hist.children).forEach(function(ch){ch.style.borderRadius="2px";ch.style.padding="8px";ch.style.maxHeight="124px";ch.style.overflow="hidden";ch.style.fontSize="10px";ch.style.lineHeight="1.25";ch.style.wordBreak="break-word";ch.style.boxSizing="border-box";});}
  }
  function initRoamingIcons(){
    if(document.getElementById("roi-roam-style"))return;
    const st=document.createElement("style");st.id="roi-roam-style";
    st.textContent="@keyframes roiSnapRoam{0%{transform:translate(0,0) rotate(0deg);}25%{transform:translate(26px,18px) rotate(8deg);}50%{transform:translate(8px,40px) rotate(-6deg);}75%{transform:translate(-14px,20px) rotate(6deg);}100%{transform:translate(0,0) rotate(0deg);}}@keyframes roiTikRoam{0%{transform:translate(0,0) rotate(0deg);}25%{transform:translate(-24px,20px) rotate(-8deg);}50%{transform:translate(-8px,42px) rotate(7deg);}75%{transform:translate(14px,16px) rotate(-5deg);}100%{transform:translate(0,0) rotate(0deg);}}.roi-roam-snap{animation:roiSnapRoam 7s ease-in-out infinite;}.roi-roam-tik{animation:roiTikRoam 8s ease-in-out infinite;}";
    document.head.appendChild(st);
    setInterval(function(){document.querySelectorAll("a,img,span,div,button").forEach(function(el){if(el.closest("#roi-sanoh-analysis-suite,#roi-suite-admin-panel,#wa-public-history,#roi-gate-overlay"))return;const h=(el.getAttribute&&el.getAttribute("href"))||"",alt=(el.getAttribute&&el.getAttribute("alt"))||"",txt=(el.innerText||"");if(h.includes("snapchat.com")||alt.toLowerCase().includes("snap")||txt.includes("👻")){el.classList.add("roi-roam-snap");if(getComputedStyle(el).position==="static")el.style.position="relative";}if(h.includes("tiktok.com")||alt.toLowerCase().includes("tiktok")||txt.toLowerCase().includes("tiktok")){el.classList.add("roi-roam-tik");if(getComputedStyle(el).position==="static")el.style.position="relative";}});},1200);
  }
  function applyState(){applySquarePlatform();enforceScheduleGate();const c=loadCfg(),logs=loadLogs(),sec=document.getElementById("roi-sanoh-analysis-suite"),msg=document.getElementById("suite-global-msg");if(sec)sec.style.display=c.suiteActive?"block":"none";if(msg)msg.textContent=c.suiteActive?([c.urlTool,c.textTool,c.deviceTool,c.diffTool].filter(Boolean).length+"/4 • "+logs.length+"/"+c.maxAnalyses):"OFF";}
  function renderAdm(){
    applySquarePlatform();
    const host=findAdm();let p=document.getElementById("roi-suite-admin-panel");
    if(!host){if(p)p.remove();return;}
    if(!p){p=document.createElement("div");p.id="roi-suite-admin-panel";p.style.cssText="margin-top:14px;padding:12px;border-radius:2px;background:#0f172a;border:2px solid #38bdf8;color:#fff;font-size:12px;box-sizing:border-box;";host.appendChild(p);}
    const c=loadCfg(),logs=loadLogs(),v=loadVisits(),sc=loadSch(),act=document.activeElement?document.activeElement.id:"";
    const valOf=(id,fb)=>(act===id&&document.getElementById(id))?document.getElementById(id).value:fb;
    const maV=valOf("suite-max-analyses-input",String(c.maxAnalyses)),mlV=valOf("suite-max-logs-input",String(c.maxLogs));
    const opV=valOf("adm-sch-open",sc.openTime),clV=valOf("adm-sch-close",sc.closeTime),ntV=valOf("adm-sch-notice",sc.notice);
    const sq="background:#1e293b;border:1px solid #334155;border-radius:2px;padding:8px;text-align:center;box-sizing:border-box;";
    const inp="padding:4px 6px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;font-size:11px;box-sizing:border-box;";
    const dayBtns=[1,2,3,4,5,6,0].map(d=>{const on=sc.days.includes(d);return"<button type='button' class='adm-sch-day' data-day='"+d+"' style='padding:4px 0;border-radius:2px;border:1px solid #475569;background:"+(on?"#0284c7":"#1e293b")+";color:#fff;font-size:10px;font-weight:700;'>"+DAY_NAMES[d]+"</button>";}).join("");
    p.innerHTML="<div style='font-weight:800;font-size:14px;color:#38bdf8;margin-bottom:8px;text-align:center;'>Contrôle &amp; Stats (Admin)</div>"+
      "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;'>"+
        "<div style='"+sq+"'><div style='color:#94a3b8;font-size:11px;'>Visites</div><strong style='font-size:14px;'>"+v.count+"</strong></div>"+
        "<div style='"+sq+"'><div style='color:#94a3b8;font-size:11px;'>Analyses</div><strong style='font-size:14px;'>"+logs.length+"/"+c.maxAnalyses+"</strong></div>"+
        "<div style='"+sq+"'><div style='color:#4ade80;font-size:11px;'>Liens</div><strong style='font-size:14px;'>"+logs.filter(i=>i.tool==="Liens").length+"</strong></div>"+
        "<div style='"+sq+"'><div style='color:#38bdf8;font-size:11px;'>Texte / App / Comp</div><strong style='font-size:12px;'>"+logs.filter(i=>i.tool==="Texte").length+" / "+logs.filter(i=>i.tool==="Appareil").length+" / "+logs.filter(i=>i.tool==="Comparateur").length+"</strong></div>"+
      "</div>"+
      "<div style='font-size:11px;color:#94a3b8;margin-bottom:8px;text-align:center;'>Dernière visite : "+esc(v.lastVisit||"Maintenant")+"</div>"+
      "<div style='padding:8px;border-radius:2px;background:#1e293b;border:1px solid #38bdf8;margin-bottom:8px;'>"+
        "<div style='font-weight:800;font-size:12px;color:#38bdf8;margin-bottom:4px;text-align:center;'>Horaire Auto (Jour / H:M:S)</div>"+
        "<div id='roi-sched-live-status' style='font-size:11px;text-align:center;margin-bottom:6px;padding:4px;border-radius:2px;background:#0f172a;'></div>"+
        "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-bottom:6px;'>"+
          "<button id='adm-sch-toggle' type='button' style='padding:5px;border-radius:2px;border:none;background:"+(sc.enabled?"#16a34a":"#475569")+";color:#fff;font-weight:700;font-size:11px;'>Prog : "+(sc.enabled?"ACTIVE":"OFF")+"</button>"+
          "<button id='adm-sch-mode' type='button' style='padding:5px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:700;font-size:11px;'>Mode : "+esc(sc.manualOverride.toUpperCase())+"</button>"<button id='adm-sch-close-now' type='button' style='grid-column:1/-1;padding:5px;border-radius:2px;border:none;background:#dc2626;color:#fff;font-weight:800;font-size:11px;'>Fermer maintenant (Auto actif)</button>""+
        "</div>"+
        "<div style='display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-bottom:5px;'>"+dayBtns+"</div>"+
        "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-bottom:6px;'>"+
          "<button id='adm-sch-nosun' type='button' style='padding:4px;border-radius:2px;border:none;background:#334155;color:#fff;font-size:10px;font-weight:700;'>Sauf dimanche</button>"+
          "<button id='adm-sch-alldays' type='button' style='padding:4px;border-radius:2px;border:none;background:#334155;color:#fff;font-size:10px;font-weight:700;'>Tous les jours</button>"+
        "</div>"+
        "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:6px;'>"+
          "<div><div style='font-size:10px;color:#4ade80;margin-bottom:2px;'>Ouverture (HH:MM:SS)</div><input id='adm-sch-open' type='text' value='"+esc(opV)+"' style='"+inp+"width:100%;' /></div>"+
          "<div><div style='font-size:10px;color:#f87171;margin-bottom:2px;'>Fermeture (HH:MM:SS)</div><input id='adm-sch-close' type='text' value='"+esc(clV)+"' style='"+inp+"width:100%;' /></div>"+
        "</div>"+
        "<div style='margin-bottom:6px;'><div style='font-size:10px;color:#cbd5e1;margin-bottom:2px;'>Message fermeture</div><input id='adm-sch-notice' type='text' value='"+esc(ntV)+"' style='"+inp+"width:100%;' /></div>"+
        "<button id='adm-sch-save' type='button' style='width:100%;padding:6px;border-radius:2px;border:none;background:#16a34a;color:#fff;font-weight:800;font-size:11px;'>Enregistrer horaire</button>"+
      "</div>"+
      "<div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;'>"+
        "<button id='adm-suite-master' type='button' style='grid-column:1/-1;padding:6px;border-radius:2px;border:none;background:"+(c.suiteActive?"#dc2626":"#16a34a")+";color:#fff;font-weight:700;'>"+(c.suiteActive?"Désactiver suite":"Activer suite")+"</button>"+
        "<button id='adm-suite-t1' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.urlTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Liens:"+(c.urlTool?"ON":"OFF")+"</button>"+
        "<button id='adm-suite-t2' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.textTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Texte:"+(c.textTool?"ON":"OFF")+"</button>"+
        "<button id='adm-suite-t3' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.deviceTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Appareil:"+(c.deviceTool?"ON":"OFF")+"</button>"+
        "<button id='adm-suite-t4' type='button' style='padding:6px;border-radius:2px;border:none;background:"+(c.diffTool?"#2563eb":"#334155")+";color:#fff;font-weight:700;'>Comp:"+(c.diffTool?"ON":"OFF")+"</button>"+
      "</div>"+
      "<div style='display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:6px;'><span>Max analyses :</span><button id='adm-maxa-dec' type='button' style='padding:4px 8px;border-radius:2px;border:none;background:#334155;color:#fff;'>-</button><input id='suite-max-analyses-input' type='number' min='0' value='"+esc(maV)+"' style='width:64px;padding:4px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;' /><button id='adm-maxa-inc' type='button' style='padding:4px 8px;border-radius:2px;border:none;background:#334155;color:#fff;'>+</button></div>"+
      "<div style='display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:8px;'><span>Max journal :</span><input id='suite-max-logs-input' type='number' min='1' value='"+esc(mlV)+"' style='width:64px;padding:4px;border-radius:2px;border:1px solid #475569;background:#0f172a;color:#fff;' /><button id='adm-suite-save-lim' type='button' style='padding:4px 10px;border-radius:2px;border:none;background:#0284c7;color:#fff;font-weight:700;'>OK</button></div>"+
      "<div style='max-height:140px;overflow-y:auto;'>"+(logs.length?logs.slice(0,8).map(i=>"<div style='padding:5px;border-radius:2px;background:#1e293b;margin-bottom:4px;'><strong>["+esc(i.tool)+"]</strong> "+esc(i.summary)+"<div style='font-size:10px;color:#94a3b8;'>"+esc(i.time)+"</div></div>").join(""):"<div style='color:#94a3b8;text-align:center;'>Aucune analyse</div>")+"</div>";
    document.getElementById("adm-sch-toggle").onclick=()=>{const s=loadSch();s.enabled=!s.enabled;saveSch(s);applyState();renderAdm();};
    document.getElementById("adm-sch-mode").onclick=()=>{const s=loadSch();const ord=["auto","open","closed"];s.manualOverride=ord[(ord.indexOf(s.manualOverride)+1)%ord.length];saveSch(s);applyState();renderAdm();};const cn=document.getElementById("adm-sch-close-now");if(cn)cn.onclick=()=>{const s=loadSch();s.enabled=true;s.manualOverride="closed";saveSch(s);applyState();renderAdm();};
    p.querySelectorAll(".adm-sch-day").forEach(btn=>{btn.onclick=()=>{const d=parseInt(btn.getAttribute("data-day"),10),s=loadSch();s.days=s.days.includes(d)?s.days.filter(x=>x!==d):s.days.concat(d);saveSch(s);applyState();renderAdm();};});
    document.getElementById("adm-sch-nosun").onclick=()=>{const s=loadSch();s.days=[1,2,3,4,5,6];saveSch(s);applyState();renderAdm();};
    document.getElementById("adm-sch-alldays").onclick=()=>{const s=loadSch();s.days=[0,1,2,3,4,5,6];saveSch(s);applyState();renderAdm();};
    document.getElementById("adm-sch-save").onclick=()=>{const s=loadSch();s.openTime=normTime(document.getElementById("adm-sch-open").value,s.openTime);s.closeTime=normTime(document.getElementById("adm-sch-close").value,s.closeTime);s.notice=String(document.getElementById("adm-sch-notice").value||SCH_DEF.notice).trim()||SCH_DEF.notice;s.manualOverride="auto";saveSch(s);applyState();renderAdm();};
    document.getElementById("adm-suite-master").onclick=()=>{const x=loadCfg();x.suiteActive=!x.suiteActive;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t1").onclick=()=>{const x=loadCfg();x.urlTool=!x.urlTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t2").onclick=()=>{const x=loadCfg();x.textTool=!x.textTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t3").onclick=()=>{const x=loadCfg();x.deviceTool=!x.deviceTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-t4").onclick=()=>{const x=loadCfg();x.diffTool=!x.diffTool;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-maxa-dec").onclick=()=>{const x=loadCfg();x.maxAnalyses=Math.max(0,x.maxAnalyses-1);saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-maxa-inc").onclick=()=>{const x=loadCfg();x.maxAnalyses+=1;saveCfg(x);applyState();renderAdm();};
    document.getElementById("adm-suite-save-lim").onclick=()=>{const x=loadCfg(),va=parseInt(document.getElementById("suite-max-analyses-input").value,10),vl=parseInt(document.getElementById("suite-max-logs-input").value,10);if(Number.isFinite(va)&&va>=0)x.maxAnalyses=va;if(Number.isFinite(vl)&&vl>=1)x.maxLogs=vl;saveCfg(x);saveLogs(loadLogs());applyState();renderAdm();};
    enforceScheduleGate();
  }
  function start(){recordVisit();initRoamingIcons();[["suite-url-btn",runUrl],["suite-text-btn",runTxt],["suite-dev-btn",runDev],["suite-diff-btn",runDiff]].forEach(([id,fn])=>{const b=document.getElementById(id);if(b&&!b.dataset.b){b.dataset.b="1";b.addEventListener("click",fn);}});applyState();renderAdm();}
  setInterval(enforceScheduleGate,1000);setInterval(renderAdm,2500);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
