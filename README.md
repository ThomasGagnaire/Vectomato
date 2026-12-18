<p align="center">
  <img src="assets/vectomato_logo_256.png" alt="Logo Vectomato : un pot en forme de tomate, dessiné comme un profil de céramique archéologique" width="140">
</p>

<h1 align="center">Vectomato</h1>

<p align="center">
  <b>Du contour d'un tesson au dessin DAO terminé, en un clic.</b><br>
  Profils de céramique archéologique pour <b>Adobe Illustrator</b> et <b>Affinity</b>.
</p>

<p align="center">
  <a href="README.md">🇬🇧 Read in English</a> ·
  <a href="Vectomato_guide.pdf">📘 Guide complet (PDF, FR + EN)</a> ·
  <a href="https://github.com/ThomasGagnaire/Vectomato/issues">🐞 Signaler un problème</a>
</p>

<p align="center">
  <a href="https://github.com/ThomasGagnaire/Vectomato/releases/latest/download/Vectomato-Illustrator.jsx"><img alt="Télécharger pour Illustrator" src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger-Adobe%20Illustrator%20(.jsx)-FF9A00?logo=adobeillustrator&logoColor=white"></a>
  <a href="https://github.com/ThomasGagnaire/Vectomato/releases/latest/download/Vectomato-Affinity.js"><img alt="Télécharger pour Affinity" src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger-Affinity%20(.js)-1B72BE"></a>
  <img alt="Langues" src="https://img.shields.io/badge/interface-FR%20%7C%20EN-4c9a6a">
  <img alt="Statut" src="https://img.shields.io/badge/statut-b%C3%AAta-orange">
</p>


<p align="center">
  <img src="docs/images/hero_before_after.png" alt="Avant et après : bord, fond, profil complet et panse, du contour dessiné à la main (1:1) au dessin DAO terminé (1/4)" width="860">
</p>

---

## De quoi s'agit-il ?

Dessiner un profil de céramique en DAO, c'est répéter la même manœuvre pour chaque tesson : symétriser la face externe, trouver le diamètre, tracer l'axe, les lignes du haut et du bas, la coupe, les traitements de surface, l'étiquette, tout réduire au 1/4, mettre tous les traits à 0,5 pt, puis ranger le résultat dans les bons calques.

**Vectomato le fait pour vous.** Sélectionnez un tracé ouvert (votre tesson dessiné à l'échelle 1:1), lancez le script, remplissez une seule fenêtre : le dessin fini est là, groupé, étiqueté, réduit, dans les bons calques, **sans reprise** ensuite.

## Fonctionnalités

- **Quatre types de tesson** : **bord**, **fond**, **profil complet** et **panse**.
- **Diamètre exact** à partir du point le plus haut, du plus bas, de la mi-hauteur, ou d'**un point que vous choisissez** (un point d'ancrage sélectionné avant de lancer).
- **Profil externe symétrique**, axe, ligne du haut, ligne du bas (une seule ligne droite au pied pour les profils complets), coupe et zones de traitement.
- **Traitements de surface** (externe / interne), **diamètre incertain** (rectangle blanc) et symboles de **finition** : tournée, non tournée, finie au tour.
- **Fonds et panses** : une **copie colorée** fermée (gris `#939598` par défaut) derrière le dessin, sans contour, pour y mettre la cuisson, etc.
- **Étiquette `structure.ID`** (ex. structure 736 + tesson 20 → **736.20**), en Myriad Pro 8 pt.
- **Calques par structure et US** : le dessin est groupé dans `736 ▸ 736.1`.
- **Sections noires et élévations**, rangées automatiquement sur des **planches A4**, classées par **type et typologie**.
- **Tout à 0,5 pt**, réduit au **1/4** par défaut (toute échelle est possible).
- **Interface bilingue** (français / anglais), au choix dans la fenêtre.
- Le même outil pour **Illustrator** (`Vectomato.jsx`) et **Affinity** (`Vectomato_Affinity.js`).

## Installation

### Adobe Illustrator

1. Fermez Illustrator et copiez `Vectomato.jsx` dans le dossier **Scripts** d'Illustrator (dans le dossier de l'application) :
   - **Windows** : `C:\Program Files\Adobe\Adobe Illustrator 2026\Presets\fr_FR\Scripts`
   - **macOS** : `/Applications/Adobe Illustrator 2026/Presets/fr_FR/Scripts`
2. Relancez Illustrator : **Fichier ▸ Scripts ▸ Vectomato** est maintenant dans le menu.

Pas de droits d'administrateur ? Gardez le fichier où vous voulez et lancez-le par **Fichier ▸ Scripts ▸ Autre script…** (<kbd>Ctrl</kbd>+<kbd>F12</kbd> / <kbd>Cmd</kbd>+<kbd>F12</kbd>).

**Lancement à une touche (facultatif) :** dans le panneau **Scripts d'action** (*Fenêtre ▸ Scripts d'action*), créez un script d'action, puis menu du panneau ▸ **Insérer une commande de menu…** et choisissez **Fichier ▸ Scripts ▸ Vectomato**. Donnez à l'action une touche de fonction. Détails dans le [guide](Vectomato_guide.pdf).

