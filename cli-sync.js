const fs = require('fs');
const path = require('path');
const { runSync } = require('./sync-bridge');

const PANEL_DIR = __dirname;
const CONTROLS_FILE = path.join(PANEL_DIR, 'data', 'system-controls.json');
const BACKUP_ROOT = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'backups');

function backupControls() {
  if (!fs.existsSync(CONTROLS_FILE)) return null;
  const ts = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const dir = path.join(BACKUP_ROOT, `cli_controls_${ts}`);
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, 'system-controls.json');
  fs.copyFileSync(CONTROLS_FILE, dest);
  return dest;
}

function readControls() {
  if (!fs.existsSync(CONTROLS_FILE)) return {};
  return JSON.parse(fs.readFileSync(CONTROLS_FILE, 'utf8'));
}

function writeControls(data) {
  fs.writeFileSync(CONTROLS_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function setSystemFlag(systemKey, enabled) {
  const backupPath = backupControls();
  const controls = readControls();
  if (!controls.systems || typeof controls.systems !== 'object') {
    controls.systems = {};
  }

  const current = controls.systems[systemKey];
  if (current && typeof current === 'object') {
    controls.systems[systemKey] = {
      ...current,
      enabled: Boolean(enabled),
      active: Boolean(enabled)
    };
  } else {
    controls.systems[systemKey] = Boolean(enabled);
  }

  writeControls(controls);
  const syncInfo = runSync();
  return { backupPath, systemKey, enabled: Boolean(enabled), syncInfo };
}

const [, , cmd, arg1, arg2] = process.argv;

try {
  if (cmd === 'sync' || !cmd) {
    const res = runSync();
    console.log(JSON.stringify({ ok: true, action: 'sync', ...res }, null, 2));
  } else if (cmd === 'toggle') {
    if (!arg1 || !['on', 'off', 'true', 'false', '1', '0'].includes(String(arg2).toLowerCase())) {
      console.error('Usage: node cli-sync.js toggle <systemKey> <on|off>');
      process.exit(1);
    }
    const enabled = ['on', 'true', '1'].includes(String(arg2).toLowerCase());
    const res = setSystemFlag(arg1, enabled);
    console.log(JSON.stringify({ ok: true, action: 'toggle', ...res }, null, 2));
  } else if (cmd === 'status') {
    const statePath = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'gh-pages-site', 'platform-state.json');
    const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : null;
    console.log(JSON.stringify({
      ok: true,
      hasStateFile: Boolean(state),
      syncedAt: state?.syncedAt || null,
      systemsEnabled: state?.systemsEnabled || {},
      notificationsCount: state?.notifications?.length || 0,
      publicationsCount: state?.publications?.length || 0
    }, null, 2));
  } else {
    console.error('Commande inconnue. Utilise: sync | toggle <systemKey> <on|off> | status');
    process.exit(1);
  }
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
  process.exit(1);
}
