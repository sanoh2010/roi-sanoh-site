
require('dotenv').config();

const express = require('express');
const session = require('express-session');

const app = express();

app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false
  }
}));

function page(titre, contenu) {
  return `
  <!DOCTYPE html>
  <html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${titre} - ROI_SANOH</title>
    <style>
* { box-sizing: border-box; }
body {
  background: #0b0b16;
  color: #f5f3ff;
  font-family: Arial, sans-serif;
  text-align: center;
  padding: 25px 15px;
  margin: 0;
}
main {
  max-width: 950px;
  margin: 35px auto;
  background: #17172a;
  padding: 28px;
  border: 1px solid #34304f;
  border-radius: 18px;
  box-shadow: 0 10px 35px #0008;
}
h1 { color: #c084fc; }
h2 { color: #e9d5ff; }
p { color: #c4c1d4; }
.card {
  display: block;
  background: #24213a;
  color: white;
  text-decoration: none;
  padding: 20px;
  margin: 14px 0;
  border: 1px solid #594080;
  border-radius: 13px;
}
.card h3 { color: #d8b4fe; }
input, button {
  width: 100%;
  padding: 14px;
  margin: 10px 0;
  border: 0;
  border-radius: 8px;
}
input { background: #29283d; color: white; }
button { background: #9333ea; color: white; font-weight: bold; }
a { color: #c084fc; }
@media (max-width: 600px) {
  main { padding: 18px; margin: 15px auto; }
  body { padding: 12px; }
}
</style>
  </head>
  <body><main>${contenu}</main></body>
  </html>`;
}


function proteger(req, res) {
  if (!req.session.isAdmin) {
    res.redirect('/login');
    return false;
  }
  return true;
}

app.get('/', (req, res) => {
  if (!proteger(req, res)) return;

  res.send(page('Tableau de bord', `
    <h1>⚡ ROI_SANOH PANEL</h1>
    <p>Bienvenue dans ton espace administrateur.</p>
    <h2>Tableau de bord</h2>

    <a class="card" href="/bot"><h3>🤖 WhatsApp Bot</h3><p>Gérer le bot</p></a>
    <a class="card" href="/commands"><h3>⚙️ Commandes</h3><p>Gestion des commandes</p></a>
    <a class="card" href="/users"><h3>👥 Utilisateurs</h3><p>Gestion des utilisateurs</p></a>
    <a class="card" href="/settings"><h3>🔧 Paramètres</h3><p>Configuration</p></a>

    <form method="POST" action="/logout">
      <button>Se déconnecter</button>
    </form>
  `));
});

function sousPage(req, res, titre, contenu) {
  if (!proteger(req, res)) return;
  res.send(page(titre, `
    <h1>⚡ ROI_SANOH</h1>
    <h2>${titre}</h2>
    ${contenu}
    <p><a href="/">⬅ Retour au tableau de bord</a></p>
  `));
}

app.get('/bot', (req, res) =>
  sousPage(req, res, 'WhatsApp Bot', '<p>Connexion du bot à programmer.</p>'));

app.get('/commands', (req, res) =>
  sousPage(req, res, 'Commandes', '<p>Gestion des commandes à programmer.</p>'));

app.get('/users', (req, res) =>
  sousPage(req, res, 'Utilisateurs', '<p>Gestion des utilisateurs à programmer.</p>'));

app.get('/settings', (req, res) =>
  sousPage(req, res, 'Paramètres', '<p>Réglages du panneau à programmer.</p>'));

app.get('/login', (req, res) => {
  res.send(page('Connexion', `
    <h1>⚡ ROI_SANOH</h1>
    <h3>Connexion administrateur</h3>
    <form method="POST" action="/login">
      <input type="email" name="email"
        placeholder="Adresse e-mail" required>
      <button>Valider</button>
    </form>
  `));
});

app.post('/login', (req, res) => {
  if (req.body.email !== process.env.ADMIN_EMAIL) {
    return res.status(401).send('Adresse e-mail incorrecte.');
  }

  req.session.regenerate(err => {
    if (err) return res.status(500).send('Erreur de session.');
    req.session.isAdmin = true;
    res.redirect('/');
  });
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

const PORT = 3000;
app.listen(PORT, '127.0.0.1', () => {
  console.log(`ROI_SANOH PANEL disponible sur http://127.0.0.1:${PORT}`);
});
