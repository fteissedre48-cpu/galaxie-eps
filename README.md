# Galaxie EPS SC

Application de suivi des séances d'EPS (badminton, escalade, musculation, acrosport).
Elle tient dans un seul fichier HTML qui fonctionne sans internet.

## Le fichier à utiliser

**`Galaxie_EPS_SC.html`** : c'est l'application. Il suffit de l'ouvrir dans Chrome ou Edge.
Ce fichier est **fabriqué automatiquement** : on ne le modifie pas à la main.

## Modifier l'application

Le code est rangé dans le dossier `src/` :

| Dossier | Contenu |
|---|---|
| `src/index.html` | la page (structure HTML) et la liste des morceaux à assembler |
| `src/css/` | les styles : `main.css` (base), `accueil.css`, `apparence.css` (thèmes clair/sombre, contrastes), `modules/` (escalade, musculation, acrosport)… |
| `src/js/` | le code : `badminton/` (8 fichiers), `escalade.js`, `musculation.js`, `acrosport.js`, `stockage.js`, `accessibilite.js`… |
| `src/epi/` | le logiciel EPI escalade Sacré-Cœur (copie de `EPI_Escalade.html`, dépôt `epi-escalade-SC`), intégré tel quel |
| `src/assets/` | les images (mur d'escalade, figures d'acrosport) et les polices Barlow |

Après une modification, reconstruire le fichier unique :

- double-cliquer sur **`build.cmd`**, ou
- dans PowerShell : `.\build.ps1`
- sous Linux, Mac ou dans une session Claude dans le cloud : `python3 build.py` (même résultat)

Le script assemble tout dans `Galaxie_EPS_SC.html` (images et polices comprises).

## Où sont enregistrées les données

Dans le navigateur, dans IndexedDB (base « galaxieEPS »), qui a beaucoup plus de place
que l'ancien stockage (localStorage). À la première ouverture de cette version, les données
d'une ancienne version (v129 et avant) sont recopiées automatiquement.
Pensez quand même à garder une sauvegarde dans un fichier (bouton « Enregistrer »).

## Anciennes sauvegardes

Toutes les sauvegardes passent par `src/js/badminton/05b-import-sauvegardes.js`, qui les complète et les convertit
au format actuel avant de les installer. En cas d'erreur, les données précédentes sont rétablies.
Règle à respecter : on ne renomme ni ne supprime jamais un champ enregistré sans ajouter sa conversion
(`normClassData`, `upgrade` pour la musculation, `importData` pour l'escalade et l'acrosport).

## Musculation : charge maximale

Elle est enregistrée dans `classes[id].max[élève]["machine|exercice"]` (liste de `{kg, w, r, ts, sid}`, la dernière compte : `w` kg soulevés `r` fois, `kg` = max estimé par la formule de Brzycki).

## Musculation : classement

Les points sont recalculés à partir des exercices notés (`ptsRaw`, `ptsDetail`) : rien n'est stocké, donc les anciennes
sauvegardes ont aussi leur classement. Seul le barème modifié par l'enseignant est enregistré (`room.pts`).

## Partager une salle ou un mur

Musculation > « Configuration de la salle », ou escalade > « Murs (SAE) et topos » : boutons Exporter / Importer.
Le fichier (`partial`, `share: "salle"` ou `"mur"`) ne contient aucun élève ; il s'ouvre aussi avec « Ouvrir » à l'accueil (`importShare`).
Salle importée : les exercices notés suivent leur machine ; les machines disparues sont gardées dans `room.old` (n° 200 et plus).
Mur importé : ajouté aux autres ; réimporter le même mur le met à jour.

## Musculation : rameur et gabarit

Coups de bras : `l.str` (avec `l.min` = durée estimée à 25 coups/min, pour les points). Taille et poids : `classes[id].body[élève]` (`{cm, kg, ts}`, le dernier compte) ; IMC lu selon l'âge et le sexe (seuils IOTF), utilisé par `propose`. Jamais affiché dans le classement.

## Version

Le numéro affiché à l'accueil est dans `src/index.html` (`class="appv"`). Le changer à chaque nouvelle version.

## Annuler

`src/js/annuler.js` : pile d'états en mémoire pour la classe affichée. Chaque activité fournit `undo` (`key`, `get`, `set`).

## Musculation : défis de classe

`cbad` (badges collectifs obtenus), `cobj` (paliers modifiés), `cdef` (défis ajoutés) dans chaque classe.

## Escalade : défis et objectifs

`src/js/escalade-objectifs.js` : défis de classe (`ED`), objectifs de l'élève (`EO`), même principe et mêmes champs (`cbad`, `cobj`, `cdef`) qu'en musculation.

## Musculation : saisie par téléphone (prototype)

