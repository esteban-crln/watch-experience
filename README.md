# WATCH EXPERIENCE

**Explore. Test. Compare. Before you buy.**

Application web qui réunit deux simulateurs interactifs de montres GPS, la **Garmin Forerunner 265** et la **COROS PACE 4**, avec une page d'accueil, une page par montre et un comparateur où les deux montres fonctionnent côte à côte.

Site 100 % statique (aucun serveur ni backend), prêt pour GitHub Pages.

> Simulations logicielles indépendantes et non officielles, avec des données fictives. Garmin, Forerunner, COROS et PACE sont des marques de leurs propriétaires respectifs.

## Pages

| URL | Contenu |
| --- | --- |
| `#/` | Accueil : présentation, concept, cartes des deux montres, accès au comparateur |
| `#/garmin-forerunner-265` | Simulateur Garmin complet (alias `#/garmin`) |
| `#/coros-pace-4` | Simulateur COROS complet (alias `#/coros`) |
| `#/comparateur` | Les deux montres côte à côte, sélecteur de montre sur mobile |

Chaque page s'ouvre directement par son URL et supporte l'actualisation.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # site de production dans dist/
npm run preview    # sert dist/ sur http://localhost:4173
```

## Déployer sur GitHub Pages

1. Créer un dépôt GitHub (par exemple `watch-experience`) et y pousser ce dossier :
   ```bash
   git init
   git add .
   git commit -m "WATCH EXPERIENCE"
   git branch -M main
   git remote add origin https://github.com/<utilisateur>/watch-experience.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings › Pages › Build and deployment › Source : GitHub Actions**.
