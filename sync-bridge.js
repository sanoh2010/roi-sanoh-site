const fs = require('fs');
const path = require('path');

const PANEL_DIR = __dirname;
const GH_DIR = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'roi-sanoh-site');

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function writeJsonSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function normalizeSystemsFlags(controls) {
  const defaultFlags = {
    univers: true,
    studio: true,
    mots: true,
    assistant: true,
    apropos: true,
    publications: true,
    statusBar: true,
    morningImage: true,
    topBanner: true
  };

  if (!controls || typeof controls !== 'object') return defaultFlags;

  const masterDisabled =
    controls.masterControl?.maintenanceMode === true ||
    controls.masterControl?.siteEnabled === false ||
    controls.generalSettings?.siteEnabled === false;

  const rawSystems = controls.systems && typeof controls.systems === 'object' ? controls.systems : {};
  const out = { ...defaultFlags };

  for (const [key, val] of Object.entries(rawSystems)) {
    if (typeof val === 'boolean') {
      out[key] = masterDisabled ? false : val;
    } else if (val && typeof val === 'object') {
      const enabled = val.enabled !== undefined ? Boolean(val.enabled) : (val.active !== undefined ? Boolean(val.active) : true);
      out[key] = masterDisabled ? false : enabled;
    }
  }

  return out;
}

function syncUploads(publications) {
  const srcUploads = path.join(PANEL_DIR, 'public', 'uploads');
  const dstUploads = path.join(GH_DIR, 'uploads');
  fs.mkdirSync(dstUploads, { recursive: true });

  if (!fs.existsSync(srcUploads)) return 0;

  let copied = 0;
  const wanted = new Set();
  if (Array.isArray(publications)) {
    for (const pub of publications) {
      if (Array.isArray(pub?.images)) {
        for (const img of pub.images) {
          if (typeof img === 'string' && img.trim()) {
            wanted.add(path.basename(img.trim()));
          }
        }
      }
    }
  }

  for (const fileName of wanted) {
    const srcFile = path.join(srcUploads, fileName);
    const dstFile = path.join(dstUploads, fileName);
    if (fs.existsSync(srcFile) && !fs.existsSync(dstFile)) {
      fs.copyFileSync(srcFile, dstFile);
      copied += 1;
    }
  }
  return copied;
}

function buildPublicState() {
  const controls = readJsonSafe(path.join(PANEL_DIR, 'data', 'system-controls.json'), {});
  const publishedSite = readJsonSafe(path.join(PANEL_DIR, 'data', 'site-published.json'), null);
  const draftSite = readJsonSafe(path.join(PANEL_DIR, 'data', 'site-draft.json'), null);
  const legacyContenus = readJsonSafe(path.join(PANEL_DIR, 'public', 'contenus.json'), []);
  const existingGhContenus = readJsonSafe(path.join(GH_DIR, 'contenus.json'), []);

  const siteSource = publishedSite || draftSite || {};

  const publications = Array.isArray(siteSource.publications) && siteSource.publications.length
    ? siteSource.publications
    : (Array.isArray(legacyContenus) && legacyContenus.length ? legacyContenus : existingGhContenus);

  const notifications = Array.isArray(controls.notifications)
    ? controls.notifications
        .filter((n) => n && n.active !== false)
        .map((n) => ({
          id: n.id || '',
          title: n.title || '',
          message: n.message || '',
          type: n.type || 'info',
          createdAt: n.createdAt || ''
        }))
    : [];

  const systemsEnabled = normalizeSystemsFlags(controls);
  const copiedUploads = syncUploads(publications);

  const state = {
    schemaVersion: 1,
    syncedAt: new Date().toISOString(),
    updateVersion: siteSource.updateVersion || 1,
    updateTitle: siteSource.updateTitle || 'Synchronisation ROI_SANOH',
    brand: siteSource.brand || {
      name: 'ROI_SANOH',
      tagline: 'UNIVERS DIGITAL • OFFICIEL',
      creator: 'Roi Sanoh & Média+224',
      footerText: 'Site officiel • Présentation & actualités du projet'
    },
    theme: siteSource.theme || {},
    hero: siteSource.hero || {},
    navigation: Array.isArray(siteSource.navigation) ? siteSource.navigation : [],
    sections: Array.isArray(siteSource.sections) ? siteSource.sections : [],
    about: siteSource.about || {},
    publications: Array.isArray(publications) ? publications : [],
    notifications,
    systemsEnabled,
    syncMeta: {
      source: 'ROI_SANOH_PANEL',
      copiedUploads,
      privateDataExcluded: true
    }
  };

  return { state, publications };
}

function runSync() {
  const { state, publications } = buildPublicState();
  const statePath = path.join(GH_DIR, 'platform-state.json');
  const contenusPath = path.join(GH_DIR, 'contenus.json');

  writeJsonSafe(statePath, state);
  if (Array.isArray(publications) && publications.length > 0) {
    writeJsonSafe(contenusPath, publications);
  }

  return {
    statePath,
    contenusPath,
    systemsCount: Object.keys(state.systemsEnabled).length,
    publicationsCount: state.publications.length,
    notificationsCount: state.notifications.length,
    copiedUploads: state.syncMeta.copiedUploads,
    syncedAt: state.syncedAt
  };
}

if (require.main === module) {
  try {
    const res = runSync();
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } catch (err) {
    console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
    process.exit(1);
  }
}

module.exports = { buildPublicState, runSync };
