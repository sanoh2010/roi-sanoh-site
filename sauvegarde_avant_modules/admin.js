const { page, echapperHTML } = require('../config/theme');
const store = require('../data/store');

function navHTML(active) {
  const items = [
    ['/admin', 'Tableau de bord', 'admin'],
    ['/customize', 'Design & Site', 'customize'],
    ['/publications', 'Publications', 'publications'],
    ['/preview', 'Prévisualiser', 'preview'],
    ['/statistiques', 'Statistiques', 'stats'],
    ['/commands', 'Commandes', 'commands'],
    ['/bot', 'Bot WhatsApp', 'bot'],
    ['/users', 'Utilisateurs', 'users'],
    ['/mise-a-jour', 'Mise à jour & Fond', 'update']
  ];
  return '<nav class="nav-bar">' + items.map(function(row) {
    const cls = active === row[2] ? 'nav-link active' : 'nav-link';
    return '<a class="' + cls + '" href="' + row[0] + '">' + echapperHTML(row[1]) + '</a>';
  }).join('') + '</nav>';
}

function registerAdminRoutes(app, proteger) {
  app.get('/admin', function(req, res) {
    if (!proteger(req, res)) return;
    const draft = store.getDraft();
    const stats = store.getStats();
    const pending = store.hasUnpublishedChanges();
    const pubsCount = (store.getPublished().publications || []).length;
    const draftPubsCount = (draft.publications || []).length;
    const msg = req.query.msg ? '<div class="alert">' + echapperHTML(req.query.msg) + '</div>' : '';

    const html =
      navHTML('admin') +
      '<span class="top-badge">CENTRE DE CONTROLE • ' + echapperHTML(draft.brand.name) + '</span>' +
      '<h1>ROI_SANOH PANEL</h1>' +
      '<p>Pilotage complet du site public, du design, des sections et des publications • <strong>' + echapperHTML(draft.brand.creator) + '</strong></p>' +
      msg +
      '<div class="alert ' + (pending ? 'alert-warn' : '') + '" style="margin-top:14px">' +
      (pending ? 'Modifications en brouillon en attente de publication.' : 'Site public synchronisé.') +
      '</div>' +
      '<div class="actions-row">' +
      '<a class="btn btn-secondary" href="/preview">Prévisualiser</a>' +
      '<form method="POST" action="/publish" style="margin:0"><input type="hidden" name="redirectTo" value="/admin"><button class="btn-success" type="submit">Publier sur le site</button></form>' +
      '<a class="btn" href="/customize">Modifier le site</a>' +
      '</div>' +
      "<div id=\"roi-21-systems-ui\" class=\"box\" style=\"margin-top:16px;padding:14px;border-radius:12px;border:1px solid rgba(148,163,184,0.28)\">" +
      "<div style=\"display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px\">" +
      "<strong style=\"font-size:1.05rem\">Contrôle centralisé — 21 Systèmes, Annonces &amp; Textes</strong>" +
      "<button type=\"button\" class=\"btn btn-secondary\" id=\"roiBtnSyncNow\">Préparer / Synchroniser (Local)</button>" +
      "</div>" +
      "<div id=\"roiCtrlStatus\" style=\"font-size:0.88rem;margin-bottom:10px;opacity:0.9\">Chargement de l'état réel...</div>" +
      "<div id=\"roiSystemsGrid\" style=\"display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-bottom:14px\"></div>" +
      "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px\">" +
        "<div style=\"padding:10px;border-radius:10px;border:1px solid rgba(148,163,184,0.2)\">" +
          "<div style=\"font-weight:700;margin-bottom:6px\">Nouvelle annonce / notification</div>" +
          "<input id=\"roiAnnTitle\" type=\"text\" placeholder=\"Titre de l'annonce\" style=\"width:100%;margin-bottom:6px;padding:8px;border-radius:8px\" />" +
          "<input id=\"roiAnnMsg\" type=\"text\" placeholder=\"Message affiché sur le site\" style=\"width:100%;margin-bottom:6px;padding:8px;border-radius:8px\" />" +
          "<button type=\"button\" class=\"btn\" id=\"roiBtnAnnounce\">Publier l'annonce</button>" +
        "</div>" +
        "<div style=\"padding:10px;border-radius:10px;border:1px solid rgba(148,163,184,0.2)\">" +
          "<div style=\"font-weight:700;margin-bottom:6px\">Modifier un texte principal</div>" +
          "<select id=\"roiTextPath\" style=\"width:100%;margin-bottom:6px;padding:8px;border-radius:8px\">" +
            "<option value=\"hero.title\">Titre principal (hero.title)</option>" +
            "<option value=\"brand.name\">Nom de la marque (brand.name)</option>" +
            "<option value=\"about.body\">Texte À propos (about.body)</option>" +
          "</select>" +
          "<input id=\"roiTextVal\" type=\"text\" placeholder=\"Nouveau texte...\" style=\"width:100%;margin-bottom:6px;padding:8px;border-radius:8px\" />" +
          "<button type=\"button\" class=\"btn\" id=\"roiBtnText\">Enregistrer le texte</button>" +
        "</div>" +
      "</div>" +
      "<script>(function(){const stEl=document.getElementById('roiCtrlStatus');const gridEl=document.getElementById('roiSystemsGrid');function loadCtrl(){fetch('/api/platform-control',{credentials:'same-origin'}).then(r=>r.json()).then(d=>{if(!d||!d.ok){stEl.textContent='Erreur chargement état';return;}const sys=d.systemsEnabled||{};const keys=Object.keys(sys);stEl.textContent='Systèmes détectés: '+keys.length+' • Dernière synchro: '+(d.syncedAt||'-');gridEl.innerHTML='';keys.forEach(k=>{const active=Boolean(sys[k]);const card=document.createElement('div');card.style.cssText='padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.25);display:flex;justify-content:space-between;align-items:center;gap:6px';const lbl=document.createElement('span');lbl.style.fontSize='0.85rem';lbl.textContent=k+' ('+(active?'ACTIF':'INACTIF')+')';const btn=document.createElement('button');btn.type='button';btn.className='btn';btn.style.padding='4px 8px';btn.style.fontSize='0.78rem';btn.textContent=active?'Désactiver':'Activer';btn.onclick=()=>fetch('/api/platform-control/toggle',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemKey:k,enabled:!active})}).then(()=>loadCtrl());card.appendChild(lbl);card.appendChild(btn);gridEl.appendChild(card);});}).catch(()=>{stEl.textContent='Connexion API indisponible';});}document.getElementById('roiBtnSyncNow').onclick=()=>fetch('/api/platform-control/sync',{method:'POST',credentials:'same-origin'}).then(()=>loadCtrl());document.getElementById('roiBtnAnnounce').onclick=()=>{{const title=document.getElementById('roiAnnTitle').value.trim();const message=document.getElementById('roiAnnMsg').value.trim();if(!message)return;fetch('/api/platform-control/announce',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,message})}).then(()=>{document.getElementById('roiAnnMsg').value='';loadCtrl();});}};document.getElementById('roiBtnText').onclick=()=>{{const path=document.getElementById('roiTextPath').value;const value=document.getElementById('roiTextVal').value;fetch('/api/platform-control/text',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({path,value})}).then(()=>loadCtrl());}};loadCtrl();})();</script>" +
      "</div>" +

      '<h2>Modules</h2>' +
      '<div class="grid">' +
      '<a class="card" href="/customize"><h3>Site Public & Design</h3><p>Hero, couleurs, animations, menus, boutons, bannière et À propos</p><span class="pill pill-ok">ACTIF</span></a>' +
      '<a class="card" href="/publications"><h3>Publications</h3><p>Créer et gérer les articles et images</p><div class="stat-num" style="font-size:20px">' + pubsCount + ' en ligne (' + draftPubsCount + ' brouillon)</div></a>' +
      '<a class="card" href="/statistiques"><h3>Statistiques</h3><p>Visites et clics enregistrés</p><div class="stat-num" style="font-size:20px">' + (stats.totalVisits || 0) + ' visites</div></a>' +
      '<a class="card" href="/preview"><h3>Prévisualisation</h3><p>Aperçu du brouillon avant mise en ligne</p><span class="pill ' + (pending ? 'pill-warn' : 'pill-ok') + '">' + (pending ? 'BROUILLON' : 'SYNCHRONISÉ') + '</span></a>' +
      '<a class="card" href="/commands"><h3>Commandes Bot</h3><p>Catalogue des commandes ROI_SANOH</p><span class="pill pill-ok">CATALOGUE</span></a>' +
      '<a class="card" href="/bot"><h3>WhatsApp Bot</h3><p>État du bot et jumelage</p><span class="pill pill-ok">MODULE BOT</span></a>' +
      '</div>' +
      '<div class="actions-row" style="margin-top:20px">' +
      '<a class="btn btn-secondary" href="/">Voir le site public (/)</a>' +
      '<form method="POST" action="/logout" style="margin:0"><button class="btn-danger" type="submit">Déconnexion</button></form>' +
      '</div>';

    res.send(page('Tableau de bord', html, { accent: draft.theme.accentColor, accent2: draft.theme.secondaryColor }));
  });

  app.get('/customize', function(req, res) {
    if (!proteger(req, res)) return;
    const draft = store.getDraft();
    const msg = req.query.msg ? '<div class="alert">' + echapperHTML(req.query.msg) + '</div>' : '';

    const sectionsHtml = (draft.sections || []).map(function(sec, idx) {
      return '<div class="card" style="margin-top:12px">' +
        '<h3>Section #' + (idx + 1) + ' : ' + echapperHTML(sec.title || 'Sans titre') + '</h3>' +
        '<label>Icône / Emoji</label><input name="sec_symbol_' + idx + '" value="' + echapperHTML(sec.symbol || '') + '">' +
        '<label>Badge</label><input name="sec_badge_' + idx + '" value="' + echapperHTML(sec.badge || 'ACTIF') + '">' +
        '<label>Titre</label><input name="sec_title_' + idx + '" value="' + echapperHTML(sec.title || '') + '" required>' +
        '<label>Description</label><textarea name="sec_desc_' + idx + '" rows="2" required>' + echapperHTML(sec.description || '') + '</textarea>' +
        '<label><input type="checkbox" name="sec_visible_' + idx + '" value="1" ' + (sec.visible !== false ? 'checked' : '') + ' style="width:auto"> Visible sur le site</label> ' +
        '<label><input type="checkbox" name="sec_delete_' + idx + '" value="1" style="width:auto"> Supprimer cette section</label>' +
        '</div>';
    }).join('');

    const navHtml = (draft.navigation || []).map(function(item, idx) {
      return '<div class="card" style="margin-top:10px">' +
        '<label>Libellé menu #' + (idx + 1) + '</label><input name="nav_label_' + idx + '" value="' + echapperHTML(item.label || '') + '">' +
        '<label>Lien / Ancre</label><input name="nav_href_' + idx + '" value="' + echapperHTML(item.href || '#') + '">' +
        '<label><input type="checkbox" name="nav_visible_' + idx + '" value="1" ' + (item.visible !== false ? 'checked' : '') + ' style="width:auto"> Afficher dans le menu</label>' +
        '</div>';
    }).join('');

    const html =
      navHTML('customize') +
      '<h1>Design, Textes, Menus & Sections</h1>' +
      msg +
      '<form method="POST" action="/customize">' +
      '<h2>Identité & Couleurs</h2>' +
      '<label>Nom de la marque</label><input name="brand_name" value="' + echapperHTML(draft.brand.name) + '" required>' +
      '<label>Auteur / Signature</label><input name="brand_creator" value="' + echapperHTML(draft.brand.creator) + '" required>' +
      '<label>Couleur principale</label><input type="color" name="accent_color" value="' + echapperHTML(draft.theme.accentColor) + '">' +
      '<label>Couleur secondaire</label><input type="color" name="secondary_color" value="' + echapperHTML(draft.theme.secondaryColor) + '">' +
      '<label>Couleur de fond</label><input type="color" name="bg_color" value="' + echapperHTML(draft.theme.bgColor || '#07060d') + '">' +
      '<h2>Accueil (Hero) & Bouton</h2>' +
      '<label>Badge supérieur</label><input name="hero_badge" value="' + echapperHTML(draft.hero.badge) + '">' +
      '<label>Titre principal</label><input name="hero_title" value="' + echapperHTML(draft.hero.title) + '" required>' +
      '<label>Sous-titre</label><textarea name="hero_subtitle" rows="3" required>' + echapperHTML(draft.hero.subtitle) + '</textarea>' +
      '<label>Texte du bouton</label><input name="hero_cta_text" value="' + echapperHTML(draft.hero.ctaText || 'Découvrir') + '">' +
      '<label>Lien du bouton</label><input name="hero_cta_href" value="' + echapperHTML(draft.hero.ctaHref || '#categories') + '">' +
      '<label>Image bannière (URL ou /uploads/...)</label><input name="hero_banner" value="' + echapperHTML(draft.hero.bannerImage || '') + '">' +
      '<h2>Menus</h2>' + navHtml +
      '<h2>Sections</h2>' + sectionsHtml +
      '<div class="card" style="margin-top:14px"><h3>Ajouter une section</h3>' +
      '<label>Icône</label><input name="new_sec_symbol" placeholder="🚀">' +
      '<label>Badge</label><input name="new_sec_badge" placeholder="NOUVEAU">' +
      '<label>Titre</label><input name="new_sec_title" placeholder="Nouvelle section">' +
      '<label>Description</label><textarea name="new_sec_desc" rows="2"></textarea></div>' +
      '<h2>À propos & Pied de page</h2>' +
      '<label>Titre À propos</label><input name="about_title" value="' + echapperHTML(draft.about.title) + '">' +
      '<label>Texte À propos</label><textarea name="about_body" rows="4">' + echapperHTML(draft.about.body) + '</textarea>' +
      '<label>Mise en avant</label><input name="about_highlight" value="' + echapperHTML(draft.about.highlight) + '">' +
      '<label>Pied de page</label><input name="footer_text" value="' + echapperHTML(draft.brand.footerText) + '">' +
      '<button type="submit">Enregistrer le brouillon</button>' +
      '</form>' +
      '<form method="POST" action="/publish"><input type="hidden" name="redirectTo" value="/customize">' + '<div style="margin:12px 0;padding:12px;border:1px solid rgba(147,51,234,.35);border-radius:10px">' + '<label style="display:block;margin-bottom:8px"><input type="checkbox" name="enable_glow" value="1"' + (draft.theme && draft.theme.enableGlow !== false ? ' checked' : '') + '> Activer les effets lumineux (Glow)</label>' + '<label style="display:block;margin-bottom:8px"><input type="checkbox" name="enable_animations" value="1"' + (draft.theme && draft.theme.enableAnimations !== false ? ' checked' : '') + '> Activer les animations fluides</label>' +
      '<label style="display:block;margin-top:8px"><input type="checkbox" name="announcement_visible" value="1"' + (!(draft.announcement && draft.announcement.visible === false) ? ' checked' : '') + '> Afficher le bandeau d\x27annonce en haut du site</label>' +
      '<label style="display:block;margin-top:6px">Texte du bandeau d\x27annonce: <input type="text" name="announcement_text" style="width:100%" value="' + echapperHTML((draft.announcement && draft.announcement.text) || "") + '" placeholder="Ex: Nouvelle publication disponible sur ROI_SANOH !"></label>' + '<label style="display:block">Couleur cartes (hex): <input type="text" name="card_bg" value="' + ((draft.theme && draft.theme.cardBg) || "#171226") + '"></label>' + '</div>' + '<button class=\"btn-success\" type=\"submit\">Publier sur le site</button></form>';

    res.send(page('Personnalisation', html, { accent: draft.theme.accentColor, accent2: draft.theme.secondaryColor }));
  });

  app.post('/customize', function(req, res) {
    if (!proteger(req, res)) return;
    const draft = store.getDraft();
    const b = req.body || {};

    draft.brand.name = String(b.brand_name || draft.brand.name).trim() || 'ROI_SANOH';
    draft.brand.creator = String(b.brand_creator || draft.brand.creator).trim() || 'Roi Sanoh & Média+224';
    draft.brand.footerText = String(b.footer_text || draft.brand.footerText).trim();

    if (/^#[0-9a-fA-F]{6}$/.test(b.accent_color || '')) draft.theme.accentColor = b.accent_color;
    if (/^#[0-9a-fA-F]{6}$/.test(b.secondary_color || '')) draft.theme.secondaryColor = b.secondary_color;
    if (/^#[0-9a-fA-F]{6}$/.test(b.bg_color || '')) draft.theme.bgColor = b.bg_color;
    if (/^#[0-9a-fA-F]{6}$/.test(String(b.card_bg || ""))) draft.theme.cardBg = String(b.card_bg);
    draft.theme.enableGlow = b.enable_glow === "1";
    draft.theme.enableAnimations = b.enable_animations === "1";

    draft.hero.badge = String(b.hero_badge || '').trim();
    draft.hero.title = String(b.hero_title || draft.hero.title).trim();
    draft.hero.subtitle = String(b.hero_subtitle || draft.hero.subtitle).trim();
    draft.hero.ctaText = String(b.hero_cta_text || 'Découvrir').trim();
    draft.hero.ctaHref = String(b.hero_cta_href || '#categories').trim();
    draft.hero.bannerImage = String(b.hero_banner || '').trim();

    draft.navigation = (draft.navigation || []).map(function(item, idx) {
      return {
        label: String(b['nav_label_' + idx] || item.label || 'Lien').trim(),
        href: String(b['nav_href_' + idx] || item.href || '#').trim(),
        visible: b['nav_visible_' + idx] === '1'
      };
    });

    const nextSections = [];
    (draft.sections || []).forEach(function(sec, idx) {
      if (b['sec_delete_' + idx] === '1') return;
      nextSections.push({
        id: sec.id || ('sec-' + (idx + 1)),
        symbol: String(b['sec_symbol_' + idx] || sec.symbol || '⚡').trim(),
        badge: String(b['sec_badge_' + idx] || sec.badge || 'ACTIF').trim(),
        title: String(b['sec_title_' + idx] || sec.title || ('Section ' + (idx + 1))).trim(),
        description: String(b['sec_desc_' + idx] || sec.description || '').trim(),
        visible: b['sec_visible_' + idx] === '1'
      });
    });

    const newTitle = String(b.new_sec_title || '').trim();
    if (newTitle) {
      nextSections.push({
        id: 'sec-' + Date.now(),
        symbol: String(b.new_sec_symbol || '✨').trim() || '✨',
        badge: String(b.new_sec_badge || 'NOUVEAU').trim() || 'NOUVEAU',
        title: newTitle,
        description: String(b.new_sec_desc || '').trim() || 'Nouvelle section ROI_SANOH.',
        visible: true
      });
    }
    draft.sections = nextSections;

    draft.about.title = String(b.about_title || draft.about.title).trim();
    draft.about.body = String(b.about_body || draft.about.body).trim();
    draft.about.highlight = String(b.about_highlight || draft.about.highlight).trim();

    store.saveDraft(draft);
    res.redirect('/customize?msg=' + encodeURIComponent('Brouillon enregistré.'));
  });

  app.get('/statistiques', function(req, res) {
    if (!proteger(req, res)) return;
    const stats = store.getStats();
    const published = store.getPublished();
    const pubsCount = (published.publications || []).length;

    const daysHtml = Object.entries(stats.byDay || {}).sort().reverse().slice(0, 7).map(function(entry) {
      return '<p style="margin-top:6px"><strong>' + echapperHTML(entry[0]) + '</strong> : ' + entry[1] + ' visite(s)</p>';
    }).join('') || '<p>Aucune visite enregistrée.</p>';

    const linksHtml = Object.entries(stats.topLinks || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 8).map(function(entry) {
      return '<p style="margin-top:6px"><strong>' + echapperHTML(entry[0]) + '</strong> : ' + entry[1] + ' clic(s)</p>';
    }).join('') || '<p>Aucun clic enregistré.</p>';

    const html =
      navHTML('stats') +
      '<h1>Statistiques & Visites</h1>' +
      '<div class="grid">' +
      '<div class="card"><h3>Visites totales</h3><div class="stat-num">' + (stats.totalVisits || 0) + '</div></div>' +
      '<div class="card"><h3>Clics enregistrés</h3><div class="stat-num">' + (stats.totalClicks || 0) + '</div></div>' +
      '<div class="card"><h3>Publications en ligne</h3><div class="stat-num">' + pubsCount + '</div></div>' +
      '</div>' +
      '<div class="grid">' +
      '<div class="card"><h3>7 derniers jours</h3>' + daysHtml + '</div>' +
      '<div class="card"><h3>Liens cliqués</h3>' + linksHtml + '</div>' +
      '</div>';

    res.send(page('Statistiques', html, { accent: published.theme.accentColor, accent2: published.theme.secondaryColor }));
  });

  app.get("/api/platform-control", function(req, res) {
    if (!proteger(req, res)) return;
    try {
      const fsMod = require("fs");
      const pathMod = require("path");
      const { buildPublicState } = require("../sync-bridge");
      const controlsPath = pathMod.join(__dirname, "..", "data", "system-controls.json");
      const controls = fsMod.existsSync(controlsPath) ? JSON.parse(fsMod.readFileSync(controlsPath, "utf8")) : {};
      const { state } = buildPublicState();
      const draft = store.getDraft();
      const pub = store.getPublished();
      res.json({
        ok: true,
        systemsEnabled: state.systemsEnabled || {},
        systemsMeta: controls.systems || {},
        notifications: controls.notifications || [],
        brand: draft.brand || {},
        hero: draft.hero || {},
        about: draft.about || {},
        publicationsCount: (pub.publications || []).length,
        hasUnpublishedChanges: store.hasUnpublishedChanges(),
        syncedAt: state.syncedAt
      });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/platform-control/toggle", function(req, res) {
    if (!proteger(req, res)) return;
    try {
      const fsMod = require("fs");
      const pathMod = require("path");
      const { runSync } = require("../sync-bridge");
      const key = String((req.body && req.body.systemKey) || "").trim();
      const enabled = Boolean(req.body && req.body.enabled);
      if (!key) return res.status(400).json({ ok: false, error: "systemKey requis" });
      const controlsPath = pathMod.join(__dirname, "..", "data", "system-controls.json");
      const bkDir = pathMod.join(process.env.HOME || "/data/data/com.termux/files/home", "backups", "api_ctrl_" + Date.now());
      fsMod.mkdirSync(bkDir, { recursive: true });
      if (fsMod.existsSync(controlsPath)) fsMod.copyFileSync(controlsPath, pathMod.join(bkDir, "system-controls.json"));
      const controls = fsMod.existsSync(controlsPath) ? JSON.parse(fsMod.readFileSync(controlsPath, "utf8")) : {};
      if (!controls.systems || typeof controls.systems !== "object") controls.systems = {};
      const cur = controls.systems[key];
      controls.systems[key] = (cur && typeof cur === "object") ? { ...cur, enabled, active: enabled } : enabled;
      fsMod.writeFileSync(controlsPath, JSON.stringify(controls, null, 2), "utf8");
      const sync = runSync();
      res.json({ ok: true, systemKey: key, enabled, sync });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/platform-control/announce", function(req, res) {
    if (!proteger(req, res)) return;
    try {
      const fsMod = require("fs");
      const pathMod = require("path");
      const { runSync } = require("../sync-bridge");
      const title = String((req.body && req.body.title) || "Annonce ROI_SANOH").trim().slice(0, 120);
      const message = String((req.body && req.body.message) || "").trim().slice(0, 600);
      const type = ["info", "warning"].includes(String((req.body && req.body.type) || "").toLowerCase()) ? String(req.body.type).toLowerCase() : "info";
      if (!message) return res.status(400).json({ ok: false, error: "message requis" });
      const controlsPath = pathMod.join(__dirname, "..", "data", "system-controls.json");
      const controls = fsMod.existsSync(controlsPath) ? JSON.parse(fsMod.readFileSync(controlsPath, "utf8")) : {};
      if (!Array.isArray(controls.notifications)) controls.notifications = [];
      controls.notifications.unshift({ id: "notif-" + Date.now().toString(36), title, message, type, active: true, createdAt: new Date().toISOString() });
      fsMod.writeFileSync(controlsPath, JSON.stringify(controls, null, 2), "utf8");
      const sync = runSync();
      res.json({ ok: true, sync });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/platform-control/text", function(req, res) {
    if (!proteger(req, res)) return;
    try {
      const { runSync } = require("../sync-bridge");
      const fieldPath = String((req.body && req.body.path) || "").trim();
      const value = String((req.body && req.body.value) !== undefined ? req.body.value : "");
      const allowed = ["brand.name", "brand.tagline", "brand.creator", "hero.title", "hero.subtitle", "about.title", "about.body"];
      if (!allowed.includes(fieldPath)) return res.status(400).json({ ok: false, error: "Champ non autorisé" });
      const draft = store.getDraft();
      const parts = fieldPath.split(".");
      if (!draft[parts[0]] || typeof draft[parts[0]] !== "object") draft[parts[0]] = {};
      draft[parts[0]][parts[1]] = value;
      store.saveDraft(draft);
      const pub = store.getPublished();
      pub[parts[0]] = pub[parts[0]] && typeof pub[parts[0]] === "object" ? pub[parts[0]] : {};
      pub[parts[0]][parts[1]] = value;
      pub.updateVersion = (Number(pub.updateVersion) || 1) + 1;
      pub.updatedAt = new Date().toISOString();
      store.savePublished(pub);
      const sync = runSync();
      res.json({ ok: true, path: fieldPath, sync });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post("/api/platform-control/sync", function(req, res) {
    if (!proteger(req, res)) return;
    try {
      const { runSync } = require("../sync-bridge");
      const sync = runSync();
      res.json({ ok: true, sync });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });
}

module.exports = { registerAdminRoutes };
