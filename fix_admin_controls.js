const fs = require('fs');
const path = require('path');

const home = process.env.HOME || '.';
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(home, 'backups', `admin_ctrl_bak_${stamp}`);
fs.mkdirSync(backupDir, { recursive: true });

const adminFiles = [
  path.join(home, 'roi-sanoh-site', 'admin.html'),
  path.join(home, 'roi-sanoh-site', 'admin-panel.html'),
  path.join(home, 'roi-sanoh-site', 'admin-tv.html'),
  path.join(home, 'roi-sanoh-site', 'carre5-admin.html'),
  path.join(home, 'ROI_SANOH_PANEL', 'public', 'admin.html'),
  path.join(home, 'ROI_SANOH_PANEL', 'public', 'panel-control.html'),
  path.join(home, 'ROI_SANOH_DASHBOARD', 'public', 'dashboard.html')
].filter(f => fs.existsSync(f));

const adminPanelBlock = `
<!-- ROI_SANOH_ADMIN_TENDANCE_START -->
<div id="roi-admin-tendance-controls" style="margin:16px auto;max-width:960px;padding:16px;border:2px solid #f97316;border-radius:12px;background:#18181b;color:#fff;font-family:sans-serif;box-shadow:0 4px 14px rgba(0,0,0,0.3);">
  <h3 style="margin:0 0 12px 0;color:#fb923c;">🔥 Contrôle Mode Tendance & Partage</h3>
  <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;cursor:pointer;">
    <input type="checkbox" id="roi-tendance-enabled" checked />
    <span>Afficher le bandeau Tendance sur le site public</span>
  </label>
  <div style="margin-bottom:10px;">
    <label style="display:block;font-size:12px;color:#d4d4d8;margin-bottom:4px;">Titre Tendance</label>
    <input id="roi-tendance-input-title" type="text" placeholder="Titre tendance" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #52525b;background:#27272a;color:#fff;" />
  </div>
  <div style="margin-bottom:12px;">
    <label style="display:block;font-size:12px;color:#d4d4d8;margin-bottom:4px;">Message de partage WhatsApp</label>
    <input id="roi-tendance-input-msg" type="text" placeholder="Message WhatsApp" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #52525b;background:#27272a;color:#fff;" />
  </div>
  <button id="roi-tendance-save" type="button" style="padding:10px 16px;border:none;border-radius:8px;background:#f97316;color:#fff;font-weight:bold;cursor:pointer;">Enregistrer Tendance</button>
</div>
<script>
(function(){
  const defaultCfg = {
    enabled: true,
    title: "À ne pas manquer aujourd'hui sur ROI_SANOH_OFFICIEL !",
    shareMsg: "Regarde ce qui cartonne sur ROI_SANOH_OFFICIEL : https://sanoh2010.github.io/roi-sanoh-site/"
  };
  let cfg = defaultCfg;
  try {
    const saved = JSON.parse(localStorage.getItem('roi_tendance_config') || 'null');
    if (saved && typeof saved === 'object') cfg = Object.assign({}, defaultCfg, saved);
  } catch (e) {}

  const chk = document.getElementById('roi-tendance-enabled');
  const inpTitle = document.getElementById('roi-tendance-input-title');
  const inpMsg = document.getElementById('roi-tendance-input-msg');
  const saveBtn = document.getElementById('roi-tendance-save');

  if (chk) chk.checked = !!cfg.enabled;
  if (inpTitle) inpTitle.value = cfg.title;
  if (inpMsg) inpMsg.value = cfg.shareMsg;

  if (saveBtn) {
    saveBtn.onclick = function() {
      const nextCfg = {
        enabled: chk ? !!chk.checked : true,
        title: inpTitle ? inpTitle.value : defaultCfg.title,
        shareMsg: inpMsg ? inpMsg.value : defaultCfg.shareMsg
      };
      localStorage.setItem('roi_tendance_config', JSON.stringify(nextCfg));
      saveBtn.textContent = 'Enregistré !';
      setTimeout(() => { saveBtn.textContent = 'Enregistrer Tendance'; }, 1500);
    };
  }
})();
</script>
<!-- ROI_SANOH_ADMIN_TENDANCE_END -->
`;

let count = 0;
for (const file of adminFiles) {
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('ROI_SANOH_ADMIN_TENDANCE_START')) continue;

  const safeName = file.replace(/\//g, '_').replace(/^_+/, '');
  fs.writeFileSync(path.join(backupDir, safeName), html, 'utf8');

  if (html.includes('</body>')) {
    html = html.replace('</body>', `${adminPanelBlock}\n</body>`);
  } else {
    html = html + `\n${adminPanelBlock}`;
  }

  fs.writeFileSync(file, html, 'utf8');
  console.log('Ajouté dans:', file);
  count++;
}

console.log('Sauvegarde dans:', backupDir);
console.log('Total fichiers admin mis à jour:', count);
