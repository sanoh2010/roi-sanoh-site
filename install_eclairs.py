from pathlib import Path

ADMIN_START = "<!-- ROI_STUDIO_ECLAIRS_ADMIN_START -->"
ADMIN_END = "<!-- ROI_STUDIO_ECLAIRS_ADMIN_END -->"
PUB_START = "<!-- ROI_STUDIO_ECLAIRS_PUBLIC_START -->"
PUB_END = "<!-- ROI_STUDIO_ECLAIRS_PUBLIC_END -->"

admin_ui = """
<div id="roi-studio-eclairs-panel" style="margin:20px auto;max-width:960px;padding:18px;border:1px solid rgba(56,189,248,0.45);border-radius:14px;background:#0f172a;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(2,6,23,0.65);">
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:10px;">
    <div>
      <h3 style="margin:0;color:#38bdf8;font-size:18px;letter-spacing:0.4px;">⚡ STUDIO ÉCLAIRS ÉLECTRIQUES</h3>
      <div id="roi-lgt-live-status" style="font-size:12px;color:#94a3b8;margin-top:3px;">Statut : Prêt</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <button type="button" id="roi-lgt-toggle-enabled" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#0284c7;color:#fff;">Activer / Désactiver</button>
      <button type="button" id="roi-lgt-toggle-pause" style="padding:8px 12px;border-radius:8px;border:none;cursor:pointer;font-weight:600;background:#334155;color:#fff;">Pause / Reprendre</button>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:16px;">
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <label for="roi-lgt-speed" style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Vitesse des éclairs : <strong id="roi-lgt-speed-val">5</strong>/10</label>
      <input id="roi-lgt-speed" type="range" min="1" max="10" step="1" value="5" style="width:100%;" />
    </div>
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <label for="roi-lgt-intensity" style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Intensité lumineuse : <strong id="roi-lgt-intensity-val">80</strong>%</label>
      <input id="roi-lgt-intensity" type="range" min="10" max="100" step="5" value="80" style="width:100%;" />
    </div>
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <label for="roi-lgt-frequency" style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Fréquence d'apparition : <strong id="roi-lgt-frequency-val">4</strong>/10</label>
      <input id="roi-lgt-frequency" type="range" min="1" max="10" step="1" value="4" style="width:100%;" />
    </div>
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <label for="roi-lgt-duration" style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Durée de l'animation (0 = infini) : <strong id="roi-lgt-duration-val">0</strong>s</label>
      <input id="roi-lgt-duration" type="range" min="0" max="120" step="5" value="0" style="width:100%;" />
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-bottom:16px;">
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">Couleurs des éclairs</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <button type="button" class="roi-lgt-color-preset" data-color="#38bdf8" style="padding:5px 10px;border-radius:6px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;cursor:pointer;font-size:12px;">Bleu</button>
        <button type="button" class="roi-lgt-color-preset" data-color="#a855f7" style="padding:5px 10px;border-radius:6px;border:1px solid #a855f7;background:#3b0764;color:#f3e8ff;cursor:pointer;font-size:12px;">Violet</button>
        <button type="button" class="roi-lgt-color-preset" data-color="#ffffff" style="padding:5px 10px;border-radius:6px;border:1px solid #e2e8f0;background:#334155;color:#ffffff;cursor:pointer;font-size:12px;">Blanc</button>
        <button type="button" class="roi-lgt-color-preset" data-color="#22d3ee" style="padding:5px 10px;border-radius:6px;border:1px solid #22d3ee;background:#164e63;color:#cffafe;cursor:pointer;font-size:12px;">Cyan</button>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:#cbd5e1;">
        <span>Couleur personnalisée :</span>
        <input id="roi-lgt-color-custom" type="color" value="#38bdf8" style="width:44px;height:28px;border:none;background:transparent;cursor:pointer;" />
      </label>
    </div>
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">Zones de l'écran</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" class="roi-lgt-zone" value="top" checked /> Haut</label>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" class="roi-lgt-zone" value="bottom" checked /> Bas</label>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" class="roi-lgt-zone" value="left" checked /> Gauche</label>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" class="roi-lgt-zone" value="right" checked /> Droite</label>
      </div>
    </div>
    <div style="background:#1e293b;padding:12px;border-radius:10px;">
      <label for="roi-lgt-style" style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">Style & effet électrique</label>
      <select id="roi-lgt-style" style="width:100%;padding:8px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:13px;">
        <option value="jagged">Arcs brisés classiques</option>
        <option value="branching">Arborescence ramifiée</option>
        <option value="plasma">Plasma / Halo haute tension</option>
        <option value="pulse">Impulsions rapides</option>
      </select>
    </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.2);">
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <button type="button" id="roi-lgt-preview" style="padding:9px 14px;border-radius:8px;border:1px solid #38bdf8;background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:600;cursor:pointer;">👁 Prévisualiser</button>
      <button type="button" id="roi-lgt-save" style="padding:9px 16px;border-radius:8px;border:none;background:#16a34a;color:#ffffff;font-weight:700;cursor:pointer;">💾 Enregistrer & Publier</button>
    </div>
    <div id="roi-lgt-feedback" style="font-size:12px;color:#86efac;"></div>
  </div>
</div>
<script>
(function(){
  const KEY="ROI_SANOH_ECLAIRS_CONFIG_V1", CH="roi_sanoh_eclairs_channel";
  const DEF={enabled:true,paused:false,speed:5,color:"#38bdf8",intensity:80,frequency:4,zones:["top","bottom","left","right"],duration:0,style:"jagged",updatedAt:Date.now()};
  let draft=(()=>{try{const r=JSON.parse(localStorage.getItem(KEY)||"{}");return{...DEF,...r,zones:Array.isArray(r.zones)&&r.zones.length?r.zones:[...DEF.zones]};}catch(_){return{...DEF};}})();
  const g=id=>document.getElementById(id);
  const zones=Array.from(document.querySelectorAll(".roi-lgt-zone"));
  const presets=Array.from(document.querySelectorAll(".roi-lgt-color-preset"));
  function sync(){
    if(!g("roi-lgt-speed"))return;
    g("roi-lgt-speed").value=draft.speed; g("roi-lgt-speed-val").textContent=draft.speed;
    g("roi-lgt-intensity").value=draft.intensity; g("roi-lgt-intensity-val").textContent=draft.intensity;
    g("roi-lgt-frequency").value=draft.frequency; g("roi-lgt-frequency-val").textContent=draft.frequency;
    g("roi-lgt-duration").value=draft.duration; g("roi-lgt-duration-val").textContent=draft.duration;
    g("roi-lgt-color-custom").value=/^#[0-9a-fA-F]{6}$/.test(draft.color)?draft.color:"#38bdf8";
    g("roi-lgt-style").value=draft.style;
    zones.forEach(c=>c.checked=draft.zones.includes(c.value));
    g("roi-lgt-toggle-enabled").textContent=draft.enabled?"Activés (Désactiver)":"Désactivés (Activer)";
    g("roi-lgt-toggle-pause").textContent=draft.paused?"Reprendre":"Pause";
    g("roi-lgt-live-status").textContent="Statut : "+(draft.enabled?(draft.paused?"En pause":"Actif"):"Désactivé")+" | Style : "+draft.style;
  }
  function collect(){
    const z=zones.filter(c=>c.checked).map(c=>c.value);
    draft={...draft,speed:+g("roi-lgt-speed").value||5,intensity:+g("roi-lgt-intensity").value||80,frequency:+g("roi-lgt-frequency").value||4,duration:+g("roi-lgt-duration").value||0,color:g("roi-lgt-color-custom").value||"#38bdf8",style:g("roi-lgt-style").value||"jagged",zones:z.length?z:["top","bottom","left","right"]};
    sync(); return{...draft};
  }
  function pushEngine(cfg){if(window.RoiEclairsEngine&&window.RoiEclairsEngine.applyConfig)window.RoiEclairsEngine.applyConfig(cfg);}
  g("roi-lgt-toggle-enabled").onclick=()=>{draft.enabled=!draft.enabled;sync();pushEngine(draft);};
  g("roi-lgt-toggle-pause").onclick=()=>{draft.paused=!draft.paused;sync();pushEngine(draft);};
  ["roi-lgt-speed","roi-lgt-intensity","roi-lgt-frequency","roi-lgt-duration","roi-lgt-color-custom","roi-lgt-style"].forEach(id=>{
    const el=g(id); if(!el)return;
    el.addEventListener("input",()=>pushEngine(collect()));
    el.addEventListener("change",()=>pushEngine(collect()));
  });
  zones.forEach(c=>c.addEventListener("change",()=>pushEngine(collect())));
  presets.forEach(b=>b.onclick=()=>{g("roi-lgt-color-custom").value=b.getAttribute("data-color");pushEngine(collect());});
  g("roi-lgt-preview").onclick=()=>{pushEngine(collect());g("roi-lgt-feedback").textContent="Prévisualisation active.";};
  g("roi-lgt-save").onclick=()=>{
    const out={...collect(),updatedAt:Date.now()};
    try{localStorage.setItem(KEY,JSON.stringify(out));}catch(_){}
    try{if("BroadcastChannel"in window){const bc=new BroadcastChannel(CH);bc.postMessage({type:"ROI_ECLAIRS_UPDATE",config:out});bc.close();}}catch(_){}
    pushEngine(out); g("roi-lgt-feedback").textContent="Enregistré et appliqué au site public.";
  };
  sync();
})();
</script>
"""

