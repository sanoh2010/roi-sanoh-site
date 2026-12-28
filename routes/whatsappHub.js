const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', 'data', 'whatsapp-hub.json');

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getVisitorId(req) {
  const fromHeader = String(req.headers['x-roi-visitor'] || req.body?.visitorId || '').trim();
  if (fromHeader) {
    return crypto.createHash('sha256').update(fromHeader).digest('hex').slice(0, 16);
  }
  const ip = String(req.ip || req.socket?.remoteAddress || 'unknown');
  const ua = String(req.headers['user-agent'] || '');
  return crypto.createHash('sha256').update(ip + '|' + ua).digest('hex').slice(0, 16);
}

function defaultHubData() {
  const day = todayKey();
  return {
    channelUrl: 'https://whatsapp.com/channel/0029Vb8LGM8JuyA7O0zugL2S',
    channelTitle: 'SITE OFFICIEL ROI SANOH',
    apiEndpoint: 'https://integration-immediate-dice-gap.trycloudflare.com/api/channel/analyze',
    paused: false,
    dailyChallenge: {
      title: 'Rendez-vous Quotidien ROI_SANOH',
      prompt: 'Passe chaque jour découvrir la publication ou analyser un lien de chaîne et partage dans tes groupes WhatsApp.',
      shareTemplate: 'Découvre le rendez-vous du jour sur ROI_SANOH : https://sanoh2010.github.io/roi-sanoh-site/index.html'
    },
    messages: {
      disabled: 'Cette fonctionnalité est momentanément désactivée par l’administrateur.',
      paused: 'Cette fonctionnalité est actuellement en pause. Revenez bientôt !',
      limitReached: 'Limite d’utilisation atteinte pour le moment. Réessayez plus tard.',
      welcome: 'Revenez chaque jour pour découvrir du nouveau contenu et partager avec vos groupes WhatsApp.'
    },
    limits: {
      dailyChannelAnalysesPerVisitor: 15,
      dailyGlobalAnalyses: 200,
      maxTotalUses: 0,
      maxClicks: 0
    },
    features: {
      channelAnalyzer: true,
      whatsappShareGenerator: true,
      botCommandsShowcase: true,
      whatsappIdeasBox: true,
      whatsappStatusCards: true,
      dailyReturnLoop: true
    },
    clicks: {
      analyzerRun: 0,
      whatsappShare: 0,
      officialChannelOpen: 0,
      botCommandCopy: 0,
      ideaSubmit: 0,
      statusCardCreate: 0,
      dailyCheckin: 0
    },
    usageStats: {
      totalAnalyses: 0,
      todayDate: day,
      todayAnalyses: 0,
      visitorIds: [],
      visitorDaily: {}
    },
    activityHistory: [],
    analyzedLinks: [],
    ideas: []
  };
}

