# MEMOIRE_PROJET_ROI_SANOH.md

Dernière mise à jour : 18 décembre 2026  
Statut : Mémoire de travail (aucun commit ni push effectué)

## 0. Règle absolue et permanente (à rappeler en début de séance)
- Cible unique : https://sanoh2010.github.io/roi-sanoh-site/ — dépôt https://github.com/sanoh2010/roi-sanoh-site (`~/roi-sanoh-site`).
- Ignorer et laisser intacts tout autre site, lien, adresse locale (`127.0.0.1`), dépôt, sous-projet ou clone imbriqué.
- Aucun commit ni push sans autorisation explicite ; arrêt et confirmation au moindre doute sur la cible.

## 1. Site officiel & dépôt GitHub
- **Site officiel** : https://sanoh2010.github.io/roi-sanoh-site/
- **Dépôt officiel (référence)** : `~/roi-sanoh-site`
- **Remote Git** : `https://github.com/sanoh2010/roi-sanoh-site.git` (`origin`, branche `main`, dernier commit connu : `73a632e` — *Add Drague category and ROI SANOH blog*)
- **Point d'attention structurel** : présence d'un clone imbriqué `~/roi-sanoh-site/roi-sanoh-site` (ne pas toucher, déplacer ou nettoyer sans autorisation explicite).

## 2. Fichiers importants & rôles
- `admin.html` : panneau d'administration exclusif conservé (brouillons `localStorage` sous `roi_sanoh_admin_drafts_v1`, `login()` verrouillé).
- `index.html` : page publique, générateur/gestion Clash (`#roi-clash-manager-v1`), 19 blocs `data-patch="ROI_..."` empilés.
- `admin-tv.html` & `routes/tv.js` : module TV distinct (hors périmètre par défaut).
- `blog-data.json` : données blog.
- `clash-data.json` : répliques de Clash publiées.
- `contenus.json` : fichier cible pour citations, mots, catégories et publications synchronisées.
- `platform-state.json`, `roi-bg-config.json`, `tv-config.json`, `tv-streams.json` : états et configurations du site.
- Scripts repérés : `roi-admin-live.js`, `roi-live-update.js`, `roi-whatsapp-hub.js`, `roi-widget.js`, `suite_extra.js`, `fix_admin_controls.js`, `js/learning-ui.js`.

## 3. Fonctionnalités : terminées vs restantes
- **Terminées / vérifiées** :
  - Audit de sécurité initial des lignes sensibles dans les fichiers actifs (pas de clé API en clair détectée sur les extraits inspectés).
  - Bloc 1 appliqué sur `admin.html` (sauvegarde horodatée créée avant modification ; ajout UI/JS pour `roi_sanoh_contents_v1`, export `contenus.json`, import JSON fusionné, lecture `roi_sanoh_copied_words_v1`).
- **Restantes** :
  - Vérification syntaxe JS de `admin.html` après Bloc 1 et test complet CRUD + export.
  - Application et test du Bloc 2 sur `index.html` (copie universelle + lecture `contenus.json`).
  - Clarification des scripts `ai-video-gate.js` et `boost-hub.js` (absents à la racine lors du contrôle, risque 404).
  - Tests réels Android & PC (console JS, médias, catégories, publications, Clash, jeux/modules interactifs).
  - Préparation Cloudflare Worker (compte `714c2a801c59de2e1b3012411c1bdf80` — Workers AI ou relais Gemini sécurisé) uniquement après stabilisation du site.

## 4. Modifications appliquées & problèmes rencontrés
- `admin.html` : Bloc 1 ajouté (`OK: admin.html mis a jour`), `login()` toujours verrouillé.
- `index.html` : non modifié par les blocs récents ; présence de 19 patchs `ROI_*` (risque de conflits d'écouteurs).
- Dépôt : nombreuses sauvegardes locales (`*.bak`, `backup-*`, `sauvegarde*`) ; clone imbriqué à ne pas déplacer sans accord.

## 5. Consignes strictes & limites absolues
- Utiliser **exclusivement** `~/roi-sanoh-site/admin.html` (ne pas créer un 2e panneau ; ne pas toucher à `admin-tv.html` ni au panneau intégré dans `index.html` sans ordre explicite).
- Ne **jamais** supprimer de fonctionnalités existantes ni écraser les données/brouillons.
- Ne **jamais** modifier le design sans accord.
- Ne **jamais** placer de clé API, mot de passe ou secret dans le code public.
- Ne **jamais** déplacer, nettoyer, inspecter les sous-dossiers non concernés, commiter ou pousser sur GitHub sans autorisation explicite.
- Ne **jamais** toucher à Cloudflare ou Gemini avant la fin des travaux actuels.

## 6. Données, publications, catégories, citations, mots, Clash & jeux
- Clés `localStorage` connues : `roi_sanoh_admin_drafts_v1`, `roi_clash_manager_draft_v1`, `roi_sanoh_contents_v1` (ajoutée), `roi_sanoh_copied_words_v1` (prévue).
- Catégories/modules listés dans `admin.html` : Motivation, Parole de Joker, Français, Publications, Arrière-plan, Rendez-vous quotidien, Analyseur de chaînes, Publicités, Vidéos (plus Drague / Clash / Blog mentionnés dans l'historique).

## 7. Point d'arrêt exact
- Bloc 1 (`admin.html`) et Bloc 2 (`index.html`) appliqués.
- 3 erreurs de syntaxe JS préexistantes dans `index.html` corrigées avec sauvegardes horodatées (`ai-video-open-btn`, `closest`, `names.add(val.split)`).
- Validation Node.js : `admin.html OK (1 scripts)` et `index.html OK (30 scripts)`.

## 8. Prochaine tâche
- Tester le CRUD et l'export `contenus.json` dans `admin.html`, puis vérifier le rendu et la copie sur Android/PC (toujours sans commit ni push).