pub_engine = """
<canvas id="roi-eclairs-canvas" aria-hidden="true" style="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990;display:none;"></canvas>
<script>
(function(){
  if(window.RoiEclairsEngine)return;
  const KEY="ROI_SANOH_ECLAIRS_CONFIG_V1", CH="roi_sanoh_eclairs_channel";
  const DEF={enabled:true,paused:false,speed:5,color:"#38bdf8",intensity:80,frequency:4,zones:["top","bottom","left","right"],duration:0,style:"jagged",updatedAt:0};
  function load(){try{const r=JSON.parse(localStorage.getItem(KEY)||"{}");return{...DEF,...r,zones:Array.isArray(r.zones)&&r.zones.length?r.zones:[...DEF.zones]};}catch(_){return{...DEF};}}
  const cv=document.getElementById("roi-eclairs-canvas"), ctx=cv?cv.getContext("2d"):null;
  let cfg=load(), bolts=[], acc=0, last=performance.now(), start=performance.now();
  function resize(){if(!cv)return;cv.width=innerWidth;cv.height=innerHeight;}
  function pt(z,w,h){
    if(z==="top")return{x:Math.random()*w,y:Math.random()*h*0.25};
    if(z==="bottom")return{x:Math.random()*w,y:h-Math.random()*h*0.25};
    if(z==="left")return{x:Math.random()*w*0.25,y:Math.random()*h};
    return{x:w-Math.random()*w*0.25,y:Math.random()*h};
  }
  function makeBolt(w,h){
    const zs=cfg.zones&&cfg.zones.length?cfg.zones:["top","bottom","left","right"];
    const a=pt(zs[Math.floor(Math.random()*zs.length)],w,h), b=pt(zs[Math.floor(Math.random()*zs.length)],w,h);
    const n=cfg.style==="pulse"?6:(cfg.style==="branching"?12:9), pts=[a], jit=cfg.style==="plasma"?42:28;
    for(let i=1;i<n;i++){const t=i/n;pts.push({x:a.x+(b.x-a.x)*t+(Math.random()-0.5)*jit*2,y:a.y+(b.y-a.y)*t+(Math.random()-0.5)*jit*2});}
    pts.push(b);
    const br=[];
    if(cfg.style==="branching"&&pts.length>3){
      const p0=pts[2+Math.floor(Math.random()*(pts.length-3))], sub=[p0];
      for(let k=1;k<=4;k++)sub.push({x:p0.x+(Math.random()-0.5)*90*(k/4),y:p0.y+(Math.random()-0.5)*90*(k/4)});
      br.push(sub);
    }
    return{pts,br,life:1,decay:1.4+(+cfg.speed||5)*0.35};
  }
  function strokeLine(pts,w,al,bl){
    if(!ctx||pts.length<2)return; ctx.save();
    ctx.globalAlpha=Math.max(0,Math.min(1,al)); ctx.strokeStyle=cfg.color||"#38bdf8";
    ctx.lineWidth=w; ctx.lineCap="round"; ctx.lineJoin="round";
    if(bl>0){ctx.shadowColor=cfg.color||"#38bdf8";ctx.shadowBlur=bl;}
    ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
    ctx.stroke(); ctx.restore();
  }
  function tick(now){
    const dt=Math.min(0.05,(now-last)/1000); last=now;
    const exp=(+cfg.duration||0)>0&&((now-start)/1000)>=(+cfg.duration||0);
    if(cv&&ctx){
      const show=Boolean(cfg.enabled)&&!exp;
      cv.style.display=show?"block":"none";
      if(show){
        ctx.clearRect(0,0,cv.width,cv.height);
        const ab=Math.max(0.08,Math.min(1,(+cfg.intensity||80)/100));
        const bl=cfg.style==="plasma"?26*ab:14*ab;
        if(!cfg.paused){
          acc+=dt*(0.6+(+cfg.frequency||4)*1.1);
          while(acc>=1){acc-=1;if(bolts.length<18)bolts.push(makeBolt(cv.width,cv.height));}
        }
        bolts=bolts.filter(bolt=>{
          if(!cfg.paused)bolt.life-=dt*bolt.decay;
          if(bolt.life>0){
            const a=bolt.life*ab;
            strokeLine(bolt.pts,cfg.style==="pulse"?3.2:2.2,a,bl);
            bolt.br.forEach(s=>strokeLine(s,1.3,a*0.75,bl*0.6));
            return true;
          }
          return false;
        });
      }
    }
    requestAnimationFrame(tick);
  }
  function apply(next){
    cfg={...DEF,...next,zones:Array.isArray(next.zones)&&next.zones.length?next.zones:[...DEF.zones]};
    start=performance.now(); bolts=[];
    if(cv)cv.style.display=cfg.enabled?"block":"none";
  }
  window.RoiEclairsEngine={applyConfig:apply,getConfig:()=>({...cfg})};
  addEventListener("storage",e=>{if(e.key===KEY)apply(load());});
  try{if("BroadcastChannel"in window){const bc=new BroadcastChannel(CH);bc.onmessage=e=>{if(e.data&&e.data.type==="ROI_ECLAIRS_UPDATE")apply(e.data.config);};}}catch(_){}
  addEventListener("resize",resize); resize(); requestAnimationFrame(tick);
})();
</script>
"""

