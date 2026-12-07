const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

const DRAFT_FILE = path.join(DATA_DIR, 'site-draft.json');
const PUBLISHED_FILE = path.join(DATA_DIR, 'site-published.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
const LEGACY_CONTENUS_FILE = path.join(PUBLIC_DIR, 'contenus.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function readJSON(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function getDefaultSiteConfig() {
  const existingPublications = readJSON(LEGACY_CONTENUS_FILE, []);
  return {
    updatedAt: new Date().toISOString(),
    brand: {
      name: 'ROI_SANOH',
      tagline: 'UNIVERS DIGITAL • OFFICIEL',
      creator: 'Roi Sanoh & Média+224',
      footerText: 'Site officiel • Présentation & actualités du projet'
    },
    theme: {
      accentColor: '#9333ea',
      secondaryColor: '#06b6d4',
      bgColor: '#07060d',
      cardBg: '#171226',
      enableGlow: true,
      enableAnimations: true
    },
    hero: {
      badge: 'UNIVERS DIGITAL • OFFICIEL',
      title: "Bienvenue dans l'univers ROI_SANOH",
      subtitle: 'Découvre un projet conçu autour de la motivation, des paroles fortes, de la richesse de la langue française et de créations exclusives.',
      ctaText: 'Découvrir les catégories',
      ctaHref: '#categories',
      bannerImage: ''
    },
    navigation: [
      { label: 'Accueil', href: '#top', visible: true },
      { label: 'Catégories', href: '#categories', visible: true },
      { label: 'À propos', href: '#about', visible: true },
      { label: 'Publications', href: '#publications', visible: true }
    ],
    sections: [
      {
        id: 'motivation',
        symbol: '⚡',
        title: 'Motivation',
        description: 'Des pensées positives, des messages de courage et des paroles pour avancer chaque jour.',
        badge: 'ACTIF',
        visible: true
      },
      {
        id: 'joker',
        symbol: '🎭',
        title: 'Parole de Joker',
        description: 'Des phrases directes, des réflexions et des paroles au caractère affirmé.',
        badge: 'ACTIF',
        visible: true
      },
      {
        id: 'francais',
        symbol: '📚',
        title: 'Français',
        description: 'Découvre des mots français, des expressions SMS et des mots courants utilisés dans les messages WhatsApp.',
        badge: 'ACTIF',
        visible: true
      }
    ],
    about: {
      title: 'À propos de ROI_SANOH',
      body: "ROI_SANOH est un projet numérique porté par Roi Sanoh & Média+224 qui rassemble plusieurs catégories de contenu dans un même univers. Cette plateforme évolue en continu pour offrir une expérience fluide et moderne.",
      highlight: 'Création & Direction : Roi Sanoh • Média+224'
    },
    publications: Array.isArray(existingPublications) ? existingPublications : []
  };
}

function getDefaultStats() {
  return {
    totalVisits: 0,
    totalClicks: 0,
    byDay: {},
    byPage: { '/': 0 },
    topLinks: {}
  };
}

function initStore() {
  const defaultSite = getDefaultSiteConfig();

  if (!fs.existsSync(PUBLISHED_FILE)) {
    writeJSON(PUBLISHED_FILE, defaultSite);
  }
  if (!fs.existsSync(DRAFT_FILE)) {
    const published = readJSON(PUBLISHED_FILE, defaultSite);
    writeJSON(DRAFT_FILE, published);
  }
  if (!fs.existsSync(LEGACY_CONTENUS_FILE)) {
    const published = readJSON(PUBLISHED_FILE, defaultSite);
    writeJSON(LEGACY_CONTENUS_FILE, published.publications || []);
  }
  if (!fs.existsSync(STATS_FILE)) {
    writeJSON(STATS_FILE, getDefaultStats());
  }
}

function getDraft() {
  initStore();
  const fallback = getDefaultSiteConfig();
  const current = readJSON(DRAFT_FILE, fallback);
  return {
    ...fallback,
    ...current,
    brand: { ...fallback.brand, ...(current.brand || {}) },
    theme: { ...fallback.theme, ...(current.theme || {}) },
    hero: { ...fallback.hero, ...(current.hero || {}) },
    about: { ...fallback.about, ...(current.about || {}) },
    navigation: Array.isArray(current.navigation) ? current.navigation : fallback.navigation,
    sections: Array.isArray(current.sections) ? current.sections : fallback.sections,
    publications: Array.isArray(current.publications) ? current.publications : fallback.publications
  };
}

function saveDraft(draftData) {
  initStore();
  const next = {
    ...draftData,
    updatedAt: new Date().toISOString()
  };
  writeJSON(DRAFT_FILE, next);
  return next;
}

function getPublished() {
  initStore();
  const fallback = getDefaultSiteConfig();
  const current = readJSON(PUBLISHED_FILE, fallback);
  return {
    ...fallback,
    ...current,
    brand: { ...fallback.brand, ...(current.brand || {}) },
    theme: { ...fallback.theme, ...(current.theme || {}) },
    hero: { ...fallback.hero, ...(current.hero || {}) },
    about: { ...fallback.about, ...(current.about || {}) },
    navigation: Array.isArray(current.navigation) ? current.navigation : fallback.navigation,
    sections: Array.isArray(current.sections) ? current.sections : fallback.sections,
    publications: Array.isArray(current.publications) ? current.publications : fallback.publications
  };
}

function publishDraft() {
  const draft = getDraft();
  const publishedData = {
    ...draft,
    publishedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  writeJSON(PUBLISHED_FILE, publishedData);
  writeJSON(LEGACY_CONTENUS_FILE, publishedData.publications || []);
  return publishedData;
}

function discardDraft() {
  const published = getPublished();
  const resetDraft = {
    ...published,
    updatedAt: new Date().toISOString()
  };
  writeJSON(DRAFT_FILE, resetDraft);
  return resetDraft;
}

function hasUnpublishedChanges() {
  const draft = getDraft();
  const published = getPublished();
  const a = JSON.stringify({ ...draft, updatedAt: null });
  const b = JSON.stringify({ ...published, updatedAt: null, publishedAt: null });
  return a !== b;
}

function recordVisit(pagePath = '/') {
  initStore();
  const stats = readJSON(STATS_FILE, getDefaultStats());
  const day = new Date().toISOString().slice(0, 10);
  stats.totalVisits = (stats.totalVisits || 0) + 1;
  stats.byDay[day] = (stats.byDay[day] || 0) + 1;
  stats.byPage[pagePath] = (stats.byPage[pagePath] || 0) + 1;
  writeJSON(STATS_FILE, stats);
  return stats;
}

function recordClick(label = 'lien') {
  initStore();
  const stats = readJSON(STATS_FILE, getDefaultStats());
  const cleanLabel = String(label || 'lien').trim().slice(0, 80) || 'lien';
  stats.totalClicks = (stats.totalClicks || 0) + 1;
  stats.topLinks[cleanLabel] = (stats.topLinks[cleanLabel] || 0) + 1;
  writeJSON(STATS_FILE, stats);
  return stats;
}

function getStats() {
  initStore();
  const fallback = getDefaultStats();
  const current = readJSON(STATS_FILE, fallback);
  return {
    ...fallback,
    ...current,
    byDay: current.byDay || {},
    byPage: current.byPage || {},
    topLinks: current.topLinks || {}
  };
}

module.exports = {
  ROOT,
  DATA_DIR,
  PUBLIC_DIR,
  UPLOADS_DIR,
  DRAFT_FILE,
  PUBLISHED_FILE,
  STATS_FILE,
  LEGACY_CONTENUS_FILE,
  initStore,
  getDraft,
  saveDraft,
  getPublished,
  publishDraft,
  discardDraft,
  hasUnpublishedChanges,
  recordVisit,
  recordClick,
  getStats
};
