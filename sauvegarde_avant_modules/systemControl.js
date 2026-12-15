const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_PATH = path.join(__dirname, '..', 'data', 'system-controls.json');
const CONTENTS_PATH = path.join(__dirname, '..', 'public', 'contenus.json');
const CATALOGUE_PATH = path.join(__dirname, '..', 'catalogue', 'commandes.json');
const STATS_PATH = path.join(__dirname, '..', 'data', 'stats.json');
const VISITORS_PATH = path.join(__dirname, '..', 'data', 'visitors.json');
const BOT_NUMBERS_PATH = path.join(__dirname, '..', 'data', 'bot_numbers.json');

function defaultState() {
  return {
    meta: {
      platform: 'ROI_SANOH',
      brand: 'Roi Sanoh & Média+224',
      updatedAt: new Date().toISOString()
    },
    masterControl: {
      allServicesActive: true,
      maintenanceMode: false,
      maintenanceTitle: 'Maintenance en cours • ROI_SANOH',
      maintenanceMessage: 'La plateforme ROI_SANOH est temporairement en maintenance. Retour très prochainement.',
      allowAdminBypass: true
    },
    generalSettings: {
      siteName: 'ROI_SANOH',
      tagline: 'Roi Sanoh & Média+224',
      defaultLanguage: 'fr',
      timezone: 'Africa/Conakry',
      publicRegistrationEnabled: false,
      sessionMaxAgeHours: 24
    },
    systems: {
      public_site: { id: 'public_site', label: 'Site Public (index.html)', category: 'Plateforme', description: 'Accès général au site public ROI_SANOH.', enabled: true, includeInMasterToggle: true },
      top_banner: { id: 'top_banner', label: 'Barre supérieure & Bannière d\'annonce', category: 'Interface', description: 'Barre supérieure et annonces en haut du site.', enabled: true, includeInMasterToggle: true },
      sec_univers: { id: 'sec_univers', label: 'Section Univers (#sec-univers)', category: 'Sections Publiques', description: 'Section Univers sur la page d\'accueil.', enabled: true, includeInMasterToggle: true },
      sec_studio: { id: 'sec_studio', label: 'Section Studio & Citations (#sec-studio)', category: 'Sections Publiques', description: 'Studio interactif et citations.', enabled: true, includeInMasterToggle: true },
      sec_mots: { id: 'sec_mots', label: 'Section Mots (#sec-mots)', category: 'Sections Publiques', description: 'Liste des mots et inspirations.', enabled: true, includeInMasterToggle: true },
      sec_assistant: { id: 'sec_assistant', label: 'Assistant & Chat (#sec-assistant + #roi-chat-box)', category: 'Sections Publiques', description: 'Assistant interactif et chat supérieur accessibles sur le site.', enabled: true, includeInMasterToggle: true },
      whatsapp_bot: { id: 'whatsapp_bot', label: 'WhatsApp Bot & Jumelage (/bot, /bot/pair, /bot/check-number)', category: 'Services', description: 'État, jumelage et vérification des numéros bot.', enabled: true, includeInMasterToggle: true },
      commands_catalogue: { id: 'commands_catalogue', label: 'Catalogue des Commandes (/commands, /java-commands)', category: 'Services', description: 'Catalogue des commandes du bot.', enabled: true, includeInMasterToggle: true },
      publications_system: { id: 'publications_system', label: 'Publications, Contenus & Brouillons (/publish, /discard, /preview, /customize)', category: 'Contenus', description: 'Gestion des contenus, catégories et publications.', enabled: true, includeInMasterToggle: true },
      visual_theme_updater: { id: 'visual_theme_updater', label: 'Thème & Mise à jour Photo (/mise-a-jour, /api/global-update, /api/upload-photo)', category: 'Interface', description: 'Couleurs, arrière-plan et téléversement photo.', enabled: true, includeInMasterToggle: true },
      stats_tracker: { id: 'stats_tracker', label: 'Statistiques & Suivi Visiteurs (/api/track, /statistiques)', category: 'Analytique', description: 'Suivi des visites, clics et statistiques.', enabled: true, includeInMasterToggle: true },
      extensions_api: { id: 'extensions_api', label: 'Extensions & Résumé Système (/api/chaos-summary)', category: 'Services', description: 'Routes d\'extension et résumé système.', enabled: true, includeInMasterToggle: true },
      voice_assistant: { id: 'voice_assistant', label: 'Assistant Vocal & Navigation Guidée', category: 'Interface', description: 'Navigation vocale et assistance audio sur le site.', enabled: true, includeInMasterToggle: true },
      morning_image_studio: { id: 'morning_image_studio', label: 'Studio IA & Image du Matin (Canvas / PNG)', category: 'Contenus', description: 'Génération d\x27images matinales, idées et publication.', enabled: true, includeInMasterToggle: true },
      ai_assistant_qa: { id: 'ai_assistant_qa', label: 'Assistant IA & Questions/Réponses', category: 'Services', description: 'Réponses et génération assistée par IA.', enabled: true, includeInMasterToggle: true },
      social_hub_media224: { id: 'social_hub_media224', label: 'Média+224, TikTok, Snapchat & WhatsApp', category: 'Réseaux', description: 'Liens directs, diffusions et canaux Média+224.', enabled: true, includeInMasterToggle: true },
      notifications_center: { id: 'notifications_center', label: 'Centre de Notifications & Alertes', category: 'Communication', description: 'Diffusion et gestion des notifications actives.', enabled: true, includeInMasterToggle: true },
      users_permissions: { id: 'users_permissions', label: 'Utilisateurs & Rôles d\x27Administration', category: 'Sécurité', description: 'Gestion des comptes et statuts administrateurs.', enabled: true, includeInMasterToggle: true },
      session_auth_guard: { id: 'session_auth_guard', label: 'Sécurité Session & Contrôle d\x27Accès', category: 'Sécurité', description: 'Authentification admin, sessions et garde d\x27accès.', enabled: true, includeInMasterToggle: false },
      sync_bridge_ghpages: { id: 'sync_bridge_ghpages', label: 'Pont de Synchronisation GitHub Pages (sync-bridge)', category: 'Synchronisation', description: 'Synchronisation des états publiés vers le site statique.', enabled: true, includeInMasterToggle: true },
      device_telemetry_monitor: { id: 'device_telemetry_monitor', label: 'Télémétrie Appareil, Batterie & Réseau', category: 'Système', description: 'État batterie, connexion réseau et diagnostic terminal.', enabled: true, includeInMasterToggle: true }
    },
    categories: [
      { id: 'general', name: 'Général', active: true },
      { id: 'univers', name: 'Univers & Studio', active: true },
      { id: 'mots', name: 'Mots & Citations', active: true },
      { id: 'bot', name: 'WhatsApp Bot & Commandes', active: true },
      { id: 'media', name: 'Média+224 & Annonces', active: true }
    ],
    publications: [],
    notifications: [],
    users: [
      {
        id: 'super-admin-1',
        name: 'Roi Sanoh',
        role: 'SUPER_ADMIN',
        status: 'active',
        note: 'Compte administrateur principal ROI_SANOH'
      }
    ]
  };
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw || !raw.trim()) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpFile = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, filePath);
}

