const bcrypt = require('bcryptjs');
const { page, echapperHTML } = require('../config/theme');

const tentativesParIP = new Map();

function verifierLimiteConnexion(ip) {
  const maintenant = Date.now();
  const fenetreMs = 15 * 60 * 1000;
  const maxTentatives = 12;
  const entry = tentativesParIP.get(ip) || { count: 0, firstAt: maintenant };

  if (maintenant - entry.firstAt > fenetreMs) {
    tentativesParIP.set(ip, { count: 1, firstAt: maintenant });
    return { autorise: true, restant: maxTentatives - 1 };
  }

  if (entry.count >= maxTentatives) {
    return { autorise: false, restant: 0 };
  }

  entry.count += 1;
  tentativesParIP.set(ip, entry);
  return { autorise: true, restant: maxTentatives - entry.count };
}

function proteger(req, res) {
  if (!req.session || !req.session.isAdmin) {
    res.redirect('/login');
    return false;
  }
  return true;
}

function registerAuthRoutes(app) {
  app.get('/login', (req, res) => {
    if (req.session && req.session.isAdmin) {
      return res.redirect('/admin');
    }

    const erreur = req.query.err ? `<div class="alert alert-warn">${echapperHTML(req.query.err)}</div>` : '';
    const motDePasseRequis = Boolean(process.env.ADMIN_PASSWORD_HASH);

    res.send(page('Connexion Administrateur', `
      <span class="top-badge">✦ ACCÈS SÉCURISÉ • ROI_SANOH</span>
      <h1>⚡ ROI_SANOH PANEL</h1>
      <p>Connexion à l'espace d'administration de <strong>Roi Sanoh &amp; Média+224</strong>.</p>
      ${erreur}
      <form method="POST" action="/login">
        <label for="email">Adresse e-mail administrateur</label>
        <input id="email" type="email" name="email" placeholder="admin@exemple.com" autocomplete="email" required>
        ${motDePasseRequis ? `
          <label for="password">Mot de passe administrateur</label>
          <input id="password" type="password" name="password" placeholder="••••••••" autocomplete="current-password" required>
        ` : ''}
        <button type="submit">🔐 Accéder au tableau de bord</button>
      </form>
      <a class="btn btn-secondary" href="/">← Retour au site public</a>
    `));
  });

  app.post('/login', async (req, res) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const limite = verifierLimiteConnexion(ip);
    if (!limite.autorise) {
      return res.status(429).send(page('Trop de tentatives', `
        <div class="alert alert-warn">Trop de tentatives de connexion. Réessaie dans 15 minutes.</div>
        <a class="btn btn-secondary" href="/login">Retour</a>
      `));
    }

    const emailSaisi = String(req.body.email || '').trim().toLowerCase();
    const emailAdmin = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const hashAdmin = String(process.env.ADMIN_PASSWORD_HASH || '').trim();
    const mdpSaisi = String(req.body.password || '');

    if (!emailAdmin || !emailSaisi || emailSaisi !== emailAdmin) {
      return res.status(401).redirect('/login?err=' + encodeURIComponent('Adresse e-mail non autorisée.'));
    }

    if (hashAdmin) {
      const ok = await bcrypt.compare(mdpSaisi, hashAdmin);
      if (!ok) {
        return res.status(401).redirect('/login?err=' + encodeURIComponent('Mot de passe incorrect.'));
      }
    }

    req.session.regenerate(err => {
      if (err) {
        return res.status(500).send(page('Erreur', '<div class="alert alert-warn">Erreur d\'initialisation de session.</div>'));
      }
      req.session.isAdmin = true;
      req.session.adminEmail = emailAdmin;
      tentativesParIP.delete(ip);
      res.redirect('/admin');
    });
  });

  app.post('/logout', (req, res) => {
    req.session.destroy(() => {
      res.redirect('/login');
    });
  });
}

module.exports = { proteger, registerAuthRoutes };
