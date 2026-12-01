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
| `src/assets/` | les images (mur d'escalade, figures d'acrosport) et les polices Barlow |

Après une modification, reconstruire le fichier unique :

- double-cliquer sur **`build.cmd`**, ou
- dans PowerShell : `.\build.ps1`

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
