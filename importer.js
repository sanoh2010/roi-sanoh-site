const fs = require('fs');

const fichier = 'menu_jawad.txt';
const catalogue = 'catalogue/commandes.json';

if (!fs.existsSync(fichier)) {
  console.log('❌ Fichier menu_jawad.txt introuvable.');
  process.exit(1);
}

const contenu = fs.readFileSync(fichier, 'utf8');
const data = JSON.parse(fs.readFileSync(catalogue, 'utf8'));

const petites = {
  'ᴀ':'a','ʙ':'b','ᴄ':'c','ᴅ':'d','ᴇ':'e','ғ':'f',
  'ɢ':'g','ʜ':'h','ɪ':'i','ᴊ':'j','ᴋ':'k','ʟ':'l',
  'ᴍ':'m','ɴ':'n','ᴏ':'o','ᴘ':'p','ǫ':'q','ʀ':'r',
  'ᴛ':'t','ᴜ':'u','ᴠ':'v','ᴡ':'w','ʏ':'y','ᴢ':'z'
};

function normaliser(texte) {
  return [...texte.toLowerCase()]
    .map(c => petites[c] || c)
    .join('')
    .replace(/[^a-z0-9_-]/g, '')
    .trim();
}

function nomCategorie(texte) {
  return texte.trim().toUpperCase().replace(/\s+/g, ' ');
}

let categorieActuelle = null;
let ajouts = 0;
let ignores = 0;

const categoriesConnues = new Set(
  data.categories.map(c => nomCategorie(c.nom))
);

for (const ligne of contenu.split(/\r?\n/)) {
  const titre = ligne.match(/『\s*([^』]+?)\s*』/);

  if (titre) {
    categorieActuelle = nomCategorie(titre[1]);
    if (!categoriesConnues.has(categorieActuelle)) {
      data.categories.push({
        nom: categorieActuelle,
        commandes: []
      });
      categoriesConnues.add(categorieActuelle);
    }
    continue;
  }

  const commandeLue = ligne.match(/⬡\s*([^*`|]+)/);
  if (!commandeLue || !categorieActuelle) continue;

  const nom = normaliser(commandeLue[1]);
  if (!nom) continue;

  const categorie = data.categories.find(
    c => nomCategorie(c.nom) === categorieActuelle
  );

  if (!categorie) continue;

  const existe = categorie.commandes.some(
    c => normaliser(c.nom) === nom
  );

  if (existe) {
    ignores++;
    continue;
  }

  categorie.commandes.push({
    nom,
    description: `Commande de la catégorie ${categorieActuelle}. Fonction exacte à confirmer.`,
    utilisation: `.${nom}`
  });

  ajouts++;
}

if (ajouts === 0) {
  console.log('❌ Aucune nouvelle commande détectée. Vérifie le format du menu.');
  process.exit(1);
}

const sauvegarde = catalogue.replace('.json', '_avant_import.json');
fs.copyFileSync(catalogue, sauvegarde);
fs.writeFileSync(catalogue, JSON.stringify(data, null, 2) + '\n');

JSON.parse(fs.readFileSync(catalogue, 'utf8'));

console.log('✅ IMPORTATION TERMINÉE');
console.log('Commandes ajoutées :', ajouts);
console.log('Doublons ignorés :', ignores);
console.log('Catégories :', data.categories.length);
console.log('Sauvegarde :', sauvegarde);
