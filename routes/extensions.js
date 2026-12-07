const fs = require('fs');
const path = require('path');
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
  return `<nav class="nav-bar">${items.map(([href, label, key]) =>
    `<a class="nav-link ${active === key ? 'active' : ''}" href="${href}">${label}</a>`
  ).join('')}</nav>`;
}

function registerExtensionRoutes(app, proteger, options = {}) {
  const { appelerBotAPI, publierGitHub } = options;

  app.post('/publish', async (req, res) => {
    if (!proteger(req, res)) return;
    try {
      const published = store.publishDraft();
      let gitInfo = '';
      if (req.body.syncGit === '1' && typeof publierGitHub === 'function') {
        try {
          await publierGitHub(['contenus.json']);
          gitInfo = ' + synchronisé sur GitHub';
        } catch (err) {
          gitInfo = ' (publié en local ; GitHub non poussé : ' + err.message + ')';
        }
      }
      const redirectTo = String(req.body.redirectTo || '/admin');
      const sep = redirectTo.includes('?') ? '&' : '?';
      res.redirect(redirectTo + sep + 'msg=' + encodeURIComponent('Changements publiés en ligne avec succès' + gitInfo + ' !'));
    } catch (e) {
      res.status(500).send(page('Erreur de publication', `<div class="alert alert-warn">Erreur : ${echapperHTML(e.message)}</div>`));
    }
  });

  app.post('/discard', (req, res) => {
    if (!proteger(req, res)) return;
    store.discardDraft();
    res.redirect('/admin?msg=' + encodeURIComponent('Brouillon réinitialisé sur la version actuellement publiée.'));
  });

  app.get('/preview', (req, res) => {
    if (!proteger(req, res)) return;
    const draft = store.getDraft();
    const pending = store.hasUnpublishedChanges();
    const accent = /^#[0-9a-fA-F]{6}$/.test(draft.theme.accentColor) ? draft.theme.accentColor : '#9333ea';
    const accent2 = /^#[0-9a-fA-F]{6}$/.test(draft.theme.secondaryColor) ? draft.theme.secondaryColor : '#06b6d4';

    const navLinks = (draft.navigation || [])
      .filter(n => n && n.visible !== false)
      .map(n => `<a href="${echapperHTML(n.href || '#')}" style="color:#e2e8f0;text-decoration:none;font-size:13px;font-weight:600;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.05)">${echapperHTML(n.label)}</a>`)
      .join('');

    const sectionsHtml = (draft.sections || [])
      .filter(s => s && s.visible !== false)
      .map(s => `
        <article style="background:rgba(24,20,38,0.88);border:1px solid rgba(192,132,252,0.28);border-radius:16px;padding:20px;">
          <div style="font-size:28px">${echapperHTML(s.symbol || '✦')}</div>
          <h3 style="color:#f3e8ff;margin:8px 0 6px">${echapperHTML(s.title)}</h3>
          <p style="color:#cbd5e1;font-size:14px;line-height:1.6">${echapperHTML(s.description)}</p>
          <span style="display:inline-block;margin-top:12px;font-size:11px;padding:4px 10px;border-radius:999px;border:1px solid rgba(192,132,252,0.4);color:#e9d5ff">${echapperHTML(s.badge || 'ACTIF')}</span>
        </article>
      `).join('');

    res.send(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Prévisualisation • ${echapperHTML(draft.brand.name)}</title>
  <style>
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; background:${echapperHTML(draft.theme.bgColor || '#07060d')}; color:#f8fafc; }
    .preview-bar { position:sticky; top:0; z-index:50; background:rgba(15,23,42,0.96); backdrop-filter:blur(12px); border-bottom:1px solid rgba(148,163,184,0.25); padding:10px 14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; }
    .preview-btn { display:inline-block; padding:8px 14px; border-radius:9px; text-decoration:none; font-weight:700; font-size:13px; border:0; cursor:pointer; color:#fff; background:${accent}; }
    .preview-btn.sec { background:#334155; }
    .preview-btn.ok { background:#059669; }
    .hero { text-align:center; padding:68px 20px 48px; background:radial-gradient(circle at 50% 10%, ${accent}44, transparent 60%), radial-gradient(circle at 85% 20%, ${accent2}26, transparent 50%); }
    .grid { max-width:980px; margin:24px auto; padding:0 16px; display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:16px; }
    .box { max-width:860px; margin:32px auto; padding:24px; border-radius:18px; background:rgba(23,18,38,0.75); border:1px solid rgba(148,163,184,0.16); }
  </style>
</head>
<body>
  <div class="preview-bar">
    <div>
      <strong style="color:#f8fafc">👁️ MODE PRÉVISUALISATION (BROUILLON)</strong>
      <span style="margin-left:8px;font-size:12px;color:${pending ? '#fcd34d' : '#6ee7b7'}">${pending ? '• Modifications non encore publiées' : '• Identique à la version en ligne'}</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      <a class="preview-btn sec" href="/customize">✏️ Modifier</a>
      <a class="preview-btn sec" href="/admin">← Panel</a>
      <form method="POST" action="/publish" style="margin:0">
        <input type="hidden" name="redirectTo" value="/preview">
        <button class="preview-btn ok" type="submit">🚀 Publier maintenant</button>
      </form>
    </div>
  </div>

  <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;max-width:980px;margin:18px auto 0;padding:0 16px">
    <div style="font-weight:900;letter-spacing:2px;font-size:18px;color:#f3e8ff">${echapperHTML(draft.brand.name)}</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${navLinks}</div>
  </header>

  <section class="hero">
    <div style="display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid ${accent};color:#e9d5ff;font-size:12px;letter-spacing:1.5px">${echapperHTML(draft.hero.badge)}</div>
    <h1 style="font-size:clamp(28px,5vw,48px);margin:16px auto 12px;max-width:780px">${echapperHTML(draft.hero.title)}</h1>
    <p style="color:#cbd5e1;max-width:660px;margin:0 auto 22px;line-height:1.7">${echapperHTML(draft.hero.subtitle)}</p>
    ${draft.hero.bannerImage ? `<img src="${echapperHTML(draft.hero.bannerImage)}" alt="Bannière" style="max-width:760px;width:100%;max-height:280px;object-fit:cover;border-radius:16px;margin:0 auto 20px;display:block;border:1px solid rgba(255,255,255,0.15)">` : ''}
    <a href="${echapperHTML(draft.hero.ctaHref || '#categories')}" style="display:inline-block;padding:12px 22px;border-radius:12px;background:linear-gradient(135deg,${accent},${accent2});color:#fff;text-decoration:none;font-weight:700">${echapperHTML(draft.hero.ctaText || 'Explorer')}</a>
  </section>

  <section id="categories" class="grid">${sectionsHtml}</section>

  <section id="about" class="box">
    <h2 style="margin-top:0">${echapperHTML(draft.about.title)}</h2>
    <p style="color:#cbd5e1;line-height:1.75">${echapperHTML(draft.about.body)}</p>
    <p style="margin-top:12px;color:#c4b5fd;font-size:13px;font-weight:600">${echapperHTML(draft.about.highlight)}</p>
  </section>
</body>
</html>`);
  });

  app.get('/commands', (req, res) => {
    if (!proteger(req, res)) return;
    const catPath = path.join(__dirname, '..', 'catalogue', 'commandes.json');
    let contenu = navHTML('commands') + '<span class="top-badge">✦ CATALOGUE BOT</span><h1>🎛️ Commandes ROI_SANOH</h1>';

    try {
      const catalogue = JSON.parse(fs.readFileSync(catPath, 'utf8'));
      const categories = Array.isArray(catalogue.categories) ? catalogue.categories : [];
      if (categories.length === 0) {
        contenu += '<p>Aucune catégorie trouvée dans catalogue/commandes.json.</p>';
      }
      for (const categorie of categories) {
        const cmds = Array.isArray(categorie.commandes) ? categorie.commandes : [];
        contenu += `<section class="card" style="margin-top:14px"><h3>${echapperHTML(categorie.nom)} (${cmds.length})</h3>`;
        for (const cmd of cmds) {
          contenu += `<div style="background:rgba(10,13,24,0.85);padding:12px;margin-top:10px;border-radius:10px;border:1px solid rgba(148,163,184,0.12)">
            <strong style="color:#d8b4fe">.${echapperHTML(cmd.nom)}</strong>
            <p style="margin-top:4px">${echapperHTML(cmd.description)}</p>
            <p style="margin-top:4px;font-size:12px;color:#cbd5e1"><strong>Utilisation :</strong> ${echapperHTML(cmd.utilisation)}</p>
          </div>`;
        }
        contenu += '</section>';
      }
    } catch (e) {
      contenu += `<div class="alert alert-warn">Impossible de lire catalogue/commandes.json : ${echapperHTML(e.message)}</div>`;
    }

    res.send(page('Commandes', contenu));
  });

  app.get('/bot', async (req, res) => {
    if (!proteger(req, res)) return;
    let bodyHtml = navHTML('bot') + '<span class="top-badge">✦ CONNEXION BOT</span><h1>🛰️ WhatsApp Bot ROI_SANOH</h1>';

    if (typeof appelerBotAPI !== 'function') {
      bodyHtml += `
        <div class="alert alert-warn">API locale du bot non reliée sur ce serveur. Tu peux configurer l'URL de l'API du bot via <code>BOT_API_URL</code> dans <code>.env</code>.</div>
        <div class="card"><p>État : Mode autonome panel actif. Les commandes du catalogue restent consultables dans l'onglet Commandes.</p></div>
      `;
      return res.send(page('WhatsApp Bot', bodyHtml));
    }

    try {
      const resultat = await appelerBotAPI('/status');
      const d = resultat.donnees || {};
      bodyHtml += `
        <div class="grid">
          <div class="card"><h3>Bot</h3><div class="stat-num" style="font-size:18px">${echapperHTML(d.bot || 'ROI_SANOH')}</div></div>
          <div class="card"><h3>État</h3><div class="stat-num" style="font-size:18px">${echapperHTML(d.etat || 'Inconnu')}</div></div>
          <div class="card"><h3>Enregistré</h3><div class="stat-num" style="font-size:18px">${d.registered ? 'Oui' : 'Non'}</div></div>
        </div>
        <form method="POST" action="/bot/pair">
          <label>Numéro WhatsApp avec indicatif (ex : 224XXXXXXXXX)</label>
          <input name="numero" required pattern="224[0-9]{9}" maxlength="12" placeholder="224620000000">
          <button type="submit">🔗 Générer le code de jumelage</button>
        </form>
        ${d.code ? `<div class="alert" style="margin-top:14px">Code de jumelage : <strong>${echapperHTML(d.code)}</strong></div>` : ''}
      `;
    } catch {
      bodyHtml += '<div class="alert alert-warn">Bot indisponible pour le moment. Démarre le service bot ROI_SANOH pour actualiser l\'état.</div>';
    }

    res.send(page('WhatsApp Bot', bodyHtml));
  });

  app.post('/bot/pair', async (req, res) => {
    if (!proteger(req, res)) return;
    const numero = String(req.body.numero || '').replace(/\s+/g, '');
    if (!/^224[0-9]{9}$/.test(numero)) {
      return res.send(page('Erreur', navHTML('bot') + '<div class="alert alert-warn">Numéro invalide. Utilise le format 224XXXXXXXXX.</div><a class="btn btn-secondary" href="/bot">Retour</a>'));
    }
    if (typeof appelerBotAPI !== 'function') {
      return res.send(page('Bot', navHTML('bot') + '<div class="alert alert-warn">Aucune API de jumelage configurée.</div><a class="btn btn-secondary" href="/bot">Retour</a>'));
    }
    try {
      const resultat = await appelerBotAPI('/pair', {
        method: 'POST',
        body: JSON.stringify({ numero })
      });
      const message = resultat.donnees?.message || (resultat.ok ? 'Demande envoyée. Recharge dans quelques secondes.' : 'Échec de génération du code.');
      res.send(page('Jumelage WhatsApp', navHTML('bot') + `<div class="alert">${echapperHTML(message)}</div><a class="btn btn-secondary" href="/bot">Retour</a>`));
    } catch {
      res.send(page('Erreur', navHTML('bot') + '<div class="alert alert-warn">Impossible de contacter le bot.</div><a class="btn btn-secondary" href="/bot">Retour</a>'));
    }
  });

  app.get('/users', (req, res) => {
    if (!proteger(req, res)) return;
    const adminEmail = process.env.ADMIN_EMAIL || 'Non défini dans .env';
    const hasPassword = Boolean(process.env.ADMIN_PASSWORD_HASH);
    res.send(page('Utilisateurs & Sécurité', `
      ${navHTML('users')}
      <span class="top-badge">✦ CONTRÔLE D'ACCÈS</span>
      <h1>🛡️ Utilisateurs &amp; Sécurité</h1>
      <p>Gestion de l'accès administrateur de <strong>ROI_SANOH PANEL</strong>.</p>
      <div class="grid">
        <div class="card">
          <h3>Administrateur principal</h3>
          <p>E-mail : <strong>${echapperHTML(adminEmail)}</strong></p>
          <span class="pill pill-ok">RÔLE : SUPER ADMIN</span>
        </div>
        <div class="card">
          <h3>Authentification</h3>
          <p>Session HTTPOnly active. ${hasPassword ? 'Mot de passe haché (bcrypt) activé.' : 'Connexion par e-mail admin active (ADMIN_PASSWORD_HASH optionnel).'}</p>
          <span class="pill ${hasPassword ? 'pill-ok' : 'pill-warn'}">${hasPassword ? 'DOUBLE VÉRIFICATION' : 'EMAIL ADMIN'}</span>
        </div>
      </div>
    `));
  });
}


/* CHAOS_BOT_JAVA_SPACE START */
app.get("/java-commands", (req, res) => {
  if (!proteger(req, res)) return;
  res.redirect("/commands");
});
/* CHAOS_BOT_JAVA_SPACE END */

module.exports = { registerExtensionRoutes };
