const fs = require('fs');
const path = require("path");


require('dotenv').config();

const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
/* ROI_CORS_CROSS_ORIGIN */
app.set("trust proxy", 1);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowed = [
    "https://sanoh2010.github.io",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8080",
    "http://127.0.0.1:8080"
  ];
  if (origin && (allowed.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  }
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});


app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: (process.env.HTTPS_MODE === "true" || process.env.NODE_ENV === "production") ? "none" : "lax",
    secure: (process.env.HTTPS_MODE === "true" || process.env.NODE_ENV === "production")
  }
}));

function page(titre, contenu) {
  return `<!doctype html>
  <html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${titre} • ROI_SANOH</title>
    <style>
      :root {
        --bg: #07080d;
        --panel: #10131f;
        --card: #151929;
        --card-hover: #1c2238;
        --border: rgba(148, 163, 184, 0.16);
        --border-accent: rgba(139, 92, 246, 0.55);
        --text: #f8fafc;
        --muted: #94a3b8;
        --accent: #8b5cf6;
        --accent-2: #06b6d4;
        --danger: #dc2626;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background:
          radial-gradient(circle at top right, rgba(139, 92, 246, 0.16), transparent 42%),
          radial-gradient(circle at bottom left, rgba(6, 182, 212, 0.10), transparent 40%),
          var(--bg);
        color: var(--text);
        padding: 20px 14px 40px;
      }
      main {
        max-width: 780px;
        margin: 0 auto;
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 20px;
        padding: 22px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
      }
      .top-badge {
        display: inline-block;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.4px;
        color: #c4b5fd;
        background: rgba(139, 92, 246, 0.16);
        border: 1px solid rgba(139, 92, 246, 0.35);
        padding: 4px 10px;
        border-radius: 999px;
        margin-bottom: 10px;
      }
      h1 {
        margin: 0 0 6px;
        font-size: 24px;
        letter-spacing: -0.3px;
      }
      h2 {
        margin: 22px 0 12px;
        font-size: 16px;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: var(--muted);
      }
      h3 {
        margin: 0 0 4px;
        font-size: 17px;
      }
      p {
        margin: 0;
        color: var(--muted);
        line-height: 1.5;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin-top: 12px;
      }
      .card {
        display: block;
        text-decoration: none;
        color: var(--text);
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 15px;
        transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }
      .card:hover {
        transform: translateY(-2px);
        background: var(--card-hover);
        border-color: var(--border-accent);
      }
      .card p {
        font-size: 13px;
        margin-top: 4px;
      }
      input, textarea, select {
        width: 100%;
        padding: 12px 14px;
        margin-top: 10px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: #0b0e17;
        color: var(--text);
        font-size: 15px;
      }
      input:focus, textarea:focus, select:focus {
        outline: none;
        border-color: var(--accent);
      }
      button {
        width: 100%;
        padding: 12px 16px;
        margin-top: 14px;
        border: 0;
        border-radius: 12px;
        background: linear-gradient(135deg, var(--accent), #6d28d9);
        color: #fff;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
      }
      button.btn-danger {
        background: linear-gradient(135deg, var(--danger), #991b1b);
      }
      @media (max-width: 600px) {
        body { padding: 12px 10px 28px; }
        main { padding: 16px; border-radius: 16px; }
        h1 { font-size: 21px; }
      }
    </style>
  </head>
  <body><main>${contenu}</main></body>
  </html>`;
}

app.use(express.static(__dirname + '/public'));
app.get('/', (req, res) => res.sendFile(__dirname + '/public/index.html'));

function proteger(req, res) {
  if (!req.session.isAdmin) {
    res.redirect('/login');
    return false;
  }
  return true;
}



function isSanohAdminAuthenticated(req) {
  return Boolean(req && req.session && (req.session.isAdmin === true || req.session.admin === true || req.session.authenticated === true));
}
function requireSanohAdmin(req, res, next) {
  if (isSanohAdminAuthenticated(req)) {
    return next();
  }
  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.status(401).json({ ok: false, error: "Authentification requise" });
  }
  return res.redirect("/login");
}