function loadHubData() {
  const base = defaultHubData();
  try {
    if (!fs.existsSync(DATA_FILE)) return base;
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const day = todayKey();
    const prevDay = raw.usageStats?.todayDate || day;
    const isSameDay = prevDay === day;

    return {
      channelUrl: raw.channelUrl || base.channelUrl,
      channelTitle: raw.channelTitle || base.channelTitle,
      apiEndpoint: raw.apiEndpoint || base.apiEndpoint,
      paused: Boolean(raw.paused),
      dailyChallenge: {
        title: raw.dailyChallenge?.title || base.dailyChallenge.title,
        prompt: raw.dailyChallenge?.prompt || base.dailyChallenge.prompt,
        shareTemplate: raw.dailyChallenge?.shareTemplate || base.dailyChallenge.shareTemplate
      },
      messages: {
        disabled: raw.messages?.disabled || base.messages.disabled,
        paused: raw.messages?.paused || base.messages.paused,
        limitReached: raw.messages?.limitReached || base.messages.limitReached,
        welcome: raw.messages?.welcome || base.messages.welcome
      },
      limits: {
        dailyChannelAnalysesPerVisitor:
          typeof raw.limits?.dailyChannelAnalysesPerVisitor === 'number'
            ? raw.limits.dailyChannelAnalysesPerVisitor
            : base.limits.dailyChannelAnalysesPerVisitor,
        dailyGlobalAnalyses:
          typeof raw.limits?.dailyGlobalAnalyses === 'number'
            ? raw.limits.dailyGlobalAnalyses
            : base.limits.dailyGlobalAnalyses,
        maxTotalUses:
          typeof raw.limits?.maxTotalUses === 'number'
            ? raw.limits.maxTotalUses
            : base.limits.maxTotalUses,
        maxClicks:
          typeof raw.limits?.maxClicks === 'number'
            ? raw.limits.maxClicks
            : base.limits.maxClicks
      },
      features: {
        channelAnalyzer: raw.features?.channelAnalyzer !== false,
        whatsappShareGenerator: raw.features?.whatsappShareGenerator !== false,
        botCommandsShowcase: raw.features?.botCommandsShowcase !== false,
        whatsappIdeasBox: raw.features?.whatsappIdeasBox !== false,
        whatsappStatusCards: raw.features?.whatsappStatusCards !== false,
        dailyReturnLoop: raw.features?.dailyReturnLoop !== false
      },
      clicks: {
        analyzerRun: Number(raw.clicks?.analyzerRun || 0),
        whatsappShare: Number(raw.clicks?.whatsappShare || 0),
        officialChannelOpen: Number(raw.clicks?.officialChannelOpen || 0),
        botCommandCopy: Number(raw.clicks?.botCommandCopy || 0),
        ideaSubmit: Number(raw.clicks?.ideaSubmit || 0),
        statusCardCreate: Number(raw.clicks?.statusCardCreate || 0),
        dailyCheckin: Number(raw.clicks?.dailyCheckin || 0)
      },
      usageStats: {
        totalAnalyses: Number(raw.usageStats?.totalAnalyses || raw.analyzedLinks?.length || 0),
        todayDate: day,
        todayAnalyses: isSameDay ? Number(raw.usageStats?.todayAnalyses || 0) : 0,
        visitorIds: Array.isArray(raw.usageStats?.visitorIds) ? raw.usageStats.visitorIds.slice(-500) : [],
        visitorDaily: isSameDay && raw.usageStats?.visitorDaily && typeof raw.usageStats.visitorDaily === 'object'
          ? raw.usageStats.visitorDaily
          : {}
      },
      activityHistory: Array.isArray(raw.activityHistory) ? raw.activityHistory.slice(0, 150) : [],
      analyzedLinks: Array.isArray(raw.analyzedLinks) ? raw.analyzedLinks.slice(0, 100) : [],
      ideas: Array.isArray(raw.ideas) ? raw.ideas.slice(0, 150) : []
    };
  } catch (_) {
    return base;
  }
}

function saveHubData(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function recordHistory(d, type, detail, visitorId) {
  d.activityHistory.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    type,
    detail: String(detail || '').slice(0, 200),
    visitor: visitorId ? String(visitorId).slice(0, 8) : 'anon',
    at: new Date().toISOString()
  });
  d.activityHistory = d.activityHistory.slice(0, 150);
}

function trackVisitor(d, visitorId) {
  if (!visitorId) return;
  if (!d.usageStats.visitorIds.includes(visitorId)) {
    d.usageStats.visitorIds.push(visitorId);
  }
}

function getTotalClicks(clicks) {
  return Object.values(clicks || {}).reduce((acc, v) => acc + Number(v || 0), 0);
}

function checkAvailability(d, featureKey, countAsUse, visitorId) {
  if (featureKey && d.features[featureKey] === false) {
    return { ok: false, status: 403, message: d.messages.disabled };
  }
  if (d.paused) {
    return { ok: false, status: 423, message: d.messages.paused };
  }
  if (countAsUse) {
    if (d.limits.maxTotalUses > 0 && d.usageStats.totalAnalyses >= d.limits.maxTotalUses) {
      return { ok: false, status: 429, message: d.messages.limitReached };
    }
    if (d.limits.dailyGlobalAnalyses > 0 && d.usageStats.todayAnalyses >= d.limits.dailyGlobalAnalyses) {
      return { ok: false, status: 429, message: d.messages.limitReached };
    }
    if (visitorId && d.limits.dailyChannelAnalysesPerVisitor > 0) {
      const vCount = Number(d.usageStats.visitorDaily[visitorId] || 0);
      if (vCount >= d.limits.dailyChannelAnalysesPerVisitor) {
        return { ok: false, status: 429, message: d.messages.limitReached };
      }
    }
  }
  return { ok: true };
}