### Affinity

1. Dans Affinity, ouvrez **Réglages**, rubrique **Scripts**, et activez les scripts (désactivés par défaut).
2. Ouvrez **Fenêtre ▸ Scripting ▸ Éditeur de scripts** et créez un **Nouveau script**.
3. Collez tout le contenu de `Vectomato_Affinity.js`, puis **Enregistrer sous…** dans votre bibliothèque (nom : *Vectomato*).
4. Lancez-le depuis le panneau **Bibliothèque de scripts**. La première fois, Affinity demande de faire confiance au script : **Trust & Run**.

Affinity ne sait pas lire un point d'ancrage sélectionné : le départ du diamètre passe donc par un **objet repère** (voir plus bas).

## Démarrage rapide

1. **Préparez le tesson** : **un seul tracé ouvert** à l'échelle **1:1**, **lèvre en haut**, **face externe à gauche**, face interne à droite. Pour un fond ou une panse, joignez les deux faces en haut par une ligne droite (voir *Fonds et panses*).
2. **Sélectionnez-le** et lancez **Vectomato**.
3. **Remplissez la fenêtre** : type de tesson, diamètre (cm), structure, US, n° du tesson, échelle de sortie. Cliquez sur **OK**.

<p align="center">
  <img src="docs/images/il_window_fr.png" alt="La fenêtre de Vectomato dans Illustrator" width="420">
  &nbsp;&nbsp;
  <img src="docs/images/il_extras_fr.png" alt="L'onglet Compléments : section noire et élévation" width="420">
</p>

> **Essayez tout de suite :** le dossier [`examples/`](examples) contient cinq tessons prêts à l'emploi (SVG, tracé ouvert, 1:1). Ouvrez-en un dans Illustrator (il s'ouvre à la taille réelle : 1 unité = 1 pt) ou dans Affinity (vérifiez que le tracé importé garde sa taille réelle), sélectionnez le tracé, lancez Vectomato. Diamètres conseillés : bord **14 cm**, fond **12 cm**, bol complet **16 cm**, jarre complète **16 cm**, panse **9 cm**.

## Les quatre modes