function loadControls() {
  const base = defaultState();
  const saved = readJsonSafe(DEFAULT_PATH, {});
  const mergedSystems = { ...base.systems };
  if (saved && typeof saved.systems === 'object') {
    for (const [key, val] of Object.entries(saved.systems)) {
      if (mergedSystems[key]) {
        mergedSystems[key] = { ...mergedSystems[key], ...val, id: key };
      } else if (val && typeof val === 'object') {
        mergedSystems[key] = {
          id: key,
          label: val.label || key,
          category: val.category || 'Autres',
          description: val.description || '',
          enabled: val.enabled !== false,
          includeInMasterToggle: val.includeInMasterToggle !== false
        };
      }
    }
  }
  return {
    meta: { ...base.meta, ...(saved.meta || {}) },
    masterControl: { ...base.masterControl, ...(saved.masterControl || {}) },
    generalSettings: { ...base.generalSettings, ...(saved.generalSettings || {}) },
    systems: mergedSystems,
    categories: Array.isArray(saved.categories) && saved.categories.length ? saved.categories : base.categories,
    publications: Array.isArray(saved.publications) ? saved.publications : base.publications,
    notifications: Array.isArray(saved.notifications) ? saved.notifications : base.notifications,
    users: Array.isArray(saved.users) && saved.users.length ? saved.users : base.users
  };
}

function saveControls(state) {
  state.meta = {
    ...(state.meta || {}),
    platform: 'ROI_SANOH',
    updatedAt: new Date().toISOString()
  };
  writeJsonAtomic(DEFAULT_PATH, state);
  return state;
}

function isSystemEnabled(systemId) {
  const state = loadControls();
  if (state.masterControl.allServicesActive === false) {
    const sys = state.systems[systemId];
    if (sys && sys.includeInMasterToggle === false) {
      return sys.enabled !== false;
    }
    return false;
  }
  const sys = state.systems[systemId];
  return sys ? sys.enabled !== false : true;
}

