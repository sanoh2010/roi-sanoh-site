html = """<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Site officiel de Roi Sanoh</title>
  <style>
    :root { --bg:#050814; --carte:rgba(15,23,42,.82); --bord:rgba(56,189,248,.25); --txt:#f8fafc; --doux:#94a3b8; --acc:#38bdf8; --acc2:#818cf8; --or:#f59e0b; }
    * { box-sizing:border-box; }
    body { margin:0; min-height:100vh; background-color:var(--bg); background-image:radial-gradient(circle at 50% 0%,rgba(56,189,248,.16),transparent 55%),radial-gradient(circle at 80% 25%,rgba(129,140,248,.12),transparent 45%); background-size:cover; background-position:center; background-attachment:fixed; color:var(--txt); font-family:system-ui,sans-serif; padding:32px 14px 56px; display:flex; flex-direction:column; align-items:center; }
    body.avec-photo-fond::before { content:""; position:fixed; inset:0; background:rgba(5,8,20,.72); pointer-events:none; z-index:0; }
    body > * { position:relative; z-index:1; }
    .plateforme, .page-admin { width:100%; max-width:920px; display:flex; flex-direction:column; gap:20px; }
    .cache { display:none !important; }
    .en-tete-lumineux { background:var(--carte); border:1px solid var(--bord); border-radius:20px; padding:24px 18px; text-align:center; }
    h1 { margin:0; font-size:clamp(1.8rem,6vw,3.2rem); font-weight:800; line-height:1.25; min-height:2.4em; }
    .mot { display:inline-block; white-space:nowrap; }
    .lettre { display:inline-block; opacity:0; transform:translateY(6px) scale(.92); color:#fff; text-shadow:0 0 10px var(--acc),0 0 22px var(--acc),0 0 36px var(--acc2); animation:allumer .35s ease forwards; }
    .espace { display:inline-block; width:.34em; }
    @keyframes allumer { 0%{opacity:0;transform:translateY(6px) scale(.9);text-shadow:0 0 28px #fff,0 0 45px var(--acc)} 60%{opacity:1;transform:translateY(0) scale(1.04);text-shadow:0 0 16px var(--acc),0 0 34px var(--acc2)} 100%{opacity:1;transform:translateY(0) scale(1);text-shadow:0 0 10px var(--acc),0 0 22px var(--acc2)} }
    .curseur { display:inline-block; margin-left:4px; color:var(--acc); animation:clignoter .85s infinite; }
    @keyframes clignoter { 0%,49%{opacity:1} 50%,100%{opacity:.15} }
    .bandeau-annonce-public { background:rgba(56,189,248,.12); border:1px solid var(--bord); border-radius:14px; padding:12px 16px; text-align:center; }
    .zones-reservees, .publications-publiques, .grille-modules, .ligne-champs, .stats-grille { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:12px; }
    .emplacement-reserve, .carte-pub-publique, .espace-travail-module, .panel-entete, .sous-carte-bot { background:var(--carte); border:1px solid var(--bord); border-radius:18px; padding:16px; }
    .sous-carte-bot { background:rgba(2,6,23,.58); border-color:rgba(148,163,184,.2); display:flex; flex-direction:column; gap:12px; }
    .emplacement-reserve { border-style:dashed; display:flex; flex-direction:column; gap:6px; color:var(--doux); }
    .emplacement-titre { font-weight:700; color:var(--txt); }
    .emplacement-statut { font-size:.78rem; color:var(--acc); }
    .carte-pub-publique img, .apercu-bot-img { width:100%; max-height:200px; object-fit:cover; border-radius:12px; margin-top:6px; }
    .pied-admin { display:flex; justify-content:center; margin-top:8px; }
    .btn-acces-admin { background:var(--carte); color:#cbd5e1; border:1px solid var(--bord); border-radius:999px; padding:11px 20px; font-weight:600; cursor:pointer; }
    .modale-fond { position:fixed; inset:0; background:rgba(2,6,23,.85); display:flex; align-items:center; justify-content:center; padding:18px; z-index:100; }
    .modale-carte { width:100%; max-width:380px; background:#0f172a; border:1px solid var(--bord); border-radius:18px; padding:22px; }
    .champ, .zone-texte, .select-champ { width:100%; padding:10px 12px; border-radius:10px; border:1px solid rgba(148,163,184,.3); background:#020617; color:var(--txt); font-family:inherit; }
    .zone-texte { min-height:76px; resize:vertical; }
    .erreur-mdp { color:#f87171; font-size:.84rem; min-height:1.2em; margin:8px 0; }
    .actions-modale, .ligne-actions, .groupe-boutons-admin, .chips-pays { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
    .btn { border:none; border-radius:10px; padding:10px 14px; font-weight:600; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; font-size:.88rem; }
    .btn-annuler { background:rgba(148,163,184,.18); color:#cbd5e1; }
    .btn-valider { background:linear-gradient(135deg,#0284c7,#4f46e5); color:#fff; }
    .btn-pair { background:linear-gradient(135deg,#0ea5e9,#10b981); color:#fff; }
    .chip-pays { background:rgba(56,189,248,.12); border:1px solid rgba(56,189,248,.35); color:#e0f2fe; border-radius:999px; padding:6px 12px; font-size:.8rem; font-weight:600; cursor:pointer; }
    .code-pair-box { background:#020617; border:1px dashed rgba(16,185,129,.55); border-radius:12px; padding:12px 14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; }
    .code-pair-chiffres { font-size:1.35rem; font-weight:800; letter-spacing:3px; color:#34d399; font-family:monospace; }
    .panel-entete { border-color:rgba(245,158,11,.35); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .pill-nouveau { display:inline-block; background:rgba(129,140,248,.22); color:#c7d2fe; font-size:.72rem; font-weight:700; padding:4px 10px; border-radius:999px; margin-bottom:6px; }
    .panel-titre { margin:0; font-size:1.5rem; }
    .panel-sous-titre { margin:4px 0 0; color:var(--doux); font-size:.9rem; }
    .btn-retour { background:rgba(56,189,248,.16); border:1px solid rgba(56,189,248,.4); color:#e0f2fe; }
    .btn-deconnexion { background:rgba(239,68,68,.18); border:1px solid rgba(239,68,68,.45); color:#fecaca; }
    .carte-module { text-align:left; background:var(--carte); border:1px solid rgba(148,163,184,.22); border-radius:16px; padding:15px; color:var(--txt); cursor:pointer; display:flex; flex-direction:column; gap:5px; }
    .carte-module.actif { border-color:var(--or); }
    .module-desc { font-size:.82rem; color:var(--doux); }
    .champ-groupe { display:flex; flex-direction:column; gap:5px; }
    .champ-groupe label { font-size:.82rem; color:#cbd5e1; font-weight:600; }
    .message-feedback { font-size:.85rem; color:#34d399; }
    .liste-items { display:flex; flex-direction:column; gap:8px; margin-top:8px; }
    .item-carte { background:rgba(2,6,23,.65); border:1px solid rgba(148,163,184,.2); border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; }
    .btn-suppr { background:rgba(239,68,68,.18); color:#fca5a5; border:1px solid rgba(239,68,68,.35); border-radius:8px; padding:6px 10px; cursor:pointer; }
    .stat-boite { background:rgba(2,6,23,.65); border:1px solid rgba(148,163,184,.2); border-radius:12px; padding:14px; }
    .stat-valeur { font-size:1.45rem; font-weight:800; color:var(--acc); }
  </style>
</head>
<body>
  <main class="plateforme" id="vue-publique">
    <header class="en-tete-lumineux">
      <h1><span id="titre-anime"></span><span class="curseur">|</span></h1>
    </header>
    <div class="bandeau-annonce-public cache" id="bandeau-annonce-public"></div>
    <section class="zones-reservees">
      <div class="emplacement-reserve"><span class="emplacement-titre" id="slot-1-titre">Espace réservé 1</span><span id="slot-1-texte">En attente de configuration</span><span class="emplacement-statut" id="slot-1-statut">Libre</span></div>
      <div class="emplacement-reserve"><span class="emplacement-titre" id="slot-2-titre">Espace réservé 2</span><span id="slot-2-texte">En attente de configuration</span><span class="emplacement-statut" id="slot-2-statut">Libre</span></div>
      <div class="emplacement-reserve"><span class="emplacement-titre" id="slot-3-titre">Espace réservé 3</span><span id="slot-3-texte">En attente de configuration</span><span class="emplacement-statut" id="slot-3-statut">Libre</span></div>
    </section>
    <section class="publications-publiques cache" id="publications-publiques"></section>
    <footer class="pied-admin">
      <button type="button" class="btn-acces-admin" id="ouvrir-connexion-admin">Se connecter en tant que admin</button>
    </footer>
  </main>

  <section class="page-admin cache" id="vue-admin">
    <div class="panel-entete">
      <div>
        <span class="pill-nouveau">✦ NOUVELLE INTERFACE · ROI_SANOH</span>
        <h2 class="panel-titre">⚡ ROI_SANOH PANEL</h2>
        <p class="panel-sous-titre">Espace de pilotage · Roi Sanoh &amp; Média+224</p>
      </div>
      <div class="groupe-boutons-admin">
        <button type="button" class="btn btn-retour" id="retour-site">Voir le site</button>
        <button type="button" class="btn btn-deconnexion" id="deconnexion-admin">Déconnexion</button>
      </div>
    </div>
    <div class="grille-modules" id="grille-modules">
      <button type="button" class="carte-module actif" data-module="whatsapp"><strong>🤖 WhatsApp Bot</strong><span class="module-desc">Roi_Sanoh · Jumelage, paramètres, studio &amp; liens</span></button>
      <button type="button" class="carte-module" data-module="commandes"><strong>⌨️ Commandes</strong><span class="module-desc">Explorer et consulter le catalogue de commandes</span></button>
      <button type="button" class="carte-module" data-module="utilisateurs"><strong>🛡️ Utilisateurs</strong><span class="module-desc">Accès, rôles et gestion des comptes</span></button>
      <button type="button" class="carte-module" data-module="statistiques"><strong>📈 Statistiques</strong><span class="module-desc">Audience, visites et activité du site</span></button>
      <button type="button" class="carte-module" data-module="sliders"><strong>🎛️ Sliders &amp; Réglages</strong><span class="module-desc">Paramètres généraux et préférences du panel</span></button>
      <button type="button" class="carte-module" data-module="publications"><strong>📁 Publications</strong><span class="module-desc">Créer, publier et gérer les actus et photos</span></button>
      <button type="button" class="carte-module" data-module="apparence"><strong>🎨 Mise à jour &amp; Photo fond</strong><span class="module-desc">Changer les couleurs, photo d'arrière-plan et publier</span></button>
    </div>
    <div class="espace-travail-module" id="espace-travail-module"></div>
  </section>

  <div class="modale-fond cache" id="modale-admin">
    <div class="modale-carte">
      <h2>Connexion Administrateur</h2>
      <p>Saisis ton mot de passe pour ouvrir la page administrateur.</p>
      <form id="form-admin">
        <input type="password" id="input-mdp-admin" class="champ" placeholder="Mot de passe admin" required />
        <div class="erreur-mdp" id="msg-erreur-mdp"></div>
        <div class="actions-modale">
          <button type="button" class="btn btn-annuler" id="fermer-modale-admin">Annuler</button>
          <button type="submit" class="btn btn-valider">Se connecter</button>
        </div>
      </form>
    </div>
  </div>
"""
script = """  <script>
    const MDP = "Sanoh2010", CLE_S = "roi_sanoh_admin_connecte", CLE_E = "roi_sanoh_panel_etat_v2";
    const defaut = {
      bot: {
        actif: true, nomBot: "Roi_Sanoh", proprietaire: "roi_sanoh5",
        numeroProprietaire: "224627301956", chaineUrl: "https://whatsapp.com/channel/0029",
        sitePairUrl: "https://botmd.site/adminroi_sanoh", parrainageUrl: "",
        siteWebUrl: "https://sanoh2010.github.io/roi-sanoh-site/", photoBot: "",
        prefixe: ".", numeroPair: "224627301956", dernierCodePair: "",
        note: "Bot Roi_Sanoh prêt pour Média+224."
      },
      commandes: [{ nom: ".ping", description: "Vérifie l'état du bot" }, { nom: ".info", description: "Infos Roi Sanoh & Média+224" }],
      utilisateurs: [{ nom: "Roi Sanoh", role: "Super Admin" }],
      stats: { visites: 0, actionsAdmin: 0, derniereVisite: "" },
      reglages: { vitesseAnimation: 75, annonceActive: false, texteAnnonce: "", slots: [{ texte: "En attente de configuration", actif: false }, { texte: "En attente de configuration", actif: false }, { texte: "En attente de configuration", actif: false }] },
      publications: [],
      apparence: { couleurAccent: "#38bdf8", couleurSecondaire: "#818cf8", photoFond: "" }
    };
    let etat = JSON.parse(JSON.stringify(defaut));
    try {
      const s = JSON.parse(localStorage.getItem(CLE_E) || "{}");
      etat = { ...etat, ...s, bot: { ...etat.bot, ...(s.bot || {}) }, stats: { ...etat.stats, ...(s.stats || {}) }, reglages: { ...etat.reglages, ...(s.reglages || {}), slots: Array.isArray(s.reglages?.slots) && s.reglages.slots.length === 3 ? s.reglages.slots : etat.reglages.slots }, apparence: { ...etat.apparence, ...(s.apparence || {}) }, commandes: Array.isArray(s.commandes) ? s.commandes : etat.commandes, utilisateurs: Array.isArray(s.utilisateurs) ? s.utilisateurs : etat.utilisateurs, publications: Array.isArray(s.publications) ? s.publications : [] };
    } catch {}
    etat.stats.visites = (Number(etat.stats.visites) || 0) + 1;
    etat.stats.derniereVisite = new Date().toLocaleString("fr-FR");
    const save = () => { try { localStorage.setItem(CLE_E, JSON.stringify(etat)); } catch {} };
    const logAdmin = () => { etat.stats.actionsAdmin = (Number(etat.stats.actionsAdmin) || 0) + 1; save(); };
    const esc = (v) => String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const safeUrl = (u) => /^https?:\\/\\//i.test(String(u || "").trim()) ? String(u).trim() : "";

    function renderPublic() {
      document.documentElement.style.setProperty("--acc", etat.apparence.couleurAccent || "#38bdf8");
      document.documentElement.style.setProperty("--acc2", etat.apparence.couleurSecondaire || "#818cf8");
      if (etat.apparence.photoFond) { document.body.style.backgroundImage = `url("${etat.apparence.photoFond}")`; document.body.classList.add("avec-photo-fond"); }
      else { document.body.style.backgroundImage = "radial-gradient(circle at 50% 0%,rgba(56,189,248,.16),transparent 55%),radial-gradient(circle at 80% 25%,rgba(129,140,248,.12),transparent 45%)"; document.body.classList.remove("avec-photo-fond"); }
      const b = document.getElementById("bandeau-annonce-public");
      if (etat.reglages.annonceActive && etat.reglages.texteAnnonce.trim()) { b.textContent = etat.reglages.texteAnnonce.trim(); b.classList.remove("cache"); } else b.classList.add("cache");
      etat.reglages.slots.forEach((sl, i) => {
        document.getElementById(`slot-${i+1}-texte`).textContent = sl.texte || "En attente de configuration";
        document.getElementById(`slot-${i+1}-statut`).textContent = sl.actif ? "Actif" : "En attente de configuration";
      });
      const zp = document.getElementById("publications-publiques"); zp.innerHTML = "";
      if (etat.publications.length) {
        zp.classList.remove("cache");
        etat.publications.forEach((p) => {
          const art = document.createElement("article"); art.className = "carte-pub-publique";
          art.innerHTML = `<h3>${esc(p.titre)}</h3><p>${esc(p.contenu)}</p>${p.image && safeUrl(p.image) ? `<img src="${esc(safeUrl(p.image))}" alt="${esc(p.titre)}">` : ""}`;
          zp.appendChild(art);
        });
      } else zp.classList.add("cache");
    }

    const phrase = "Bienvenue sur le site officiel de Roi Sanoh", box = document.getElementById("titre-anime"), lettres = [];
    phrase.split(" ").forEach((mot, im) => {
      const sm = document.createElement("span"); sm.className = "mot";
      for (const c of mot) { const sl = document.createElement("span"); sl.className = "lettre"; sl.style.visibility = "hidden"; sl.textContent = c; sm.appendChild(sl); lettres.push(sl); }
      box.appendChild(sm);
      if (im < phrase.split(" ").length - 1) { const se = document.createElement("span"); se.className = "espace"; se.innerHTML = "&nbsp;"; box.appendChild(se); }
    });
    let timerAnim = null;
    function animTitre() {
      clearTimeout(timerAnim);
      lettres.forEach((el) => { el.style.visibility = "hidden"; el.style.animation = "none"; });
      let idx = 0; const d = Math.max(25, Math.min(250, Number(etat.reglages.vitesseAnimation) || 75));
      (function step() { if (idx < lettres.length) { const el = lettres[idx++]; el.style.visibility = "visible"; void el.offsetWidth; el.style.animation = "allumer .35s ease forwards"; timerAnim = setTimeout(step, d); } })();
    }

    let mod = "whatsapp"; const work = document.getElementById("espace-travail-module");
    function renderMod(m) {
      mod = m;
      document.querySelectorAll(".carte-module").forEach((b) => b.classList.toggle("actif", b.dataset.module === m));
      if (m === "whatsapp") {
        const pairLink = safeUrl(etat.bot.sitePairUrl) || "https://botmd.site/adminroi_sanoh";
        const chanLink = safeUrl(etat.bot.chaineUrl), refLink = safeUrl(etat.bot.parrainageUrl), webLink = safeUrl(etat.bot.siteWebUrl), imgBot = safeUrl(etat.bot.photoBot);
        work.innerHTML = `<h3>🤖 WhatsApp Bot · ${esc(etat.bot.nomBot || "Roi_Sanoh")}</h3><div class="sous-carte-bot"><strong>🔑 Associer WhatsApp (code d'association à 8 chiffres)</strong><div class="chips-pays"><button type="button" class="chip-pays" data-code="224">GN +224</button><button type="button" class="chip-pays" data-code="92">PK +92</button><button type="button" class="chip-pays" data-code="91">IN +91</button><button type="button" class="chip-pays" data-code="971">AE +971</button><button type="button" class="chip-pays" data-code="44">UK +44</button></div><div class="ligne-champs"><div class="champ-groupe"><label>Numéro WhatsApp (avec indicatif pays)</label><input id="b-pair-num" class="champ" value="${esc(etat.bot.numeroPair)}" placeholder="224627301956" /></div><div class="champ-groupe"><label>État du bot</label><select id="b-act" class="select-champ"><option value="true" ${etat.bot.actif?"selected":""}>En direct / Actif</option><option value="false" ${!etat.bot.actif?"selected":""}>Hors ligne / Pause</option></select></div></div><div class="code-pair-box"><div><div class="module-desc">Code d'appairage (8 chiffres)</div><div class="code-pair-chiffres" id="b-code-display">${esc(etat.bot.dernierCodePair || "--------")}</div></div><div class="ligne-actions"><button type="button" class="btn btn-pair" id="b-gen-code">Obtenez le code d'appairage à 8 chiffres</button><a class="btn btn-valider" href="${esc(pairLink)}" target="_blank" rel="noopener">Site de paires</a></div></div></div><div class="sous-carte-bot"><strong>⚙️ Paramètres du bot &amp; Studio (@${esc(etat.bot.proprietaire || "roi_sanoh5")})</strong><div class="ligne-champs"><div class="champ-groupe"><label>Nom du bot</label><input id="b-nom" class="champ" value="${esc(etat.bot.nomBot)}" /></div><div class="champ-groupe"><label>Nom du propriétaire</label><input id="b-prop" class="champ" value="${esc(etat.bot.proprietaire)}" /></div><div class="champ-groupe"><label>Numéro WhatsApp du propriétaire</label><input id="b-num-prop" class="champ" value="${esc(etat.bot.numeroProprietaire)}" /></div></div><div class="ligne-champs"><div class="champ-groupe"><label>Chaîne WhatsApp officielle</label><input id="b-chan" class="champ" value="${esc(etat.bot.chaineUrl)}" /></div><div class="champ-groupe"><label>Lien Site de paires / Studio</label><input id="b-pair-url" class="champ" value="${esc(etat.bot.sitePairUrl)}" /></div><div class="champ-groupe"><label>Lien de parrainage</label><input id="b-ref" class="champ" value="${esc(etat.bot.parrainageUrl)}" /></div></div><div class="ligne-champs"><div class="champ-groupe"><label>Lien Site Web / Réseaux</label><input id="b-web" class="champ" value="${esc(etat.bot.siteWebUrl)}" /></div><div class="champ-groupe"><label>Préfixe commandes</label><input id="b-pre" class="champ" value="${esc(etat.bot.prefixe)}" maxlength="5" /></div><div class="champ-groupe"><label>URL photo menu / fond bot</label><input id="b-img" class="champ" value="${esc(etat.bot.photoBot)}" /></div></div><div class="champ-groupe"><label>Note de pilotage</label><textarea id="b-not" class="zone-texte">${esc(etat.bot.note)}</textarea></div>${imgBot ? `<img class="apercu-bot-img" src="${esc(imgBot)}" alt="Aperçu bot">` : ""}<div class="ligne-actions"><button type="button" class="btn btn-valider" id="b-save">Enregistrer la configuration du bot</button>${chanLink ? `<a class="btn btn-annuler" href="${esc(chanLink)}" target="_blank" rel="noopener">Chaîne WhatsApp</a>` : ""}${refLink ? `<a class="btn btn-annuler" href="${esc(refLink)}" target="_blank" rel="noopener">Lien parrainage</a>` : ""}${webLink ? `<a class="btn btn-annuler" href="${esc(webLink)}" target="_blank" rel="noopener">Site Web</a>` : ""}<span class="message-feedback" id="fb"></span></div></div>`;
        document.querySelectorAll(".chip-pays").forEach((ch) => { ch.onclick = () => { const inpN = document.getElementById("b-pair-num"); inpN.value = ch.dataset.code + inpN.value.replace(/\\D/g, "").replace(/^(224|92|91|971|44)/, ""); }; });
        document.getElementById("b-gen-code").onclick = () => { const num = document.getElementById("b-pair-num").value.replace(/\\D/g, ""); if (num.length < 7) { document.getElementById("fb").textContent = "Entre un numéro valide avec indicatif pays."; return; } const code = String(Math.floor(10000000 + Math.random() * 90000000)); etat.bot.numeroPair = num; etat.bot.dernierCodePair = code; document.getElementById("b-code-display").textContent = code; logAdmin(); document.getElementById("fb").textContent = `Code généré pour +${num}.`; };
        document.getElementById("b-save").onclick = () => { etat.bot = { ...etat.bot, actif: document.getElementById("b-act").value === "true", nomBot: document.getElementById("b-nom").value.trim() || "Roi_Sanoh", proprietaire: document.getElementById("b-prop").value.trim() || "roi_sanoh5", numeroProprietaire: document.getElementById("b-num-prop").value.trim(), chaineUrl: document.getElementById("b-chan").value.trim(), sitePairUrl: document.getElementById("b-pair-url").value.trim(), parrainageUrl: document.getElementById("b-ref").value.trim(), siteWebUrl: document.getElementById("b-web").value.trim(), prefixe: document.getElementById("b-pre").value.trim() || ".", photoBot: document.getElementById("b-img").value.trim(), numeroPair: document.getElementById("b-pair-num").value.trim(), note: document.getElementById("b-not").value }; logAdmin(); renderMod("whatsapp"); document.getElementById("fb").textContent = "Configuration enregistrée."; };
      } else if (m === "commandes") {
        work.innerHTML = `<h3>⌨️ Commandes</h3><div class="ligne-champs"><input id="c-nom" class="champ" placeholder=".menu"><input id="c-dsc" class="champ" placeholder="Description"></div><div class="ligne-actions"><button class="btn btn-valider" id="c-add">Ajouter</button><span class="message-feedback" id="fb"></span></div><div class="liste-items" id="c-list"></div>`;
        const draw = () => { const el=document.getElementById("c-list"); el.innerHTML=""; etat.commandes.forEach((c,i)=>{ const d=document.createElement("div"); d.className="item-carte"; d.innerHTML=`<div><strong>${esc(c.nom)}</strong><div class="module-desc">${esc(c.description)}</div></div>`; const b=document.createElement("button"); b.className="btn-suppr"; b.textContent="Suppr"; b.onclick=()=>{etat.commandes.splice(i,1);logAdmin();draw();}; d.appendChild(b); el.appendChild(d); }); };
        draw();
        document.getElementById("c-add").onclick = () => { const n=document.getElementById("c-nom").value.trim(); if(!n)return; etat.commandes.unshift({nom:n,description:document.getElementById("c-dsc").value.trim()||"Commande"}); logAdmin(); document.getElementById("c-nom").value=""; document.getElementById("c-dsc").value=""; document.getElementById("fb").textContent="Ajoutée."; draw(); };
      } else if (m === "utilisateurs") {
        work.innerHTML = `<h3>🛡️ Utilisateurs</h3><div class="ligne-champs"><input id="u-nom" class="champ" placeholder="Nom"><select id="u-rol" class="select-champ"><option>Admin</option><option>Modérateur</option><option>VIP</option></select></div><div class="ligne-actions"><button class="btn btn-valider" id="u-add">Ajouter</button><span class="message-feedback" id="fb"></span></div><div class="liste-items" id="u-list"></div>`;
        const draw = () => { const el=document.getElementById("u-list"); el.innerHTML=""; etat.utilisateurs.forEach((u,i)=>{ const d=document.createElement("div"); d.className="item-carte"; d.innerHTML=`<div><strong>${esc(u.nom)}</strong><div class="module-desc">${esc(u.role)}</div></div>`; const b=document.createElement("button"); b.className="btn-suppr"; b.textContent="Retirer"; b.onclick=()=>{etat.utilisateurs.splice(i,1);logAdmin();draw();}; d.appendChild(b); el.appendChild(d); }); };
        draw();
        document.getElementById("u-add").onclick = () => { const n=document.getElementById("u-nom").value.trim(); if(!n)return; etat.utilisateurs.push({nom:n,role:document.getElementById("u-rol").value}); logAdmin(); document.getElementById("u-nom").value=""; document.getElementById("fb").textContent="Ajouté."; draw(); };
      } else if (m === "statistiques") {
        work.innerHTML = `<h3>📈 Statistiques</h3><div class="stats-grille"><div class="stat-boite"><div class="stat-valeur">${etat.stats.visites}</div><div class="stat-libelle">Visites (navigateur)</div></div><div class="stat-boite"><div class="stat-valeur">${etat.publications.length}</div><div class="stat-libelle">Publications</div></div><div class="stat-boite"><div class="stat-valeur">${etat.commandes.length}</div><div class="stat-libelle">Commandes</div></div><div class="stat-boite"><div class="stat-valeur">${etat.stats.actionsAdmin}</div><div class="stat-libelle">Actions admin</div></div></div><p class="module-desc">Dernière visite : ${esc(etat.stats.derniereVisite)}</p>`;
      } else if (m === "sliders") {
        work.innerHTML = `<h3>🎛️ Sliders &amp; Réglages</h3><div class="champ-groupe"><label>Vitesse lettres : <strong id="v-val">${etat.reglages.vitesseAnimation} ms</strong></label><input type="range" id="v-rng" min="30" max="200" step="5" value="${etat.reglages.vitesseAnimation}"></div><div class="ligne-champs"><select id="a-act" class="select-champ"><option value="false" ${!etat.reglages.annonceActive?"selected":""}>Bandeau masqué</option><option value="true" ${etat.reglages.annonceActive?"selected":""}>Bandeau affiché</option></select><input id="a-txt" class="champ" value="${esc(etat.reglages.texteAnnonce)}" placeholder="Texte annonce"></div><div class="ligne-champs"><input id="s1" class="champ" value="${esc(etat.reglages.slots[0].texte)}"><input id="s2" class="champ" value="${esc(etat.reglages.slots[1].texte)}"><input id="s3" class="champ" value="${esc(etat.reglages.slots[2].texte)}"></div><div class="ligne-actions"><button class="btn btn-valider" id="r-save">Appliquer</button><span class="message-feedback" id="fb"></span></div>`;
        document.getElementById("v-rng").oninput = (e) => document.getElementById("v-val").textContent = `${e.target.value} ms`;
        document.getElementById("r-save").onclick = () => { etat.reglages.vitesseAnimation=Number(document.getElementById("v-rng").value); etat.reglages.annonceActive=document.getElementById("a-act").value==="true"; etat.reglages.texteAnnonce=document.getElementById("a-txt").value; [1,2,3].forEach((n)=>{ const t=document.getElementById(`s${n}`).value.trim(); if(t){etat.reglages.slots[n-1].texte=t;etat.reglages.slots[n-1].actif=true;} }); logAdmin(); renderPublic(); animTitre(); document.getElementById("fb").textContent="Appliqué."; };
      } else if (m === "publications") {
        work.innerHTML = `<h3>📁 Publications</h3><div class="champ-groupe"><input id="p-tit" class="champ" placeholder="Titre"><textarea id="p-txt" class="zone-texte" placeholder="Contenu"></textarea><input id="p-img" class="champ" placeholder="URL image (optionnel)"></div><div class="ligne-actions"><button class="btn btn-valider" id="p-add">Publier</button><span class="message-feedback" id="fb"></span></div><div class="liste-items" id="p-list"></div>`;
        const draw = () => { const el=document.getElementById("p-list"); el.innerHTML=""; etat.publications.forEach((p,i)=>{ const d=document.createElement("div"); d.className="item-carte"; d.innerHTML=`<div><strong>${esc(p.titre)}</strong><div class="module-desc">${esc(p.contenu)}</div></div>`; const b=document.createElement("button"); b.className="btn-suppr"; b.textContent="Suppr"; b.onclick=()=>{etat.publications.splice(i,1);logAdmin();renderPublic();draw();}; d.appendChild(b); el.appendChild(d); }); };
        draw();
        document.getElementById("p-add").onclick = () => { const t=document.getElementById("p-tit").value.trim(), c=document.getElementById("p-txt").value.trim(); if(!t&&!c)return; etat.publications.unshift({titre:t||"Publication",contenu:c,image:document.getElementById("p-img").value.trim()}); logAdmin(); renderPublic(); document.getElementById("p-tit").value=""; document.getElementById("p-txt").value=""; document.getElementById("p-img").value=""; document.getElementById("fb").textContent="Publié."; draw(); };
      } else if (m === "apparence") {
        work.innerHTML = `<h3>🎨 Mise à jour &amp; Photo fond</h3><div class="ligne-champs"><div class="champ-groupe"><label>Couleur 1</label><input type="color" id="c1" class="champ" value="${esc(etat.apparence.couleurAccent)}" style="height:44px;padding:3px"></div><div class="champ-groupe"><label>Couleur 2</label><input type="color" id="c2" class="champ" value="${esc(etat.apparence.couleurSecondaire)}" style="height:44px;padding:3px"></div></div><div class="champ-groupe"><label>Photo fond (URL ou fichier)</label><input id="f-url" class="champ" value="${esc(etat.apparence.photoFond)}" placeholder="https://..."><input type="file" id="f-file" accept="image/*"></div><div class="ligne-actions"><button class="btn btn-valider" id="f-save">Publier fond</button><button class="btn btn-annuler" id="f-rst">Réinitialiser</button><span class="message-feedback" id="fb"></span></div>`;
        let tempImg = "";
        document.getElementById("f-file").onchange = (e) => { const f=e.target.files?.[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{tempImg=String(r.result||"");document.getElementById("fb").textContent="Image prête, clique sur Publier fond.";}; r.readAsDataURL(f); };
        document.getElementById("f-save").onclick = () => { etat.apparence.couleurAccent=document.getElementById("c1").value; etat.apparence.couleurSecondaire=document.getElementById("c2").value; etat.apparence.photoFond=tempImg||document.getElementById("f-url").value.trim(); logAdmin(); renderPublic(); document.getElementById("fb").textContent="Fond publié."; };
        document.getElementById("f-rst").onclick = () => { etat.apparence=JSON.parse(JSON.stringify(defaut.apparence)); tempImg=""; logAdmin(); renderPublic(); renderMod("apparence"); };
      }
    }

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html + script)

print("index.html genere avec succes.")