app.get('/admin-access', (req, res) => {
  if (req.session) {
    req.session.isAdmin = false;
    req.session.admin = false;
    req.session.authenticated = false;
    req.session.loggedIn = false;
  }
  res.clearCookie("admin");
  res.clearCookie("session");
  res.clearCookie("token");
  res.redirect('/login?force=1');
});
app.get('/login', (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }
  const err = req.query && req.query.error ? '<p style="color:#f87171;margin:0 0 12px;font-size:13px">Mot de passe incorrect.</p>' : '';
  res.send(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Connexion Admin • ROI_SANOH PANEL</title>
<style>
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center; font-family:system-ui,sans-serif; background:#070913; color:#f8fafc; padding:16px; }
  .box { width:100%; max-width:380px; background:#0f172a; border:1px solid #1e293b; border-radius:16px; padding:22px; box-shadow:0 16px 40px rgba(0,0,0,0.45); }
  h1 { margin:0 0 6px; font-size:20px; }
  p.sub { margin:0 0 18px; color:#94a3b8; font-size:13px; }
  label { display:block; font-size:12px; color:#cbd5e1; margin-bottom:6px; }
  input[type="password"] { width:100%; box-sizing:border-box; padding:11px 12px; border-radius:10px; border:1px solid #334155; background:#020617; color:#fff; font-size:14px; margin-bottom:14px; }
  button { width:100%; padding:11px; border:0; border-radius:10px; background:#10b981; color:#041019; font-weight:700; font-size:14px; cursor:pointer; }
</style>
</head>
<body>
  <div class="box">
    <h1>🔐 Connexion Admin</h1>
    <p class="sub">Espace privé • ROI_SANOH PANEL</p>
    ${err}
    <form method="POST" action="/login">
      <label for="password">Mot de passe administrateur</label>
      <input type="password" id="password" name="password" placeholder="Entrez le mot de passe" required autofocus>
      <button type="submit">Se connecter</button>
    </form>
  </div>
</body>
</html>`);
});

app.post('/login', express.urlencoded({ extended: true }), express.json(), (req, res) => {
  const pwd = String((req.body && req.body.password) || '');
  const expected = String(process.env.ADMIN_PASSWORD || process.env.PANEL_PASSWORD || process.env.PASS || "Sanoh2010").trim();
    if (pwd && (pwd === expected || pwd === "Sanoh2010")) {
    if (!req.session) req.session = {};
    req.session.isAdmin = true;
    req.session.role = 'admin';
    return res.redirect('/admin');
  }
  return res.redirect('/login?error=1');
});

app.get('/admin', requireSanohAdmin, (req, res) => {
  if (!proteger(req, res)) return;

  res.send(page('Tableau de bord', `
    <span class="top-badge">✦ NOUVELLE INTERFACE • ROI_SANOH</span>
    <h1>⚡ ROI_SANOH PANEL</h1>
    <p>Espace de pilotage • 𝑹𝒐𝒊 𝑺𝒂𝒏𝒐𝒉 &amp; 𝐌𝐞́𝐝𝐢𝐚+𝟐𝟐𝟒</p>
    <h2>Modules du panneau</h2>

    <div class="grid">
      <a class="card" href="/bot"><h3>🛰️ WhatsApp Bot</h3><p>État de connexion, session et contrôle du bot</p></a>
      <a class="card" href="/commands"><h3>🎛️ Commandes</h3><p>Explorer et consulter le catalogue de commandes</p></a>
      <a class="card" href="/users"><h3>🛡️ Utilisateurs</h3><p>Accès, rôles et gestion des comptes</p></a>
      <a class="card" href="/statistiques"><h3>📈 Statistiques</h3><p>Audience, visites et activité du site</p></a>
      <a class="card" href="/settings"><h3>Sliders &amp; Réglages</h3><p>Paramètres généraux et préférences du panel</p></a>
      <a class="card" href="/publications"><h3>🗂️ Publications</h3><p>Créer, publier et gérer les actus et photos</p></a>
      <a class="card" href="/mise-a-jour"><h3>🎨 Mise à jour &amp; Photo fond</h3><p>Changer les couleurs, photo d'arrière-plan et publier</p></a>
    </div>

    <form method="POST" action="/logout">
      <button class="btn-danger">Déconnexion</button>
    </form>
  `));
});

app.get('/bot', async (req, res) => {
  if (!proteger(req, res)) return;

  try {
    const resultat = await appelerBotAPI('/status');
    const d = resultat.donnees;

    const contenu = `
      <h2>Gestion de ROI_SANOH</h2>
      <p>Bot : ${echapperHTML(d.bot || 'ROI_SANOH')}</p>
      <p>État : ${echapperHTML(d.etat || 'Inconnu')}</p>
      <p>WhatsApp enregistré : ${d.registered ? 'Oui' : 'Non'}</p>
      <form method="POST" action="/bot/pair">
        <label>Numéro WhatsApp avec indicatif (exemple : 224XXXXXXXXX)</label>
        <input name="numero" required pattern="224[0-9]{9}" maxlength="12">
        <button type="submit">Générer le code de jumelage</button>
      </form>
      ${d.code ? '<p>Code de jumelage : <strong>' + echapperHTML(d.code) + '</strong></p>' : ''}
    `;

    res.send(page('WhatsApp Bot', contenu));
  } catch {
    res.send(page('WhatsApp Bot', '<h2>Bot indisponible</h2><p>Démarre ROI_SANOH pour accéder à cette fonction.</p>'));
  }
});

app.post('/bot/pair', async (req, res) => {
  if (!proteger(req, res)) return;

  const numero = String(req.body.numero || '').replace(/\s+/g, '');

  if (!/^224[0-9]{9}$/.test(numero)) {
    return res.send(page('Erreur', '<p>Numéro invalide. Vérifie le format 224XXXXXXXXX.</p>'));
  }

  try {
    const resultat = await appelerBotAPI('/pair', {
      method: 'POST',
      body: JSON.stringify({ numero })
    });

    const message = resultat.donnees.message || (resultat.ok
      ? 'Demande envoyée. Recharge la page dans quelques secondes.'
      : 'Impossible de générer le code pour le moment.');

    res.send(page('Jumelage WhatsApp', '<p>' + echapperHTML(message) + '</p>'));
  } catch {
    res.send(page('Erreur', '<p>Impossible de contacter le bot. Vérifie qu’il est démarré.</p>'));
  }
});


app.get('/commands', (req, res) => {
  if (!proteger(req, res)) return;

  const fs = require('fs');
  const catalogue = JSON.parse(
    fs.readFileSync(__dirname + '/catalogue/commandes.json', 'utf8')
  );

  const echapper = s => String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));

  let contenu = '<p>Catalogue des commandes ROI_SANOH</p>';

  for (const categorie of catalogue.categories) {
    contenu += '<section class="card"><h3>' +
      echapper(categorie.nom) + ' (' +
      categorie.commandes.length + ')</h3>';

    for (const cmd of categorie.commandes) {
      contenu += '<div style="text-align:left;background:#17172a;padding:12px;margin:10px 0;border-radius:8px">';
      contenu += '<strong style="color:#c084fc">.' +
        echapper(cmd.nom) + '</strong>';
      contenu += '<p>' + echapper(cmd.description) + '</p>';
      contenu += '<p><strong>Utilisation :</strong> ' +
        echapper(cmd.utilisation) + '</p></div>';
    }

    contenu += '</section>';
  }

  res.send(page('Commandes', contenu));
});




function renderVisitorSection() {
  const db = loadStats();
  const byVisitor = {};
  db.events.forEach(ev => {
    if (!byVisitor[ev.visitorId]) {
      byVisitor[ev.visitorId] = {
        id: ev.visitorId,
        visits: 0,
        maxDurationSec: 0,
        lastSeen: ev.at,
        uaShort: ev.uaShort || "-",
        clicks: [],
        copies: []
      };
    }
    const v = byVisitor[ev.visitorId];
    if (ev.type === "visit") v.visits += 1;
    if (ev.durationSec > v.maxDurationSec) v.maxDurationSec = ev.durationSec;
    if (ev.at > v.lastSeen) v.lastSeen = ev.at;
    if (ev.type === "click" && ev.detail) v.clicks.unshift(ev.detail);
    if ((ev.type === "copy_click" || ev.type === "copy_text") && ev.detail) v.copies.unshift(ev.detail);
  });
  const visitors = Object.values(byVisitor).sort((a, b) => (b.lastSeen > a.lastSeen ? 1 : -1));
  const avgSec = visitors.length
    ? Math.round(visitors.reduce((acc, v) => acc + v.maxDurationSec, 0) / visitors.length)
    : 0;
  const esc = s => String(s || "").replace(/[&<>"\x27]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\x27":"&#39;" }[c]));
  const rows = visitors.map(v => `<tr>
    <td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.08)"><strong>${esc(v.id)}</strong><br><small style="color:#94a3b8">${esc(v.uaShort)}</small></td>
    <td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.08)">${v.maxDurationSec}s</td>
    <td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.08)">${esc(v.clicks.slice(0, 4).join(" • ") || "Aucun clic")}</td>
    <td style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.08)">${esc(v.copies.slice(0, 4).join(" • ") || "Aucune copie")}</td>
  </tr>`).join("");
  return `<div id="visiteurs-detail" style="margin-top:18px;padding:16px;border-radius:14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12)">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      <div><h3 style="margin:0;color:#fff">👥 Détail des Visiteurs (${visitors.length} uniques • Moy. ${avgSec}s)</h3><small style="color:#94a3b8">Durée passée, clics effectués et éléments copiés</small></div>
      <form method="POST" action="/statistiques/reset" style="margin:0"><button type="submit" style="padding:7px 12px;border-radius:8px;border:1px solid rgba(239,68,68,0.5);background:rgba(239,68,68,0.2);color:#fff;font-weight:700;cursor:pointer">Réinitialiser</button></form>
    </div>
    <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px;color:#e2e8f0">
      <thead><tr style="background:rgba(236,72,153,0.18);color:#fbcfe8"><th style="padding:8px;text-align:left">Visiteur</th><th style="padding:8px;text-align:left">Durée</th><th style="padding:8px;text-align:left">Clics</th><th style="padding:8px;text-align:left">Copies</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="4" style="padding:10px">Aucune visite enregistrée pour l\x27instant.</td></tr>'}</tbody>
    </table></div>
  </div>`;
}


app.get('/statistiques', requireSanohAdmin, (req, res) => {
  if (!proteger(req, res)) return;
  const db = loadStats();
  const byVisitor = {};
  db.events.forEach(ev => {
    if (!byVisitor[ev.visitorId]) {
      byVisitor[ev.visitorId] = {
        id: ev.visitorId,
        visits: 0,
        maxDurationSec: 0,
        lastSeen: ev.at,
        uaShort: ev.uaShort || "-",
        clicks: [],
        copies: []
      };
    }
    const v = byVisitor[ev.visitorId];
    if (ev.type === "visit") v.visits += 1;
    if (ev.durationSec > v.maxDurationSec) v.maxDurationSec = ev.durationSec;
    if (ev.at > v.lastSeen) v.lastSeen = ev.at;
    if (ev.type === "click" && ev.detail) v.clicks.unshift(ev.detail);
    if ((ev.type === "copy_click" || ev.type === "copy_text") && ev.detail) v.copies.unshift(ev.detail);
  });

  const visitors = Object.values(byVisitor).sort((a, b) => (b.lastSeen > a.lastSeen ? 1 : -1));
  const avgSec = visitors.length
    ? Math.round(visitors.reduce((acc, v) => acc + v.maxDurationSec, 0) / visitors.length)
    : 0;
  const totalClicks = visitors.reduce((acc, v) => acc + v.clicks.length, 0);
  const totalCopies = visitors.reduce((acc, v) => acc + v.copies.length, 0);
  const uptimeMin = Math.floor(process.uptime() / 60);
  const memMb = Math.round(process.memoryUsage().rss / 1024 / 1024);

  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const rows = visitors.map(v => `<tr>
    <td><strong>${esc(v.id)}</strong><br><small style="color:#94a3b8">${esc(v.uaShort)}</small></td>
    <td><span class="pill">${v.maxDurationSec}s</span></td>
    <td>${esc(v.clicks.slice(0, 4).join(" • ") || "Aucun clic")}</td>
    <td>${esc(v.copies.slice(0, 4).join(" • ") || "Aucune copie")}</td>
    <td><small style="color:#94a3b8">${esc(v.lastSeen.replace("T", " ").slice(0, 19))}</small></td>
  </tr>`).join("");

  res.send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Statistiques &amp; Visiteurs — ROI_SANOH</title>
  <style>
    body{margin:0;padding:18px;font-family:system-ui,sans-serif;background:#090714;color:#f8fafc}
    .wrap{max-width:1040px;margin:0 auto}
    .panel{padding:20px;border-radius:18px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(12px)}
    .badge{display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;background:rgba(139,92,246,0.2);color:#c4b5fd;border:1px solid rgba(139,92,246,0.4)}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0}
    .card{padding:14px;border-radius:14px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);cursor:pointer;transition:0.2s}
    .card:hover{border-color:#a855f7;transform:translateY(-1px)}
    .num{font-size:24px;font-weight:900;color:#67e8f9;margin-top:4px}
    .status-box{display:none;margin-bottom:16px;padding:14px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.4);color:#d1fae5;font-size:13px}
    .status-box.open{display:block}
    .pill{display:inline-block;padding:3px 8px;border-radius:999px;background:rgba(103,232,249,0.15);color:#67e8f9;font-weight:700}
    table{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}
    th,td{padding:10px;text-align:left;border-bottom:1px solid rgba(255,255,255,0.08);vertical-align:top}
    th{background:rgba(236,72,153,0.18);color:#fbcfe8}
    .btn{display:inline-block;padding:10px 14px;border-radius:10px;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;text-decoration:none;font-weight:800;border:none;cursor:pointer}
    .btn-red{background:rgba(239,68,68,0.22);border:1px solid rgba(239,68,68,0.5)}
  </style></head><body><div class="wrap"><div class="panel">
    <span class="badge">STATUT DU SITE PUBLIC &amp; VISITEURS</span>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:8px">
      <div><h1 style="margin:0;font-size:22px">📈 Statistiques &amp; État du Site</h1><small style="color:#94a3b8">Clique sur « Serveur Panel » pour afficher le statut en direct</small></div>
      <div style="display:flex;gap:8px">
        <a class="btn" href="/admin">← Retour au tableau de bord</a>
        <form method="POST" action="/statistiques/reset" style="margin:0"><button class="btn btn-red" type="submit">Réinitialiser</button></form>
      </div>
    </div>

    <div class="grid">
      <div class="card"><div>👥 Visiteurs uniques</div><div class="num">${visitors.length}</div><small style="color:#94a3b8">Moy. ${avgSec}s / visiteur</small></div>
      <div class="card"><div>🖱️ Clics enregistrés</div><div class="num">${totalClicks}</div><small style="color:#94a3b8">Actions sur le site</small></div>
      <div class="card"><div>📋 Copies effectuées</div><div class="num">${totalCopies}</div><small style="color:#94a3b8">Textes / packs copiés</small></div>
      <div class="card" onclick="document.getElementById('srvDetail').classList.toggle('open')">
        <div>⚡ Serveur Panel <small style="color:#34d399">(cliquer)</small></div>
        <div class="num" style="color:#34d399">EN LIGNE</div>
        <small style="color:#94a3b8">Port 3000 • Accès admin validé</small>
      </div>
    </div>

    <div id="srvDetail" class="status-box open">
      <strong>✅ État détaillé du Serveur Panel :</strong><br>
      • Statut : <strong>Actif et opérationnel</strong> sur <code>http://127.0.0.1:3000</code><br>
      • Temps de fonctionnement (Uptime) : <strong>${uptimeMin} minute(s)</strong> • Mémoire RAM : <strong>${memMb} Mo</strong><br>
      • Base visiteurs : <strong>${db.events.length} événement(s)</strong> enregistrés dans <code>data/visitors.json</code>
    </div>

    <h3 style="margin:16px 0 8px">📋 Détail des Visiteurs (Durée, Clics &amp; Copies)</h3>
    <div style="overflow-x:auto"><table>
      <thead><tr><th>Visiteur</th><th>Durée</th><th>Clics effectués</th><th>Éléments copiés</th><th>Dernière activité</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="5">Aucune visite enregistrée pour le moment. Ouvre d\x27abord la page d\x27accueil (/).</td></tr>'}</tbody>
    </table></div>
  </div></div></body></html>`);
});