function isAdminSession(req) {
  return Boolean(
    req &&
    req.session &&
    (req.session.isAdmin === true || req.session.admin === true || req.session.authenticated === true)
  );
}

function requireStrictAdmin(req, res, next) {
  if (isAdminSession(req)) return next();
  const wantsJson =
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
    req.path.startsWith('/api/');
  if (wantsJson) {
    return res.status(401).json({ ok: false, error: 'Authentification administrateur requise' });
  }
  return res.redirect('/login');
}

function verifyAdminCredentials(passwordInput) {
  const candidate = String(passwordInput || '');
  if (!candidate) return false;

  const envHash = String(process.env.ADMIN_PASSWORD_HASH || '').trim();
  const envPass = String(process.env.ADMIN_PASSWORD || process.env.PANEL_PASSWORD || '').trim();

  if (envHash) {
    try {
      const bcrypt = require('bcryptjs');
      return bcrypt.compareSync(candidate, envHash);
    } catch {
      return false;
    }
  }

  if (envPass) {
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  return false;
}

function getPublicRuntimeConfig() {
  const state = loadControls();
  const effectiveSystems = {};
  for (const [id, sys] of Object.entries(state.systems)) {
    effectiveSystems[id] = {
      id,
      label: sys.label,
      category: sys.category,
      enabled: isSystemEnabled(id)
    };
  }
  return {
    platform: 'ROI_SANOH',
    generalSettings: state.generalSettings,
    masterControl: {
      allServicesActive: state.masterControl.allServicesActive !== false,
      maintenanceMode: Boolean(state.masterControl.maintenanceMode),
      maintenanceTitle: state.masterControl.maintenanceTitle,
      maintenanceMessage: state.masterControl.maintenanceMessage
    },
    systems: effectiveSystems,
    categories: state.categories.filter(c => c.active !== false),
    notifications: state.notifications.filter(n => n.active !== false),
    publications: state.publications.filter(p => p.active !== false)
  };
}

function getDiagnosticsSummary() {
  const state = loadControls();
  const contents = readJsonSafe(CONTENTS_PATH, {});
  const catalogue = readJsonSafe(CATALOGUE_PATH, { categories: [] });
  const stats = readJsonSafe(STATS_PATH, { events: [] });
  const visitors = readJsonSafe(VISITORS_PATH, {});
  const botNumbers = readJsonSafe(BOT_NUMBERS_PATH, {});

  const totalSystems = Object.keys(state.systems).length;
  const activeSystems = Object.keys(state.systems).filter(id => isSystemEnabled(id)).length;
  const commandCategories = Array.isArray(catalogue.categories) ? catalogue.categories.length : 0;
  const totalCommands = Array.isArray(catalogue.categories)
    ? catalogue.categories.reduce((sum, c) => sum + (Array.isArray(c.commandes) ? c.commandes.length : 0), 0)
    : 0;

  return {
    platform: 'ROI_SANOH',
    totalSystems,
    activeSystems,
    offlineSystems: totalSystems - activeSystems,
    maintenanceMode: Boolean(state.masterControl.maintenanceMode),
    allServicesActive: state.masterControl.allServicesActive !== false,
    publicationsCount: state.publications.length,
    categoriesCount: state.categories.length,
    notificationsCount: state.notifications.length,
    usersCount: state.users.length,
    commandCategories,
    totalCommands,
    eventsCount: Array.isArray(stats.events) ? stats.events.length : 0,
    visitorsCount: typeof visitors === 'object' && visitors ? Object.keys(visitors).length : 0,
    botNumbersCount: typeof botNumbers === 'object' && botNumbers ? Object.keys(botNumbers).length : 0,
    hasContentsFile: Boolean(contents && Object.keys(contents).length > 0),
    updatedAt: state.meta.updatedAt
  };
}

function registerSystemControlRoutes(app) {
  
/* ROI_API_AUTH_ROUTES */
  app.get("/api/admin/session", (req, res) => {
    const authenticated = isAdminSession(req);
    return res.json({
      ok: true,
      authenticated,
      admin: authenticated ? {
        role: (req.session && req.session.role) || "admin",
        email: (req.session && req.session.adminEmail) || ""
      } : null
    });
  });

  app.post("/api/admin/login", express.json(), async (req, res) => {
    const password = String((req.body && (req.body.password || req.body.pass || req.body.secret)) || "");
    const emailInput = String((req.body && req.body.email) || "").trim().toLowerCase();
    const envEmail = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();

    if (envEmail && emailInput && emailInput !== envEmail) {
      return res.status(401).json({ ok: false, error: "Identifiants administrateur invalides" });
    }

    let valid = false;
    const envHash = String(process.env.ADMIN_PASSWORD_HASH || "").trim();
    if (envHash && password) {
      try {
        const bcrypt = require("bcryptjs");
        valid = await bcrypt.compare(password, envHash);
      } catch {
        valid = false;
      }
    }
    if (!valid && typeof verifyAdminCredentials === "function") {
      valid = verifyAdminCredentials(password);
    }

    if (!valid) {
      return res.status(401).json({ ok: false, error: "Mot de passe administrateur incorrect ou non configuré" });
    }

    if (req.session && typeof req.session.regenerate === "function") {
      req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ ok: false, error: "Erreur d'initialisation de session" });
        }
        req.session.isAdmin = true;
        req.session.admin = true;
        req.session.authenticated = true;
        req.session.role = "admin";
        if (emailInput) req.session.adminEmail = emailInput;
        return res.json({ ok: true, authenticated: true });
      });
    } else {
      if (req.session) {
        req.session.isAdmin = true;
        req.session.admin = true;
        req.session.authenticated = true;
        req.session.role = "admin";
      }
      return res.json({ ok: true, authenticated: true });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    if (req.session && typeof req.session.destroy === "function") {
      req.session.destroy(() => {
        res.clearCookie("connect.sid");
        return res.json({ ok: true, authenticated: false });
      });
    } else {
      res.clearCookie("connect.sid");
      return res.json({ ok: true, authenticated: false });
    }
  });

  app.get('/api/public/runtime', (req, res) => {
    res.json({ ok: true, data: getPublicRuntimeConfig() });
  });

  app.get('/api/admin/state', requireStrictAdmin, (req, res) => {
    const state = loadControls();
    res.json({
      ok: true,
      state,
      effective: getPublicRuntimeConfig().systems,
      diagnostics: getDiagnosticsSummary()
    });
  });

  app.post('/api/admin/master-toggle', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    if (typeof req.body?.allServicesActive === 'boolean') {
      state.masterControl.allServicesActive = req.body.allServicesActive;
    } else {
      state.masterControl.allServicesActive = !state.masterControl.allServicesActive;
    }
    if (typeof req.body?.maintenanceMode === 'boolean') {
      state.masterControl.maintenanceMode = req.body.maintenanceMode;
    }
    saveControls(state);
    res.json({
      ok: true,
      masterControl: state.masterControl,
      effective: getPublicRuntimeConfig().systems,
      diagnostics: getDiagnosticsSummary()
    });
  });

  app.post('/api/admin/maintenance', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    if (typeof req.body?.enabled === 'boolean') {
      state.masterControl.maintenanceMode = req.body.enabled;
    } else {
      state.masterControl.maintenanceMode = !state.masterControl.maintenanceMode;
    }
    if (typeof req.body?.maintenanceTitle === 'string' && req.body.maintenanceTitle.trim()) {
      state.masterControl.maintenanceTitle = req.body.maintenanceTitle.trim().slice(0, 140);
    }
    if (typeof req.body?.maintenanceMessage === 'string' && req.body.maintenanceMessage.trim()) {
      state.masterControl.maintenanceMessage = req.body.maintenanceMessage.trim().slice(0, 500);
    }
    saveControls(state);
    res.json({ ok: true, masterControl: state.masterControl });
  });

  app.post('/api/admin/systems/toggle', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const systemId = String(req.body?.systemId || '').trim();
    const state = loadControls();
    if (!systemId || !state.systems[systemId]) {
      return res.status(404).json({ ok: false, error: 'Système introuvable' });
    }
    if (typeof req.body?.enabled === 'boolean') {
      state.systems[systemId].enabled = req.body.enabled;
    } else {
      state.systems[systemId].enabled = !state.systems[systemId].enabled;
    }
    if (state.systems[systemId].enabled && state.masterControl.allServicesActive === false) {
      state.masterControl.allServicesActive = true;
    }
    saveControls(state);
    res.json({
      ok: true,
      system: state.systems[systemId],
      effectiveEnabled: isSystemEnabled(systemId),
      masterControl: state.masterControl,
      diagnostics: getDiagnosticsSummary()
    });
  });

  app.post('/api/admin/settings', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    const b = req.body || {};
    if (typeof b.siteName === 'string' && b.siteName.trim()) {
      state.generalSettings.siteName = b.siteName.trim().slice(0, 80);
    }
    if (typeof b.tagline === 'string') {
      state.generalSettings.tagline = b.tagline.trim().slice(0, 140);
    }
    if (typeof b.defaultLanguage === 'string' && b.defaultLanguage.trim()) {
      state.generalSettings.defaultLanguage = b.defaultLanguage.trim().slice(0, 12);
    }
    if (typeof b.timezone === 'string' && b.timezone.trim()) {
      state.generalSettings.timezone = b.timezone.trim().slice(0, 60);
    }
    if (typeof b.publicRegistrationEnabled === 'boolean') {
      state.generalSettings.publicRegistrationEnabled = b.publicRegistrationEnabled;
    }
    saveControls(state);
    res.json({ ok: true, generalSettings: state.generalSettings });
  });

  app.post('/api/admin/categories', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    const action = String(req.body?.action || 'add');
    if (action === 'toggle') {
      const cat = state.categories.find(c => c.id === req.body.id);
      if (!cat) return res.status(404).json({ ok: false, error: 'Catégorie introuvable' });
      cat.active = !cat.active;
      saveControls(state);
      return res.json({ ok: true, categories: state.categories });
    }
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ ok: false, error: 'Nom de catégorie requis' });
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);
    state.categories.push({ id, name: name.slice(0, 60), active: true });
    saveControls(state);
    res.json({ ok: true, categories: state.categories });
  });

  app.post('/api/admin/publications', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    const action = String(req.body?.action || 'create');
    if (action === 'toggle') {
      const pub = state.publications.find(p => p.id === req.body.id);
      if (!pub) return res.status(404).json({ ok: false, error: 'Publication introuvable' });
      pub.active = !pub.active;
      saveControls(state);
      return res.json({ ok: true, publications: state.publications });
    }
    const title = String(req.body?.title || '').trim();
    const body = String(req.body?.body || '').trim();
    const category = String(req.body?.category || 'Général').trim();
    if (!title || !body) {
      return res.status(400).json({ ok: false, error: 'Titre et contenu requis' });
    }
    state.publications.unshift({
      id: 'pub-' + Date.now().toString(36),
      title: title.slice(0, 140),
      body: body.slice(0, 2000),
      category: category.slice(0, 60),
      active: true,
      createdAt: new Date().toISOString()
    });
    saveControls(state);
    res.json({ ok: true, publications: state.publications });
  });

  app.post('/api/admin/notifications', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    const action = String(req.body?.action || 'add');
    if (action === 'toggle') {
      const n = state.notifications.find(item => item.id === req.body.id);
      if (!n) return res.status(404).json({ ok: false, error: 'Notification introuvable' });
      n.active = !n.active;
      saveControls(state);
      return res.json({ ok: true, notifications: state.notifications });
    }
    const title = String(req.body?.title || '').trim();
    const message = String(req.body?.message || '').trim();
    const type = ['info', 'success', 'warning'].includes(req.body?.type) ? req.body.type : 'info';
    if (!title && !message) {
      return res.status(400).json({ ok: false, error: 'Titre ou message requis' });
    }
    state.notifications.unshift({
      id: 'notif-' + Date.now().toString(36),
      title: (title || 'Annonce ROI_SANOH').slice(0, 120),
      message: (message || title).slice(0, 600),
      type,
      active: true,
      createdAt: new Date().toISOString()
    });
    saveControls(state);
    res.json({ ok: true, notifications: state.notifications });
  });

  app.post('/api/admin/users', express.json(), (req, res) => {
    if (!isAdminSession(req)) {
      return res.status(401).json({ ok: false, error: 'Authentification requise' });
    }
    const state = loadControls();
    const action = String(req.body?.action || 'add');
    if (action === 'toggle') {
      const u = state.users.find(item => item.id === req.body.id);
      if (!u) return res.status(404).json({ ok: false, error: 'Utilisateur introuvable' });
      u.status = u.status === 'active' ? 'suspended' : 'active';
      saveControls(state);
      return res.json({ ok: true, users: state.users });
    }
    const name = String(req.body?.name || '').trim();
    const role = String(req.body?.role || 'MODERATOR').trim().slice(0, 30);
    if (!name) return res.status(400).json({ ok: false, error: 'Nom requis' });
    state.users.push({
      id: 'usr-' + Date.now().toString(36),
      name: name.slice(0, 80),
      role,
      status: 'active',
      note: String(req.body?.note || '').trim().slice(0, 160)
    });
    saveControls(state);
    res.json({ ok: true, users: state.users });
  });
}

module.exports = {
  loadControls,
  saveControls,
  isSystemEnabled,
  isAdminSession,
  requireStrictAdmin,
  verifyAdminCredentials,
  getPublicRuntimeConfig,
  getDiagnosticsSummary,
  registerSystemControlRoutes
};