function registerWhatsappHubRoutes(app, requireAdmin) {
  app.get('/api/whatsapp-hub/config', (req, res) => {
    const d = loadHubData();
    const vid = getVisitorId(req);
    const remainingForVisitor = d.limits.dailyChannelAnalysesPerVisitor > 0
      ? Math.max(0, d.limits.dailyChannelAnalysesPerVisitor - Number(d.usageStats.visitorDaily[vid] || 0))
      : null;

    res.json({
      ok: true,
      paused: d.paused,
      channelUrl: d.channelUrl,
      channelTitle: d.channelTitle,
      apiEndpoint: d.apiEndpoint,
      dailyChallenge: d.dailyChallenge,
      messages: d.messages,
      limits: d.limits,
      features: d.features,
      clicks: d.clicks,
      stats: {
        totalAnalyses: d.usageStats.totalAnalyses,
        todayAnalyses: d.usageStats.todayAnalyses,
        uniqueVisitors: d.usageStats.visitorIds.length,
        remainingForVisitor
      }
    });
  });

  app.post('/api/whatsapp-hub/click', (req, res) => {
    const action = String(req.body?.action || '').trim();
    const d = loadHubData();
    const vid = getVisitorId(req);
    trackVisitor(d, vid);

    if (d.paused) {
      return res.status(423).json({ ok: false, error: d.messages.paused });
    }
    if (d.limits.maxClicks > 0 && getTotalClicks(d.clicks) >= d.limits.maxClicks) {
      return res.status(429).json({ ok: false, error: d.messages.limitReached });
    }
    if (Object.prototype.hasOwnProperty.call(d.clicks, action)) {
      d.clicks[action] = Number(d.clicks[action] || 0) + 1;
      recordHistory(d, 'clic', `${action}`, vid);
      saveHubData(d);
    }
    res.json({ ok: true, clicks: d.clicks, uniqueVisitors: d.usageStats.visitorIds.length });
  });

  app.post('/api/whatsapp-hub/log-analysis', (req, res) => {
    const d = loadHubData();
    const vid = getVisitorId(req);
    trackVisitor(d, vid);

    const check = checkAvailability(d, 'channelAnalyzer', true, vid);
    if (!check.ok) {
      recordHistory(d, 'blocage-analyse', check.message, vid);
      saveHubData(d);
      return res.status(check.status).json({ ok: false, error: check.message });
    }

    const url = String(req.body?.url || '').trim();
    const result = req.body?.result || {};
    if (!url) return res.status(400).json({ ok: false, error: 'URL manquante.' });

    d.usageStats.totalAnalyses = Number(d.usageStats.totalAnalyses || 0) + 1;
    d.usageStats.todayAnalyses = Number(d.usageStats.todayAnalyses || 0) + 1;
    d.usageStats.visitorDaily[vid] = Number(d.usageStats.visitorDaily[vid] || 0) + 1;

    const entry = {
      id: Date.now().toString(36),
      url,
      name: String(result.name || 'Chaîne'),
      description: String(result.description || 'Non exposé publiquement'),
      subscribers: String(result.subscribers || 'Non exposé publiquement'),
      friendsCount: String(result.friendsCount || result.adminsCount || 'Non exposé publiquement'),
      analyzedAt: new Date().toISOString()
    };

    d.analyzedLinks.unshift(entry);
    d.analyzedLinks = d.analyzedLinks.slice(0, 100);
    recordHistory(d, 'analyse-chaine', `${entry.name} (${url})`, vid);
    saveHubData(d);

    const remainingForVisitor = d.limits.dailyChannelAnalysesPerVisitor > 0
      ? Math.max(0, d.limits.dailyChannelAnalysesPerVisitor - Number(d.usageStats.visitorDaily[vid] || 0))
      : null;

    res.json({
      ok: true,
      totalLogged: d.analyzedLinks.length,
      stats: {
        totalAnalyses: d.usageStats.totalAnalyses,
        todayAnalyses: d.usageStats.todayAnalyses,
        uniqueVisitors: d.usageStats.visitorIds.length,
        remainingForVisitor
      }
    });
  });

  app.post('/api/whatsapp-hub/ideas', (req, res) => {
    const d = loadHubData();
    const vid = getVisitorId(req);
    trackVisitor(d, vid);

    const check = checkAvailability(d, 'whatsappIdeasBox', false, vid);
    if (!check.ok) {
      return res.status(check.status).json({ ok: false, error: check.message });
    }

    const author = String(req.body?.author || 'Ami WhatsApp').trim().slice(0, 60);
    const category = String(req.body?.category || 'Motivation').trim().slice(0, 40);
    const message = String(req.body?.message || '').trim().slice(0, 500);
    if (!message) return res.status(400).json({ ok: false, error: 'Message vide.' });

    d.ideas.unshift({
      id: Date.now().toString(36),
      author,
      category,
      message,
      status: 'Nouveau',
      createdAt: new Date().toISOString()
    });
    d.ideas = d.ideas.slice(0, 150);
    recordHistory(d, 'idee-recue', `${author} [${category}]`, vid);
    saveHubData(d);
    res.json({ ok: true });
  });

  app.get('/api/admin/whatsapp-hub', requireAdmin, (req, res) => {
    const d = loadHubData();
    res.json({
      ok: true,
      data: {
        ...d,
        summary: {
          totalClicks: getTotalClicks(d.clicks),
          uniqueVisitors: d.usageStats.visitorIds.length,
          totalAnalyses: d.usageStats.totalAnalyses,
          todayAnalyses: d.usageStats.todayAnalyses
        }
      }
    });
  });

  app.post('/api/admin/whatsapp-hub/settings', requireAdmin, (req, res) => {
    const d = loadHubData();
    if (typeof req.body?.paused === 'boolean') {
      d.paused = req.body.paused;
    }
    if (req.body?.limits && typeof req.body.limits === 'object') {
      const keys = ['dailyChannelAnalysesPerVisitor', 'dailyGlobalAnalyses', 'maxTotalUses', 'maxClicks'];
      for (const k of keys) {
        if (typeof req.body.limits[k] !== 'undefined') {
          const val = Number(req.body.limits[k]);
          d.limits[k] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
        }
      }
    }
    if (req.body?.features && typeof req.body.features === 'object') {
      for (const k of Object.keys(d.features)) {
        if (typeof req.body.features[k] === 'boolean') {
          d.features[k] = req.body.features[k];
        }
      }
    }
    if (req.body?.dailyChallenge && typeof req.body.dailyChallenge === 'object') {
      if (typeof req.body.dailyChallenge.title === 'string' && req.body.dailyChallenge.title.trim()) {
        d.dailyChallenge.title = req.body.dailyChallenge.title.trim().slice(0, 140);
      }
      if (typeof req.body.dailyChallenge.prompt === 'string' && req.body.dailyChallenge.prompt.trim()) {
        d.dailyChallenge.prompt = req.body.dailyChallenge.prompt.trim().slice(0, 300);
      }
      if (typeof req.body.dailyChallenge.shareTemplate === 'string' && req.body.dailyChallenge.shareTemplate.trim()) {
        d.dailyChallenge.shareTemplate = req.body.dailyChallenge.shareTemplate.trim().slice(0, 400);
      }
    }
    if (req.body?.messages && typeof req.body.messages === 'object') {
      for (const mk of Object.keys(d.messages)) {
        if (typeof req.body.messages[mk] === 'string' && req.body.messages[mk].trim()) {
          d.messages[mk] = req.body.messages[mk].trim().slice(0, 300);
        }
      }
    }
    if (typeof req.body?.apiEndpoint === 'string' && req.body.apiEndpoint.trim()) {
      d.apiEndpoint = req.body.apiEndpoint.trim();
    }
    if (typeof req.body?.channelUrl === 'string' && req.body.channelUrl.trim()) {
      d.channelUrl = req.body.channelUrl.trim();
    }
    if (typeof req.body?.channelTitle === 'string' && req.body.channelTitle.trim()) {
      d.channelTitle = req.body.channelTitle.trim();
    }
    recordHistory(d, 'admin-reglages', 'Mise à jour des paramètres/limites/messages', 'admin');
    saveHubData(d);
    res.json({ ok: true, data: d });
  });

  app.post('/api/admin/whatsapp-hub/reset-clicks', requireAdmin, (req, res) => {
    const d = loadHubData();
    const target = String(req.body?.target || 'all');
    if (target === 'all' || target === 'clicks') {
      for (const k of Object.keys(d.clicks)) {
        d.clicks[k] = 0;
      }
    }
    if (target === 'all' || target === 'usage') {
      d.usageStats.totalAnalyses = 0;
      d.usageStats.todayAnalyses = 0;
      d.usageStats.visitorIds = [];
      d.usageStats.visitorDaily = {};
    }
    if (target === 'all' || target === 'history') {
      d.activityHistory = [];
    }
    recordHistory(d, 'admin-reset', `Réinitialisation (${target})`, 'admin');
    saveHubData(d);
    res.json({ ok: true, clicks: d.clicks, usageStats: d.usageStats, activityHistory: d.activityHistory });
  });

  app.post('/api/admin/whatsapp-hub/ideas/status', requireAdmin, (req, res) => {
    const d = loadHubData();
    const id = String(req.body?.id || '');
    const status = String(req.body?.status || 'Lu');
    d.ideas = d.ideas.map(item => (item.id === id ? { ...item, status } : item));
    saveHubData(d);
    res.json({ ok: true, ideas: d.ideas });
  });
}

module.exports = { registerWhatsappHubRoutes, loadHubData };