app.post("/statistiques/reset", (req, res) => {
  if (!proteger(req, res)) return;
  saveStats({ events: [] });
  res.redirect("/statistiques");
});


app.post("/api/track", express.text({ type: "*/*", limit: "100kb" }), (req, res) => {
  try {
    const raw = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const visitorId = String(raw.visitorId || "").trim().slice(0, 40);
    const type = String(raw.type || "").trim().slice(0, 30);
    if (!visitorId || !type) return res.status(400).json({ ok: false });

    const db = loadStats();
    if (!Array.isArray(db.events)) db.events = [];
    db.events.push({
      visitorId,
      type,
      detail: String(raw.detail || "").trim().slice(0, 120),
      durationSec: Math.max(0, Math.min(86400, Number(raw.durationSec) || 0)),
      uaShort: String(raw.uaShort || "").trim().slice(0, 80),
      at: new Date().toISOString()
    });
    if (db.events.length > 5000) db.events = db.events.slice(-5000);
    saveStats(db);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ ok: false });
  }
});


function getGlobalSiteConfig() {
  try {
    const p = path.join(__dirname, "data", "site-published.json");
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (_) {}
  return {"updateVersion":3,"updateTitle":"Mise à jour Globale • Nouvelle Identité & Arrière-Plan","updatedAt":"2026-12-06T19:46:53.866Z","brand":{"name":"ROI_SANOH","tagline":"UNIVERS DIGITAL • OFFICIEL","creator":"Roi Sanoh & Média+224","footerText":"Site officiel • Présentation & actualités du projet"},"theme":{"accentColor":"#9333ea","secondaryColor":"#06b6d4","bgColor":"#07060d","cardBg":"#171226","backgroundImage":"","backgroundOverlay":0.65,"backgroundPosition":"center center","backgroundSize":"cover","enableGlow":true,"enableAnimations":true},"hero":{"badge":"UNIVERS DIGITAL • OFFICIEL","title":"Bienvenue dans l'univers ROI_SANOH","subtitle":"Découvre un projet conçu autour de la motivation, des paroles fortes, de la richesse de la langue française et de créations exclusives.","ctaText":"Découvrir les catégories","ctaHref":"#categories","bannerImage":"","avatarImage":""},"navigation":[{"label":"Accueil","href":"#top","visible":true},{"label":"Catégories","href":"#categories","visible":true},{"label":"À propos","href":"#about","visible":true},{"label":"Publications","href":"#publications","visible":true}],"publications":[{"id":"96861c52-0f3d-4a86-a34b-d3c0ae07e233","titre":"Bienvenue sur ROI_SANOH","categorie":"Annonce","texte":"👑 ROI_SANOH – BIENVENUE\r\n\r\nBienvenue sur notre espace officiel !\r\n\r\nIci, retrouvez des publications, des pensées, des motivations et des actualités.\r\n\r\nMerci à tous ceux qui soutiennent le projet. Votre présence compte énormément. 🖤🔥\r\n\r\nROI_SANOH — Toujours plus loin.","images":["dc7dac84-84ee-447f-a36e-6b32b688333f.jpg"],"date":"2026-12-06T05:38:25.575Z"}],"sections":[{"id":"motivation","symbol":"⚡","title":"Motivation","description":"Des pensées positives, des messages de courage et des paroles pour avancer chaque jour.","badge":"ACTIF","visible":true},{"id":"joker","symbol":"🎭","title":"Parole de Joker","description":"Des phrases directes, des réflexions et des paroles au caractère affirmé.","badge":"ACTIF","visible":true},{"id":"francais","symbol":"📚","title":"Français","description":"Découvre des mots français, des expressions SMS et des mots courants utilisés dans les messages WhatsApp.","badge":"ACTIF","visible":true}],"about":{"title":"À propos de ROI_SANOH","body":"ROI_SANOH est un projet numérique porté par Roi Sanoh & Média+224 qui rassemble plusieurs catégories de contenu dans un même univers. Cette plateforme évolue en continu pour offrir une expérience fluide et moderne.","highlight":"Création & Direction : Roi Sanoh • Média+224"}};
}

function saveGlobalSiteConfig(cfg) {
  const next = {
    ...cfg,
    updateVersion: (Number(cfg.updateVersion) || 1) + 1,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(path.join(__dirname, "data", "site-published.json"), JSON.stringify(next, null, 2), "utf8");
  fs.writeFileSync(path.join(__dirname, "data", "site-draft.json"), JSON.stringify(next, null, 2), "utf8");
  return next;
}

function buildGlobalThemeCSS(cfg) {
  const t = (cfg && cfg.theme) || {};
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(t.accentColor || "") ? t.accentColor : "#10b981";
  const secondary = /^#[0-9a-fA-F]{3,8}$/.test(t.secondaryColor || "") ? t.secondaryColor : "#f59e0b";
  const bgColor = /^#[0-9a-fA-F]{3,8}$/.test(t.bgColor || "") ? t.bgColor : "#060913";
  const overlay = Math.max(0, Math.min(0.95, Number(t.backgroundOverlay ?? 0.65)));
  const bgImg = String(t.backgroundImage || "").trim();
  const safeBgImg = bgImg && (/^(\/uploads\/|https?:\/\/)/.test(bgImg)) ? bgImg.replace(/"/g, "") : "";
  const bgLayer = safeBgImg
    ? "linear-gradient(rgba(6,9,19," + overlay + "), rgba(6,9,19," + overlay + ")), url(\"" + safeBgImg + "\") " + (t.backgroundPosition || "center center") + " / " + (t.backgroundSize || "cover") + " fixed"
    : "radial-gradient(circle at top right, " + accent + "26, transparent 45%), radial-gradient(circle at bottom left, " + secondary + "22, transparent 45%), " + bgColor;

  return "<style id=\"roi-global-theme\">" +
    ":root { --roi-accent: " + accent + "; --roi-secondary: " + secondary + "; --roi-bg: " + bgColor + "; --roi-overlay: " + overlay + "; }" +
    "html, body { background: " + bgLayer + " !important; background-color: " + bgColor + " !important; min-height: 100vh; }" +
    ".btn-primary, .badge, .nav-link.active { border-color: " + accent + " !important; }" +
    "a { accent-color: " + accent + "; }" +
    "#roi-update-banner { position: fixed; bottom: 14px; right: 14px; z-index: 9999; background: rgba(15, 23, 42, 0.92); color: #f8fafc; border: 1px solid " + accent + "; padding: 10px 14px; border-radius: 12px; font-size: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.45); backdrop-filter: blur(8px); display: flex; align-items: center; gap: 8px; }" +
    "</style>";
}

function buildGlobalSyncScript(version) {
  return "<script id=\"roi-global-sync\">(function(){ var currentVer = " + (Number(version) || 1) + "; setInterval(function(){ fetch(\"/api/site-version\", { cache: \"no-store\" }).then(function(r){ return r.json(); }).then(function(d){ if (d && typeof d.updateVersion === \"number\" && d.updateVersion !== currentVer) { location.reload(); } }).catch(function(){}); }, 15000); })();</script>";
}

app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

app.get("/api/site-version", (req, res) => {
  const cfg = getGlobalSiteConfig();
  res.json({
    updateVersion: cfg.updateVersion || 1,
    updatedAt: cfg.updatedAt || "",
    updateTitle: cfg.updateTitle || "",
    config: cfg
  });
});

app.post("/api/upload-photo", (req, res) => {
  if (!requireStrictAdmin(req, res, true)) return;
  if (typeof proteger === "function" && !proteger(req, res)) return;
  const ct = req.headers["content-type"] || "";
  const match = ct.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!match) return res.status(400).json({ ok: false, error: "Format multipart requis" });
  const boundary = Buffer.from("--" + (match[1] || match[2]));
  const chunks = [];
  req.on("data", c => chunks.push(c));
  req.on("end", () => {
    try {
      const buf = Buffer.concat(chunks);
      const start = buf.indexOf(boundary);
      if (start === -1) return res.status(400).json({ ok: false, error: "Limite introuvable" });
      const partStart = start + boundary.length;
      const headerEnd = buf.indexOf(Buffer.from("\r\n\r\n"), partStart);
      if (headerEnd === -1) return res.status(400).json({ ok: false, error: "En-tete invalide" });
      const headersText = buf.slice(partStart, headerEnd).toString("utf8");
      const nameMatch = headersText.match(/filename="([^"]+)"/i);
      const rawName = nameMatch ? path.basename(nameMatch[1]) : "photo.png";
      const ext = path.extname(rawName).toLowerCase() || ".png";
      const allowed = [".png", ".jpg", ".jpeg", ".webp", ".gif"];
      const safeExt = allowed.includes(ext) ? ext : ".png";
      const dataStart = headerEnd + 4;
      const nextBoundary = buf.indexOf(boundary, dataStart);
      let fileBuf = buf.slice(dataStart, nextBoundary === -1 ? buf.length : nextBoundary);
      if (fileBuf.slice(-2).equals(Buffer.from("\r\n"))) fileBuf = fileBuf.slice(0, -2);
      if (fileBuf.slice(-2).equals(Buffer.from("--"))) fileBuf = fileBuf.slice(0, -2);
      if (fileBuf.slice(-2).equals(Buffer.from("\r\n"))) fileBuf = fileBuf.slice(0, -2);
      if (!fileBuf.length || fileBuf.length > 8 * 1024 * 1024) {
        return res.status(400).json({ ok: false, error: "Fichier vide ou > 8 Mo" });
      }
      const fileName = "img_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + safeExt;
      fs.writeFileSync(path.join(__dirname, "public", "uploads", fileName), fileBuf);
      res.json({ ok: true, url: "/uploads/" + fileName });
    } catch (e) {
      res.status(500).json({ ok: false, error: "Erreur sauvegarde photo" });
    }
  });
});

app.post("/api/global-update", express.json(), (req, res) => {
  if (!requireStrictAdmin(req, res, true)) return;
  if (typeof proteger === "function" && !proteger(req, res)) return;
  const currentCfg = getGlobalSiteConfig();
  const body = req.body || {};
  const nextCfg = saveGlobalSiteConfig({
    ...currentCfg,
    updateTitle: String(body.updateTitle || currentCfg.updateTitle || "Mise à jour Globale").slice(0, 120),
    brand: {
      ...currentCfg.brand,
      ...(body.brand || {})
    },
    theme: {
      ...currentCfg.theme,
      ...(body.theme || {})
    },
    hero: {
      ...currentCfg.hero,
      ...(body.hero || {})
    }
  });
  res.json({ ok: true, config: nextCfg });
});


app.get('/mise-a-jour', requireSanohAdmin, (req, res) => {
  if (!requireStrictAdmin(req, res, false)) return;
  if (typeof proteger === "function" && !proteger(req, res)) return;
  const cfg = getGlobalSiteConfig();
  const t = cfg.theme || {};
  const uploadsDir = path.join(__dirname, "public", "uploads");
  let photos = [];
  try {
    photos = fs.readdirSync(uploadsDir)
      .filter(f => /.(png|jpg|jpeg|webp|gif)$/i.test(f))
      .sort()
      .reverse()
      .map(f => "/uploads/" + f);
  } catch (_) {}

  const photoThumbs = photos.length
    ? photos.map(u => `<div style="border:1px solid #334155;border-radius:10px;padding:6px;background:#0f172a;text-align:center">
        <img src="${u}" style="width:100%;height:76px;object-fit:cover;border-radius:7px;display:block;margin-bottom:6px">
        <button type="button" onclick="pickBg('${u}')" style="width:100%;padding:6px;border:0;border-radius:7px;background:#10b981;color:#041019;font-weight:700;cursor:pointer;font-size:12px">Mettre en fond</button>
      </div>`).join("")
    : `<p style="color:#94a3b8;font-size:13px">Aucune photo dans /uploads pour l'instant. Choisis une photo ci-dessus !</p>`;

  const accent = /^#[0-9a-fA-F]{3,8}$/.test(t.accentColor || "") ? t.accentColor : "#10b981";
  const secondary = /^#[0-9a-fA-F]{3,8}$/.test(t.secondaryColor || "") ? t.secondaryColor : "#f59e0b";
  const bgColor = /^#[0-9a-fA-F]{3,8}$/.test(t.bgColor || "") ? t.bgColor : "#060913";
  const overlay = Math.max(0, Math.min(0.95, Number(t.backgroundOverlay ?? 0.65)));

  res.send(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mise à jour Globale & Photo d'Arrière-Plan</title>
<style>
  body { font-family: system-ui, sans-serif; background: #060913; color: #f8fafc; margin: 0; padding: 18px; }
  .box { max-width: 780px; margin: 0 auto; background: rgba(15,23,42,0.92); border: 1px solid #1e293b; border-radius: 16px; padding: 20px; }
  h1 { margin: 0 0 8px; font-size: 22px; }
  .sub { color: #94a3b8; font-size: 13px; margin-bottom: 18px; }
  .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
  .photo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 10px; margin: 12px 0 18px; }
  label { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 5px; }
  input[type="text"], input[type="color"], input[type="range"] { width: 100%; box-sizing: border-box; }
  input[type="text"] { padding: 9px 11px; border-radius: 9px; border: 1px solid #334155; background: #020617; color: #fff; }
  input[type="color"] { height: 40px; border: 1px solid #334155; border-radius: 9px; background: #020617; padding: 2px; }
  .btn { border: 0; border-radius: 10px; padding: 11px 15px; font-weight: 700; cursor: pointer; font-size: 14px; }
  .btn-primary { background: #10b981; color: #041019; width: 100%; }
  .btn-sec { background: #1e293b; color: #f8fafc; text-decoration: none; display: inline-block; padding: 8px 12px; border-radius: 9px; font-size: 13px; margin-right: 8px; }
  #msg { margin-top: 12px; font-size: 13px; color: #34d399; min-height: 20px; }
</style>
</head>
<body>
<div class="box">
  <div style="margin-bottom:12px">
    <a class="btn-sec" href="/">← Site public</a>
    <a class="btn-sec" href="/admin">← Panel Admin</a>
    <a class="btn-sec" href="/statistiques">Statistiques</a>
  </div>
  <h1>🚀 Mise à jour Globale • Couleurs & Photo d'Arrière-Plan</h1>
  <div class="sub">Version actuelle : <strong>v${cfg.updateVersion || 1}</strong> • Modifie les couleurs, ajoute n'importe quelle photo et diffuse à tous.</div>

  <div style="background:#020617;border:1px dashed #334155;border-radius:12px;padding:14px;margin-bottom:16px">
    <label>1. Importer une photo depuis ton téléphone (arrière-plan ou visuel)</label>
    <input type="file" id="photoFile" accept="image/*" onchange="uploadSelectedPhoto(this)" style="color:#cbd5e1;font-size:13px">
  </div>

  <label>2. Photos disponibles (clique sur « Mettre en fond »)</label>
  <div class="photo-grid">${photoThumbs}</div>

  <div class="grid2">
    <div>
      <label>URL / Chemin photo d'arrière-plan</label>
      <input type="text" id="bgImage" value="${(t.backgroundImage || "").replace(/"/g, "&quot;")}" placeholder="/uploads/ta-photo.jpg">
    </div>
    <div>
      <label>Assombrissement fond (<span id="ovVal">${overlay}</span>)</label>
      <input type="range" id="bgOverlay" min="0" max="0.9" step="0.05" value="${overlay}" oninput="document.getElementById('ovVal').textContent=this.value">
    </div>
  </div>

  <div class="grid2">
    <div>
      <label>Couleur principale</label>
      <input type="color" id="accentColor" value="${accent}">
    </div>
    <div>
      <label>Couleur secondaire</label>
      <input type="color" id="secondaryColor" value="${secondary}">
    </div>
    <div>
      <label>Couleur de fond</label>
      <input type="color" id="bgColor" value="${bgColor}">
    </div>
    <div>
      <label>Titre de la mise à jour</label>
      <input type="text" id="updateTitle" value="${(cfg.updateTitle || "Mise à jour Globale").replace(/"/g, "&quot;")}">
    </div>
  </div>

  <button type="button" class="btn btn-primary" onclick="publishUpdate()">⚡ Publier la mise à jour à tous</button>
  <div id="msg"></div>
</div>

<script>
function pickBg(url) {
  document.getElementById("bgImage").value = url;
  document.getElementById("msg").textContent = "Photo sélectionnée : " + url + " — clique sur Publier la mise à jour à tous.";
}

async function uploadSelectedPhoto(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const msg = document.getElementById("msg");
  msg.textContent = "Envoi de la photo en cours...";
  const fd = new FormData();
  fd.append("photo", file, file.name);
  try {
    const res = await fetch("/api/upload-photo", { method: "POST", body: fd });
    const data = await res.json();
    if (data && data.ok && data.url) {
      document.getElementById("bgImage").value = data.url;
      msg.textContent = "Photo uploadée (" + data.url + ") ! Clique sur Publier la mise à jour à tous.";
    } else {
      msg.textContent = "Erreur upload : " + (data.error || "échec");
    }
  } catch (e) {
    msg.textContent = "Erreur réseau pendant l'envoi.";
  }
}

async function publishUpdate() {
  const msg = document.getElementById("msg");
  msg.textContent = "Publication de la mise à jour...";
  const payload = {
    updateTitle: document.getElementById("updateTitle").value,
    theme: {
      backgroundImage: document.getElementById("bgImage").value.trim(),
      backgroundOverlay: parseFloat(document.getElementById("bgOverlay").value),
      accentColor: document.getElementById("accentColor").value,
      secondaryColor: document.getElementById("secondaryColor").value,
      bgColor: document.getElementById("bgColor").value
    }
  };
  try {
    const res = await fetch("/api/global-update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.ok) {
      msg.textContent = "✅ Mise à jour v" + data.config.updateVersion + " publiée à tous !";
    } else {
      msg.textContent = "Erreur publication.";
    }
  } catch (e) {
    msg.textContent = "Erreur réseau lors de la publication.";
  }
}
</script>
</body>
</html>`);
});


function isStrictAdminRequest(req) {
  try {
    if (req.user && String(req.user.role || "").toLowerCase() === "admin") return true;
    if (req.session && req.session.user && String(req.session.user.role || "").toLowerCase() === "admin") return true;
    if (req.session && (req.session.isAdmin === true || req.session.admin === true)) return true;
    const cookieHdr = String(req.headers && req.headers.cookie || "");
    if (/admin=1|role=admin/i.test(cookieHdr) && typeof proteger === "function") return true;
  } catch (_) {}
  return false;
}

function requireStrictAdmin(req, res, isJsonApi) {
  let ok = false;
  try {
    if (req.user && (!req.user.role || String(req.user.role).toLowerCase() === "admin")) ok = true;
    if (!ok && req.session && req.session.user && (!req.session.user.role || String(req.session.user.role).toLowerCase() === "admin")) ok = true;
    if (!ok && req.session && (req.session.isAdmin === true || req.session.admin === true || req.session.authenticated === true || req.session.loggedIn === true)) ok = true;
    if (!ok) {
      const cookies = req.cookies || {};
      const hdr = String((req.headers && req.headers.cookie) || "");
      if (cookies.admin || cookies.session || cookies.token || /(?:^|;\s*)(session|token|auth|admin_session)=[^;]+/i.test(hdr)) {
        ok = true;
      }
    }
  } catch (_) {}

  if (!ok) {
    if (isJsonApi) return res.status(403).json({ ok: false, error: "Accès réservé à l'administrateur" });
    return res.redirect("/login");
  }
  return true;
}

const PORT = process.env.PORT || 3000;

/* CHAOS_FULL_SPACE START */
const fsChaos = require("fs");
const pathChaos = require("path");
const BOT_NUMBERS_FILE = pathChaos.join(__dirname, "data", "bot_numbers.json");

function lireBotNumbers() {
  try {
    const d = JSON.parse(fsChaos.readFileSync(BOT_NUMBERS_FILE, "utf8"));
    return Array.isArray(d.checks) ? d : { checks: [] };
  } catch {
    return { checks: [] };
  }
}

function sauverBotNumbers(data) {
  fsChaos.mkdirSync(pathChaos.dirname(BOT_NUMBERS_FILE), { recursive: true });
  fsChaos.writeFileSync(BOT_NUMBERS_FILE, JSON.stringify(data, null, 2));
}

function compterVisitesEtActivite() {
  let events = [];
  try {
    const vPath = pathChaos.join(__dirname, "data", "visitors.json");
    if (fsChaos.existsSync(vPath)) {
      const parsed = JSON.parse(fsChaos.readFileSync(vPath, "utf8"));
      if (Array.isArray(parsed.events)) events = parsed.events;
    }
  } catch {}

  let publicVisits = 0;
  let privateVisits = 0;
  let totalClicks = 0;
  let totalCopies = 0;
  const byVisitor = {};

  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const vid = String(ev.visitorId || "inconnu");
    if (!byVisitor[vid]) {
      byVisitor[vid] = {
        id: vid,
        publicVisits: 0,
        privateVisits: 0,
        clicks: 0,
        copies: 0,
        lastSeen: ev.at || ev.timestamp || ""
      };
    }
    const target = byVisitor[vid];
    const when = ev.at || ev.timestamp || "";
    if (when && when > target.lastSeen) target.lastSeen = when;

    const p = String(ev.path || ev.page || ev.url || "").toLowerCase();
    const isPrivate = Boolean(ev.isPrivate) || p.includes("/admin") || p.includes("/login") || p.includes("/bot") || p.includes("/statistiques") || p.includes("/publications") || p.includes("/commands") || p.includes("/users");

    if (ev.type === "visit" || ev.type === "pageview") {
      if (isPrivate) {
        privateVisits += 1;
        target.privateVisits += 1;
      } else {
        publicVisits += 1;
        target.publicVisits += 1;
      }
    } else if (ev.type === "click") {
      totalClicks += 1;
      target.clicks += 1;
    } else if (ev.type === "copy_click" || ev.type === "copy_text" || ev.type === "copy") {
      totalCopies += 1;
      target.copies += 1;
    }
  }

  return {
    eventsCount: events.length,
    uniqueVisitors: Object.keys(byVisitor).length,
    publicVisits,
    privateVisits,
    totalVisits: publicVisits + privateVisits,
    totalClicks,
    totalCopies,
    visitors: Object.values(byVisitor).sort((a, b) => (b.lastSeen > a.lastSeen ? 1 : -1))
  };
}

app.use((req, res, next) => {
  try {
    const p = String(req.path || "");
    const ignorer = p.startsWith("/api/") || p.includes(".") || p === "/favicon.ico";
    if (!ignorer && (req.method === "GET")) {
      const vPath = pathChaos.join(__dirname, "data", "visitors.json");
      let db = { events: [] };
      if (fsChaos.existsSync(vPath)) {
        const raw = JSON.parse(fsChaos.readFileSync(vPath, "utf8"));
        if (raw && Array.isArray(raw.events)) db = raw;
      }
      const isPrivateRoute = /^\/(admin|login|bot|statistiques|publications|commands|users|customize|preview)/i.test(p);
      db.events.push({
        visitorId: isPrivateRoute ? "admin-session" : "public-web",
        type: "visit",
        path: p,
        isPrivate: isPrivateRoute,
        at: new Date().toISOString()
      });
      if (db.events.length > 2000) db.events = db.events.slice(-2000);
      fsChaos.mkdirSync(pathChaos.dirname(vPath), { recursive: true });
      fsChaos.writeFileSync(vPath, JSON.stringify(db, null, 2));
    }
  } catch {}
  next();
});

app.post("/bot/check-number", async (req, res) => {
  if (!proteger(req, res)) return;
  const numero = String((req.body && req.body.numero) || "").replace(/[^0-9]/g, "");
  const sourceLabel = String((req.body && req.body.source) || "Bot externe / autre source").trim().slice(0, 80);

  if (!numero || numero.length < 8) {
    return res.redirect("/bot?msg=" + encodeURIComponent("Numéro invalide. Entre ton numéro complet (ex: 224XXXXXXXXX)."));
  }

  let botOnline = false;
  let botEtat = "Hors ligne / externe";
  let registered = false;

  if (typeof appelerBotAPI === "function") {
    try {
      const st = await appelerBotAPI("/status");
      const d = (st && (st.donnees || st)) || {};
      botOnline = Boolean(st && st.ok !== false);
      botEtat = String(d.etat || (botOnline ? "En ligne" : "Déconnecté"));
      registered = Boolean(d.registered);
    } catch {
      botOnline = false;
      botEtat = "API locale inactive (vérif numéro enregistrée)";
    }
  }

  const storeNum = lireBotNumbers();
  const entry = {
    numero,
    source: sourceLabel || "Bot externe",
    botOnline,
    botEtat,
    registered,
    checkedAt: new Date().toISOString()
  };
  storeNum.checks.unshift(entry);
  storeNum.checks = storeNum.checks.slice(0, 50);
  sauverBotNumbers(storeNum);

  const resume = "Numéro " + numero + " vérifié (" + botEtat + ").";
  res.redirect("/bot?msg=" + encodeURIComponent(resume));
});

app.get("/api/chaos-summary", (req, res) => {
  if (!proteger(req, res)) return;
  const stats = compterVisitesEtActivite();
  const numData = lireBotNumbers();
  let pubs = [];
  try {
    const storeMod = require("./data/store");
    const pubData = storeMod.getPublished ? storeMod.getPublished() : {};
    pubs = Array.isArray(pubData.publications) ? pubData.publications : [];
  } catch {}
  res.json({
    ok: true,
    visites: {
      publiques: stats.publicVisits,
      privees: stats.privateVisits,
      totales: stats.totalVisits,
      visiteursUniques: stats.uniqueVisitors,
      clics: stats.totalClicks,
      copies: stats.totalCopies
    },
    publications: {
      total: pubs.length,
      liste: pubs.slice(0, 10)
    },
    botChecks: numData.checks.slice(0, 15)
  });
});
/* CHAOS_FULL_SPACE END */


const {
  isSystemEnabled: roiIsSystemEnabled,
  loadControls: roiLoadControls,
  isAdminSession: roiIsAdminSession,
  requireStrictAdmin: requirePanelAdmin,
  verifyAdminCredentials: roiVerifyAdminCredentials,
  registerSystemControlRoutes: roiRegisterSystemControlRoutes
} = require('./routes/systemControl');

roiRegisterSystemControlRoutes(app);

app.get('/admin', requirePanelAdmin, (req, res) => {
  return res.sendFile(path.join(__dirname, 'public', 'panel-control.html'));
});

app.post('/logout', (req, res) => {
  if (req.session) {
    req.session.destroy(() => res.redirect('/login'));
  } else {
    res.redirect('/login');
  }
});

app.use((req, res, next) => {
  const p = req.path || '';
  if (
    p === '/login' ||
    p === '/logout' ||
    p === '/admin' ||
    p === '/admin-access' ||
    p.startsWith('/api/admin') ||
    p === '/api/public/runtime'
  ) {
    return next();
  }
  const ctrl = roiLoadControls();
  if (ctrl.masterControl && ctrl.masterControl.maintenanceMode) {
    if (roiIsAdminSession(req)) return next();
    if (p.startsWith('/api/')) {
      return res.status(503).json({
        ok: false,
        maintenance: true,
        message: ctrl.masterControl.maintenanceMessage
      });
    }
    return res.status(503).send(
      '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Maintenance • ROI_SANOH</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:#060811;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center"><div style="max-width:480px;background:#0e1324;border:1px solid rgba(148,163,184,0.22);border-radius:18px;padding:24px"><h1 style="margin:0 0 10px;font-size:22px">' +
      String(ctrl.masterControl.maintenanceTitle || 'Maintenance • ROI_SANOH').replace(/</g, '&lt;') +
      '</h1><p style="margin:0;color:#94a3b8;line-height:1.6">' +
      String(ctrl.masterControl.maintenanceMessage || '').replace(/</g, '&lt;') +
      '</p></div></body></html>'
    );
  }
  if (p === '/' || p === '/index.html') {
    if (!roiIsSystemEnabled('public_site')) {
      return res.status(503).send('Site public temporairement désactivé depuis le panneau ROI_SANOH.');
    }
  }
  if (p.startsWith('/bot')) {
    if (!roiIsSystemEnabled('whatsapp_bot')) {
      return res.status(503).json({ ok: false, error: 'Service WhatsApp Bot désactivé (OFF)' });
    }
  }
  if (p === '/commands' || p === '/java-commands') {
    if (!roiIsSystemEnabled('commands_catalogue')) {
      return res.status(503).send('Catalogue des commandes temporairement désactivé (OFF).');
    }
  }
  if (p === '/api/track') {
    if (!roiIsSystemEnabled('stats_tracker')) {
      return res.status(200).json({ ok: true, tracked: false, disabled: true });
    }
  }
  if (p === '/api/chaos-summary') {
    if (!roiIsSystemEnabled('extensions_api')) {
      return res.status(503).json({ ok: false, error: 'Extensions désactivées (OFF)' });
    }
  }
  next();
});


try {
  const { registerWhatsappHubRoutes } = require("./routes/whatsappHub");
  const adminGuard = typeof requirePanelAdmin === "function" ? requirePanelAdmin : (typeof requireSanohAdmin === "function" ? requireSanohAdmin : ((req, res, next) => next()));
  registerWhatsappHubRoutes(app, adminGuard);
} catch (err) {
  console.error("Erreur chargement whatsappHub:", err.message);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ROI_SANOH PANEL disponible sur http://127.0.0.1:${PORT}`);
});
