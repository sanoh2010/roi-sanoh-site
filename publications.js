const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { execFile } = require('child_process');
const { promisify } = require('util');

const exec = promisify(execFile);
const PUBLIC = path.join(__dirname, 'public');
const UPLOADS = path.join(PUBLIC, 'uploads');
const DATA = path.join(PUBLIC, 'contenus.json');

fs.mkdirSync(UPLOADS, { recursive: true });

function lire() {
  try {
    return JSON.parse(fs.readFileSync(DATA, 'utf8'));
  } catch {
    return [];
  }
}

function enregistrer(contenus) {
  fs.writeFileSync(DATA, JSON.stringify(contenus, null, 2));
}

function echapper(t) {
  return String(t ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

const stockage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) => {
    const ext = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif'
    }[file.mimetype];

    cb(null, crypto.randomUUID() + ext);
  }
});

const upload = multer({
  storage: stockage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    const types = [
      'image/jpeg', 'image/png',
      'image/webp', 'image/gif'
    ];
    cb(null, types.includes(file.mimetype));
  }
});

async function publierGitHub(fichiers) {
  await exec('git', ['add', '--', ...fichiers], { cwd: PUBLIC });

  try {
    await exec('git', [
      'commit', '-m', 'Mise à jour des publications ROI_SANOH'
    ], { cwd: PUBLIC });
  } catch (e) {
    if (!String(e.stdout || '').includes('nothing to commit')) throw e;
  }

  await exec('git', ['push', 'origin', 'main'], { cwd: PUBLIC });
}

module.exports = function(app, proteger, page) {

  app.get('/publications', (req, res) => {
    if (!proteger(req, res)) return;

    const contenus = lire();

    let liste = contenus.map(p => `
      <article class="card">
        <h3>${echapper(p.titre)}</h3>
        <p>${echapper(p.categorie)}</p>
        <p>${echapper(p.texte)}</p>
        ${p.images.map(img =>
          `<img src="/uploads/${encodeURIComponent(img)}"
          style="width:100%;max-width:300px;border-radius:10px;margin:5px">`
        ).join('')}
        <form method="POST" action="/publications/supprimer/${encodeURIComponent(p.id)}"
          onsubmit="return confirm('Supprimer cette publication ?')">
          <button style="background:#b91c1c">Supprimer</button>
        </form>
      </article>
    `).join('');

    res.send(page('Publications', `
      <h2>Gestion des publications</h2>
      <form method="POST" action="/publications/creer"
        enctype="multipart/form-data">
        <input name="titre" placeholder="Titre de la publication" required>
        <input name="categorie" placeholder="Catégorie">
        <textarea name="texte" placeholder="Ton texte"
          style="width:100%;min-height:130px;padding:12px"
          required></textarea>
        <p>Ajouter des images (8 maximum, 5 Mo chacune)</p>
        <input type="file" name="images" accept="image/jpeg,image/png,image/webp,image/gif" multiple>
        <button type="submit">Publier sur le site</button>
      </form>
      <h2>Publications existantes (${contenus.length})</h2>
      ${liste || '<p>Aucune publication pour le moment.</p>'}
    `));
  });

  app.post('/publications/creer', (req, res) => {
    if (!proteger(req, res)) return;

    upload.array('images', 8)(req, res, async err => {
      if (err) {
        return res.status(400).send('Erreur : image invalide ou trop volumineuse.');
      }

      try {
        const titre = String(req.body.titre || '').trim();
        const texte = String(req.body.texte || '').trim();

        if (!titre || !texte) {
          return res.status(400).send('Titre et texte obligatoires.');
        }

        const images = (req.files || []).map(f => f.filename);
        const contenus = lire();

        const publication = {
          id: crypto.randomUUID(),
          titre,
          categorie: String(req.body.categorie || 'Général').trim(),
          texte,
          images,
          date: new Date().toISOString()
        };

        contenus.unshift(publication);
        enregistrer(contenus);

        const fichiers = ['contenus.json'];
        for (const image of images) fichiers.push('uploads/' + image);

        await publierGitHub(fichiers);
        res.redirect('/publications');
      } catch (e) {
        console.error('Publication GitHub :', e.message);
        res.status(500).send('Publication enregistrée localement, mais envoi GitHub échoué. Vérifie la connexion.');
      }
    });
  });

  app.post('/publications/supprimer/:id', async (req, res) => {
    if (!proteger(req, res)) return;

    try {
      const contenus = lire();
      const cible = contenus.find(p => p.id === req.params.id);

      if (!cible) return res.status(404).send('Publication introuvable.');

      enregistrer(contenus.filter(p => p.id !== cible.id));

      const fichiers = ['contenus.json'];

      for (const image of cible.images || []) {
        const nom = path.basename(image);
        const chemin = path.join(UPLOADS, nom);

        if (fs.existsSync(chemin)) fs.unlinkSync(chemin);
        fichiers.push('uploads/' + nom);
      }

      await publierGitHub(fichiers);
      res.redirect('/publications');
    } catch (e) {
      console.error('Suppression GitHub :', e.message);
      res.status(500).send('Erreur pendant la suppression ou la publication GitHub.');
    }
  });
};