3. Le workflow `.github/workflows/deploy.yml` construit et publie le site à chaque push sur `main` (ou à la main depuis l'onglet **Actions › Déployer sur GitHub Pages › Run workflow**).
4. Le site est en ligne sur `https://<utilisateur>.github.io/watch-experience/`.

### Chemins et actualisation

- `vite.config.ts` utilise `base: './'` : tous les chemins (JS, CSS, images, simulateurs) sont relatifs. Le site marche donc **quel que soit le nom du dépôt**, et aussi sur un domaine personnalisé, sans rien modifier. Pour imposer un chemin absolu : `BASE_PATH=/mon-depot/ npm run build`.
- La navigation utilise des URL avec `#` (`HashRouter`). GitHub Pages ne sert que `index.html` ; avec le `#`, une actualisation ou un lien partagé vers `#/comparateur` ne provoque jamais d'erreur 404.
- `public/.nojekyll` désactive Jekyll sur GitHub Pages.

## Architecture

```
watch-experience/
├── public/
│   ├── simulators/
│   │   ├── garmin/index.html     # simulateur Garmin d'origine (HTML/CSS/JS autonome)
│   │   └── coros/index.html      # simulateur COROS d'origine (HTML/CSS/JS autonome)
│   ├── images/                   # captures des cadrans pour les cartes produits
│   └── favicon.svg, .nojekyll
├── src/
│   ├── simulators/               # un module par montre + cadre d'intégration
│   │   ├── garmin.ts, coros.ts   # fiche de chaque montre (nom, couleur, commandes, chemin)
│   │   ├── registry.ts           # liste des montres, URL des simulateurs
│   │   └── SimulatorFrame.tsx    # iframe isolée, chargement, focus clavier
│   ├── components/
│   │   ├── layout/               # NavBar, Footer, Layout, PageHeader
│   │   └── ui/                   # Button, WatchCard, Section, ControlsList, Kbd, Icons
│   ├── pages/                    # HomePage, SimulatorPage, ComparePage, NotFoundPage
│   ├── data/comparison.ts        # tableau des 8 statistiques et scénarios à tester
│   └── styles/global.css         # identité visuelle du site
├── tests/e2e/                    # tests de bout en bout Playwright
├── scripts/integrate_simulators.py
├── scripts/garmin_menus_fr265.py  # menus Garmin façon vraie montre
├── scripts/garmin_fonctions_fr265.py, .js  # fonctions Garmin ajoutées (triathlon, sports, PacePro, widgets…)
├── scripts/coros_menus_pace4.py   # menus COROS façon vraie montre
├── scripts/coros_fonctions_pace4.py, .js  # fonctions COROS ajoutées (triathlon, multisport, piscine…)
└── .github/workflows/deploy.yml
```

### Pourquoi des iframes pour les simulateurs

Les deux simulateurs d'origine ne sont pas écrits en React : ce sont deux fichiers HTML autonomes en JavaScript natif, sans dépendance. Ils utilisent les mêmes noms de classes CSS (`.watch`, `.case`, `.strap`, `.stage`, `.panel`…), écoutent le clavier sur toute la page et lancent leurs propres minuteries. Les réécrire en React aurait fait perdre des fonctionnalités et du temps ; les mettre dans la même page aurait créé des conflits.

Chaque simulateur tourne donc dans sa propre iframe (même origine) :

- **CSS isolé** : le style du site ne touche pas l'interface Garmin ou COROS, et inversement.
- **JavaScript et état isolés** : chaque montre a ses variables, ses minuteries et son état. Garmin enregistre sous `fr265-sim-v1`, COROS sous `pace4-sim-v1` (sessionStorage).
- **Clavier séparé** : les raccourcis vont uniquement à la montre qui a le focus. Le comparateur indique « Clavier actif » sur la montre concernée.
- **Code d'origine préservé** : toutes les fonctions, menus, réglages et interactions restent identiques.

### Modifications apportées aux simulateurs

Seulement trois ajouts, appliqués par `scripts/integrate_simulators.py` :

1. Un petit script dans `<head>` qui active le mode comparateur quand l'URL contient `?embed=compare`.
2. Une feuille de style qui n'agit qu'en mode comparateur : le panneau de simulation passe sous la montre (on y accède en faisant défiler l'intérieur de la montre) et le titre COROS en double est masqué.
3. La fonction `fit()` de chaque simulateur tient compte de ce mode pour que la montre entière tienne dans la hauteur de son cadre.

Ouverts sans paramètre, les fichiers de `public/simulators/` se comportent exactement comme les originaux.

Pour mettre à jour un simulateur depuis une nouvelle version de son fichier HTML :

```bash
python3 scripts/integrate_simulators.py "<dossier des fichiers d'origine>" "."
python3 scripts/garmin_menus_fr265.py public/simulators/garmin/index.html
python3 scripts/garmin_fonctions_fr265.py public/simulators/garmin/index.html
python3 scripts/coros_menus_pace4.py public/simulators/coros/index.html
python3 scripts/coros_fonctions_pace4.py public/simulators/coros/index.html
```

Le second script redessine les menus Garmin pour qu'ils ressemblent à ceux de la vraie Forerunner 265 (listes avec bande colorée et trait oblique, liste des activités avec date et batterie, aperçus, menu des commandes en anneau, écran avant activité). Les fichiers d'origine du dossier parent gardent l'ancien rendu.

`garmin_fonctions_fr265.py` ajoute ensuite les fonctions décrites dans le [manuel français de la Forerunner 265](https://www8.garmin.com/manuals/webhelp/GUID-F41EAFB3-6CC9-42DE-9C6C-9E358DBB0671/FR-FR/) qui manquaient : triathlon et multisport (transitions, changement automatique, segments), sports supplémentaires, objectifs, PacePro, intervalles, écrans de données, widgets, commandes, horloges, historique et réglages. Il s'applique une seule fois, sur le fichier produit par `garmin_menus_fr265.py`. Ne sont pas simulés : Connect IQ, le paiement Garmin Pay, Messenger, les accessoires Varia et VIRB, LiveTrack et le suivi de la santé féminine.

### Ajouter une montre

1. Déposer le simulateur dans `public/simulators/<id>/index.html`.
2. Créer `src/simulators/<id>.ts` sur le modèle de `garmin.ts` et l'ajouter dans `registry.ts`.
3. Ajouter la route dans `src/App.tsx`.

## Tests

La suite Playwright vérifie le site construit dans un vrai navigateur (Chrome) :

```bash
npm run test:e2e
```

Elle couvre notamment : les cinq boutons Garmin (appuis courts et longs), un triathlon Garmin complet (transitions, annulation, résumé par segment), les menus Garmin ajoutés, la molette et les deux boutons COROS, chaque entrée du menu Garmin et de la boîte à outils COROS, les alertes cardiaques 145–155 bpm (chemin réel et déclenchement en course), les pages de données (y compris leur modification dans l'app COROS), le départ, le tour, la pause, la reprise, la fin et le résumé d'une course, l'indépendance des deux montres dans le comparateur (états, clavier, alertes, stockage), l'accès direct et l'actualisation de chaque URL, les images, et la version mobile (menu repliable, sélecteur de montre, état conservé en changeant de montre).

Variables utiles : `E2E_BASE_URL` pour tester une copie déjà servie (par exemple sous un sous-chemin comme GitHub Pages), `E2E_CHROME_PATH` pour choisir l'exécutable Chrome.

## Dépendances externes

Les polices sont chargées depuis Google Fonts (Inter et Space Grotesk pour le site, Roboto pour Garmin, Barlow pour COROS). Sans connexion, le site reste fonctionnel avec les polices système.
