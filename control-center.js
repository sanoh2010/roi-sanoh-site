const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { runSync } = require('./sync-bridge');

const PANEL_DIR = __dirname;
const DATA_DIR = path.join(PANEL_DIR, 'data');
const CONTROLS_FILE = path.join(DATA_DIR, 'system-controls.json');
const PUBLISHED_FILE = path.join(DATA_DIR, 'site-published.json');
const BACKUP_ROOT = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'backups');

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (_) {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function backupFiles(files) {
  const ts = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const dir = path.join(BACKUP_ROOT, `ctrl_${ts}`);
  fs.mkdirSync(dir, { recursive: true });
  const saved = [];
  for (const f of files) {
    if (fs.existsSync(f)) {
      const target = path.join(dir, path.basename(f));
      fs.copyFileSync(f, target);
      saved.push(target);
    }
  }
  return { dir, saved };
}

function setByPath(obj, dottedPath, value) {
  const parts = String(dottedPath || '').split('.').filter(Boolean);
  if (!parts.length) return false;
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
  return true;
}

const [, , cmd, a1, a2, a3, a4] = process.argv;

try {
  if (cmd === 'status' || !cmd) {
    const controls = readJson(CONTROLS_FILE, {});
    const pubSite = readJson(PUBLISHED_FILE, {});
    const ghState = readJson(path.join(process.env.HOME || '/data/data/com.termux/files/home', 'gh-pages-site', 'platform-state.json'), null);
    console.log(JSON.stringify({
      ok: true,
      panelUpdateVersion: pubSite.updateVersion || null,
      panelUpdatedAt: pubSite.updatedAt || null,
      ghSyncedAt: ghState?.syncedAt || null,
      systemsCount: Object.keys(ghState?.systemsEnabled || {}).length,
      systemsEnabled: ghState?.systemsEnabled || {},
      activeNotifications: (controls.notifications || []).filter(n => n && n.active !== false).length,
      publicationsCount: (pubSite.publications || []).length
    }, null, 2));
  } else if (cmd === 'toggle') {
    if (!a1 || !['on', 'off', 'true', 'false', '1', '0'].includes(String(a2 || '').toLowerCase())) {
      console.error('Usage: node control-center.js toggle <systemKey> <on|off>');
      process.exit(1);
    }
    const enabled = ['on', 'true', '1'].includes(String(a2).toLowerCase());
    const bk = backupFiles([CONTROLS_FILE]);
    const controls = readJson(CONTROLS_FILE, {});
    if (!controls.systems || typeof controls.systems !== 'object') controls.systems = {};
    const cur = controls.systems[a1];
    controls.systems[a1] = (cur && typeof cur === 'object')
      ? { ...cur, enabled, active: enabled }
      : enabled;
    writeJson(CONTROLS_FILE, controls);
    const sync = runSync();
    console.log(JSON.stringify({ ok: true, action: 'toggle', systemKey: a1, enabled, backupDir: bk.dir, sync }, null, 2));
  } else if (cmd === 'announce') {
    if (!a1 && !a2) {
      console.error('Usage: node control-center.js announce "<titre>" "<message>" [info|warning]');
      process.exit(1);
    }
    const bk = backupFiles([CONTROLS_FILE]);
    const controls = readJson(CONTROLS_FILE, {});
    if (!Array.isArray(controls.notifications)) controls.notifications = [];
    const type = ['info', 'warning'].includes(String(a3 || '').toLowerCase()) ? String(a3).toLowerCase() : 'info';
    controls.notifications.unshift({
      id: 'notif-' + Date.now().toString(36),
      title: String(a1 || 'Annonce ROI_SANOH').slice(0, 120),
      message: String(a2 || a1).slice(0, 600),
      type,
      active: true,
      createdAt: new Date().toISOString()
    });
    writeJson(CONTROLS_FILE, controls);
    const sync = runSync();
    console.log(JSON.stringify({ ok: true, action: 'announce', backupDir: bk.dir, sync }, null, 2));
  } else if (cmd === 'publish') {
    if (!a1 || !a3) {
      console.error('Usage: node control-center.js publish "<titre>" "<categorie>" "<texte>" [image.jpg]');
      process.exit(1);
    }
    const bk = backupFiles([PUBLISHED_FILE]);
    const pubSite = readJson(PUBLISHED_FILE, {});
    if (!Array.isArray(pubSite.publications)) pubSite.publications = [];
    const images = a4 ? [path.basename(String(a4).trim())] : [];
    pubSite.publications.unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : ('pub-' + Date.now().toString(36)),
      titre: String(a1).slice(0, 160),
      categorie: String(a2 || 'Annonce').slice(0, 80),
      texte: String(a3).slice(0, 4000),
      images,
      date: new Date().toISOString()
    });
    pubSite.updateVersion = (Number(pubSite.updateVersion) || 1) + 1;
    pubSite.updatedAt = new Date().toISOString();
    writeJson(PUBLISHED_FILE, pubSite);
    const sync = runSync();
    console.log(JSON.stringify({ ok: true, action: 'publish', backupDir: bk.dir, sync }, null, 2));
  } else if (cmd === 'set-text') {
    if (!a1 || a2 === undefined) {
      console.error('Usage: node control-center.js set-text <chemin.champ> "<valeur>"');
      process.exit(1);
    }
    const bk = backupFiles([PUBLISHED_FILE]);
    const pubSite = readJson(PUBLISHED_FILE, {});
    const okSet = setByPath(pubSite, a1, a2);
    if (!okSet) {
      console.error('Chemin invalide');
      process.exit(1);
    }
    pubSite.updateVersion = (Number(pubSite.updateVersion) || 1) + 1;
    pubSite.updatedAt = new Date().toISOString();
    writeJson(PUBLISHED_FILE, pubSite);
    const sync = runSync();
    console.log(JSON.stringify({ ok: true, action: 'set-text', path: a1, backupDir: bk.dir, sync }, null, 2));
  } else if (cmd === 'publish-gh') {
    const { execSync } = require('child_process');
    const ghDir = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'gh-pages-site');
    runSync();
    execSync('git add -A', { cwd: ghDir, stdio: 'inherit' });
    let hasChanges = true;
    try {
      execSync('git diff --cached --quiet', { cwd: ghDir });
      hasChanges = false;
    } catch (_) {
      hasChanges = true;
    }
    if (!hasChanges) {
      console.log(JSON.stringify({ ok: true, action: 'publish-gh', published: false, message: 'Aucun changement à publier' }, null, 2));
    } else {
      const msg = String(a1 || 'Mise à jour plateforme ROI_SANOH').slice(0, 140).replace(/"/g, '\'');
      execSync(`git commit -m "${msg}"`, { cwd: ghDir, stdio: 'inherit' });
      execSync('git push origin main', { cwd: ghDir, stdio: 'inherit' });
      console.log(JSON.stringify({ ok: true, action: 'publish-gh', published: true, message: 'Publié sur GitHub Pages' }, null, 2));
    }
  } else {
    console.error('Commandes: status | toggle | announce | publish | set-text | publish-gh');
    process.exit(1);
  }
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
}