def inject(path_str, s_tag, e_tag, block, admin_mode):
    p = Path(path_str)
    if not p.exists():
        print(f"SKIP {path_str}")
        return
    txt = p.read_text(encoding="utf-8")
    payload = f"{s_tag}\n{block.strip()}\n{e_tag}"
    if s_tag in txt and e_tag in txt:
        i, j = txt.index(s_tag), txt.index(e_tag) + len(e_tag)
        p.write_text(txt[:i] + payload + txt[j:], encoding="utf-8")
        print(f"UPDATED {path_str}")
        return
    if admin_mode:
        anchor = '<div class="status-note" id="bg-status-msg"></div>\n      </div>'
        if anchor in txt:
            pos = txt.index(anchor) + len(anchor)
            p.write_text(txt[:pos] + "\n" + payload + txt[pos:], encoding="utf-8")
            print(f"INSERTED {path_str}")
            return
    idx = txt.rfind("</body>")
    if idx != -1:
        p.write_text(txt[:idx] + payload + "\n" + txt[idx:], encoding="utf-8")
        print(f"INSERTED_BODY {path_str}")
    else:
        p.write_text(txt + "\n" + payload, encoding="utf-8")
        print(f"APPENDED {path_str}")

inject("admin.html", ADMIN_START, ADMIN_END, admin_ui + "\n" + pub_engine, True)
inject("index.html", PUB_START, PUB_END, pub_engine, False)