`build.ps1` fabrique aussi le dossier `telephone/` (page de l'élève, à mettre en ligne en https). `qr-protocole.js` (QR et format des échanges) et `musculation-catalogue.js` sont partagés par les deux pages : après une modification, remettre le dossier en ligne.
Dans le logiciel : `musculation-qr.js`. Les résultats reviennent en chiffres (`771…`), avec un contrôle ; `c.qr` garde les entrées déjà reçues.

## v133

Musculation : gainage au tapis en durée (`l.dur`, secondes ; points « gain » toutes les 30 s). Escalade : mode `magique` (moulinette avec nœud magique ou élastique, bonus `magBonus`, 15 % par défaut, toujours sous le bonus en tête). Badminton : remise des points de toute la classe (`resetAll`, événements `kind:"reset"`).

## v134

Musculation : liste des élèves plus compacte (nom et badges sur une ligne, points sur une ligne, environ 43 px par élève) et colonne élargie à 370 px, la salle se resserre d’autant.

## v135

Fenêtres ＋/− des 4 activités : boutons ±10, ±20, ±30, ±50 ajoutés automatiquement après les nombres réglés (badminton, musculation, escalade dans `EPS_PM`, acrosport dans `openIndiv`).

## v136

Fichier obligatoire : au lancement, la fenêtre « Ouvrez votre fichier » ne se ferme qu’une fois un .json ouvert ou créé (`docReady`, `docReadyNow`). Ouvrir et Enregistrer sous partent du dossier du dernier fichier (`pickFile`, `startIn`).

## v137

Fenêtre de lancement : gros bouton « 📂 Ouvrir mon fichier .json » (`.doc-main`) au-dessus de Rouvrir et Créer. Départ : « Quitter le site ? » du navigateur dès qu’un fichier est ouvert ou modifié, et fenêtre `#leaveDlg` « N’oublie pas de faire Enregistrer sous » quand la souris sort par le haut (au plus une fois par minute).

## v138

Fenêtre de lancement : petite croix `#docSkip` pour la fermer sans fichier (test) ; elle ne se rouvre plus pendant cette visite (`docSkip`).

## v139

Mode sombre vérifié écran par écran (contrôle automatique du contraste + captures) : fenêtre ＋/− (boutons de points), catalogue des machines, boutons ＋/− de la salle, liens et chiffres bleu foncé, exercices d’escalade, numéros des cases d’acrosport, boutons rouges. Escalade : liste d’élèves compacte (2 lignes, 370 px), toutes les infos gardées.

## v140

Rappel « N’oublie pas de faire Enregistrer sous » : affiché en revenant à l’accueil (bouton Accueil ou clôture d’une séance, toutes activités) au lieu de la sortie de la souris par le haut. « Quitter le site ? » du navigateur inchangé.

## v141

Musculation et escalade : les badges obtenus s’affichent sur leur propre ligne, sous le nom de l’élève (ligne un peu plus haute, ~58 px ; sur 2 lignes si l’élève a beaucoup de badges). Sans badge, la ligne reste compacte.

## v142

Encart de l’élève sélectionné : les badges obtenus s’affichent en grand sous son nom (badminton : fiche de l’élève ; musculation : salle et séance ; escalade : mur et écran classe). Le titre de chaque badge apparaît au survol. L’acrosport n’a pas de badges individuels.

## v143

Les grands badges de l’encart (v142) sont retirés : le mur et la salle restent visibles. À la place, cliquer sur un élève de la liste (musculation, escalade) ouvre une petite bulle juste au-dessus de son nom : badges gagnés en couleur, badges à gagner en grisé. Elle se ferme avec ✕, Échap, un clic ailleurs ou en faisant défiler la liste.

## v144

Escalade : encart « Grimpeur » compact (nom plus petit, chiffres du jour sur une ligne, bouton « Voir la fiche » en haut à droite, barre Aujourd’hui/Mur sur une seule ligne). Le mur remonte d’environ 150 px quand on clique sur un élève.

## v145

Objectifs (escalade et musculation) : bouton « 🏫 Comparer les classes » dans le panneau 📊 Objectifs. Tableau des défis de classe (valeur, palier 🥉🥈🥇, palier suivant, total des badges de classe 🏆) pour les classes d’un même niveau, regroupées d’après leur nom (T-Pro1/T-Pro2…, 1 Pro 1/1 Pro 2…, 2 Pro 1/2 Pro 2…), ou pour toutes les classes. Onglets Escalade, Musculation, Badminton, Acrosport (ces deux derniers n’ont pas encore d’objectifs de classe).

## v146

Badminton : les médailles gagnées dans la séance (à côté du nom, dans le classement) sont dans des pastilles dorées de 28 px (au lieu de petites icônes de 19 px), jamais coupées ; le nom passe en « … » si la place manque. Version sombre et plein écran (38 px).

## v147

Escalade : bonus de points relevés à +80 % en tête (`leadBonus`) et +20 % en moulinette avec nœud magique (`magBonus`). Les classes qui avaient encore les anciennes valeurs par défaut (30 % et 15 %) passent aux nouvelles une fois (`bonusV:2`) ; un réglage modifié par l’enseignant est gardé.

## v148

Escalade : bonus en tête ramené à +50 % (`leadBonus`, migration `bonusV:3` : 30 ou 80 → 50, un autre réglage est gardé). Points d’une voie non terminée selon la hauteur (`partF`) : 1/4 → 10 %, moitié → 30 %, 3/4 → 50 %, jusqu’à 70 % juste sous le sommet ; le top donne 100 %. Avant : moitié des points × hauteur. Les points étant recalculés, l’historique suit le nouveau barème.

## v149

Accueil : en bas de la colonne « Choisir l’activité », un bloc **Gestion EPI** avec le bouton « EPI escalade Sacré-Cœur ». Il demande le code enseignant, puis ouvre le logiciel EPI en plein écran (bouton « ← Retour à Galaxie EPS » en haut). Le logiciel EPI est intégré tel quel (`src/epi/EPI_Escalade.html`, inséré par `"@raw:…"` dans `src/js/epi.js`) et garde ses propres données (clé `epi_escalade_sc_v1` du navigateur) et son propre bouton « Sauvegarder » : elles ne sont pas dans le fichier .json de Galaxie. Pour mettre à jour l’EPI, remplacer `src/epi/EPI_Escalade.html` puis reconstruire.

Nouveau script `build.py` : reconstruit le fichier sans Windows (résultat identique à `build.ps1`).