| Tesson | Ce que vous dessinez (1:1) | Départ automatique du diamètre | Ce que le script construit |
|---|---|---|---|
| **Bord** | Lèvre en haut, face externe à gauche, face interne à droite ; la lèvre et la partie de panse dessinée | Point le plus haut | Ligne du haut continue, coupe à gauche, profil externe symétrique à droite, zones de traitement |
| **Fond** | Un tracé debout : face interne, **ligne droite en haut** (la cassure, horizontale ou inclinée jusqu'à 60° environ), face externe, pied et fond | Point le plus bas | Une **copie colorée** fermée sous le tesson, une **ligne du bas droite** (le dessous ne se voit pas de l'extérieur), **pas de trait du haut** |
| **Complet** | Le profil entier, de la lèvre au pied, lèvre en haut | Point le plus haut | Une ligne du haut continue, **une seule ligne du bas** droite à la hauteur du pied, zones de traitement des deux côtés |
| **Panse** | Un tracé : face externe, **ligne de jonction droite en haut** (horizontale ou inclinée jusqu'à 60° environ), face interne. Pas de lèvre, pas de fond | À mi-hauteur | **Ni ligne du haut ni ligne du bas** : seulement l'axe, le profil externe symétrique, les zones de traitement et la copie colorée derrière (sans contour) |

### D'où part le diamètre ?

- **Automatique** : point le plus haut (bord, complet), le plus bas (fond), mi-hauteur (panse).
- **Illustrator** : avec la **Sélection directe** (<kbd>A</kbd>), cliquez **un point d'ancrage** du tesson *avant* de lancer le script, puis choisissez *Point d'ancrage sélectionné avant le lancement* dans la fenêtre.
- **Affinity** : dessinez un petit **objet repère** (un point ou un court trait) à l'endroit où le diamètre a été pris, sélectionnez le tesson **et** le repère ensemble, lancez le script et choisissez *Objet repère*. Le repère n'est jamais modifié.

### Fonds et panses : la ligne de jonction

Pour un **fond** ou une **panse**, Vectomato a besoin d'une forme fermée pour fabriquer la copie colorée : les deux faces doivent donc être **jointes en haut par une ligne droite** (un seul tracé ouvert). Une fois le dessin fait :

1. Double-cliquez sur le groupe, puis, avec la **Sélection directe**, cliquez la ligne de jonction (dans le tracé nommé `section`) et supprimez-la.
2. La copie colorée reste : c'est **un objet à part**, placé derrière, et sa couleur continue de remplir le tesson, sans contour.

## Ce que vous obtenez

Un seul groupe, nommé comme l'étiquette, rangé dans des calques par structure et US :

```
736            ← calque de la structure
 └─ 736.1      ← sous-calque de l'US
     └─ 736.20 ← le groupe (nom = étiquette)
         ├─ Étiquette ID   Myriad Pro Regular 8 pt, #58595b, centrée sous l'axe
         ├─ section        le tesson d'origine, au premier plan
         ├─ Interruption de section   rectangle blanc (« diamètre incertain »)
         ├─ Profil externe + ligne du haut, ligne du haut intérieur, ligne du bas, axe
         ├─ Symbole « Tournée / Non tournée / Fini au tour » (si demandé)
         ├─ Tesson - fond coloré   copie fermée, sans contour, derrière (fonds, panses)
         └─ Traitement de surface interne / externe   tout au fond de la pile
```

Tout est réduit à l'échelle de sortie (1/4 par défaut) et **tous les traits sont à 0,5 pt**.

## Sections noires, élévations et planches

Dans l'onglet **Compléments**, cochez *Section noire* et/ou *Élévation*. Vectomato les range dans les **mêmes calques structure ▸ US** et les dispose aussi sur des **plans de travail A4** nommés **Section** et **Élévation**, créés à la première utilisation, **loin à droite** de vos propres plans :

- classés par **type**, puis par **typologie** (pas par structure : seuls les calques suivent la structure) ;
- une rangée par typologie, tessons alignés par le haut sur un fin trait gris, avec leur identifiant incliné à 45° ;
- six plans par rangée ; quand un plan est plein, un nouveau (« Section 2 », « Section 3 »…) est créé juste à côté, jusqu'à 18 plans A4.

<p align="center">
  <img src="docs/images/plate_section.png" alt="Une planche « Section » : sections noires classées par type et typologie" width="300">
  &nbsp;&nbsp;
  <img src="docs/images/plate_elevation_zoom.png" alt="Une planche « Élévation »" width="460">
</p>

## Réglages par défaut

En tête de `Vectomato.jsx` (constantes `PT.…` commentées) :

| Constante | Défaut | Rôle |
|---|---|---|
| `PT.ECHELLE_SORTIE_DEFAUT` | `4` | échelle de sortie proposée dans la fenêtre (4 = 1/4) |
| `PT.EPAISSEUR_TRAIT` | `0.5` | épaisseur finale de tous les traits (pt) |
| `PT.COULEUR_FOND_DEFAUT` | `939598` | couleur de la copie derrière les fonds et les panses |
| `PT.PLAN_LARGEUR / PT.PLAN_HAUTEUR` | A4 portrait | taille des planches |
| `PT.PLANS_PAR_RANGEE` | `6` | plans de travail par rangée |

## Dépannage

| Vous voyez… | Faites ceci |
|---|---|
| « Aucun point d'ancrage n'est sélectionné… » | Cochez *Automatique*, ou fermez la fenêtre, sélectionnez **un** point d'ancrage à la Sélection directe, puis relancez. |
| Deux plans de travail se chevauchent | Cela peut arriver si vous ajoutez ensuite vos propres plans à droite. Choisissez l'**outil Plan de travail** (<kbd>Maj</kbd>+<kbd>O</kbd>) et faites glisser le plan qui gêne vers un espace libre. Rien n'est abîmé ; les dessins suivent le plan tant que l'option *Déplacer/copier les objets avec le plan de travail* est active (par défaut). |
| « Le tesson est trop plat… » / « …trop petit » | Vérifiez le diamètre saisi (en cm) et que le tesson est à l'échelle **1:1**. |
| Affinity : rien ne se passe | Vérifiez que les scripts sont activés dans **Réglages ▸ Scripts**, et cliquez **Trust & Run** la première fois. |
| Affinity : passer en anglais | Activez **Interface en anglais** en haut de la page 1, puis cliquez sur **OK** (le changement a lieu après le OK). |

## Statut et retours

Vectomato est **jeune (bêta)** et évolue avec la manière dont les archéologues dessinent réellement. Si un résultat ne correspond pas à votre pratique, ou si un message s'affiche, [ouvrez une « issue »](https://github.com/ThomasGagnaire/Vectomato/issues/new/choose) en indiquant :

1. votre logiciel et sa version (Illustrator ou Affinity) ;
2. ce que vous aviez sélectionné et les options cochées ;
3. le texte exact du message et, sous Affinity, la ligne *« Détails pour le signalement »* ;
4. si possible, le tesson (un fichier `.ai`, `.afdesign` ou `.svg`).

## Fichiers

| Fichier | Rôle |
|---|---|
| `Vectomato.jsx` | le script Illustrator |
| `Vectomato_Affinity.js` | le script Affinity |
| `Vectomato_guide.pdf` | le guide complet bilingue, avec des exemples pas à pas |
| `examples/` | cinq tessons d'exemple pour essayer l'outil |
| `assets/` | le logo (PNG, 1024 / 512 / 256 / 128 px, et une version blanche) |

## Auteur

© **Thomas Gagnaire**, 2026. La version la plus récente est toujours ici : <https://github.com/ThomasGagnaire/Vectomato>.
