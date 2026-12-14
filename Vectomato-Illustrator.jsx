//@target illustrator
/*
  Vectomato.jsx  -  Adobe Illustrator (ExtendScript)          (c) Thomas Gagnaire, 2026
  Outil de dessin de mobilier archeologique ceramique : profil de tesson (BORD, FOND ou PROFIL COMPLET), et planches
  de sections noires / elevations.

  Il reproduit automatiquement la manoeuvre manuelle (PDF J.pdf pour les bords, captures pour les fonds).
  Les courbes sont calculees directement (aucun Shape Builder, aucune copie manuelle) : les segments de
  Bezier du tesson sont conserves a l'identique.

  ============ 1. DESSIN DAO (onglet "Dessin DAO" de la fenetre) ============
  Le resultat est cree dans UN SEUL GROUPE (comme un Ctrl+G) qui contient aussi le tesson d'origine (renomme
  "section"). Le groupe porte le nom de l'etiquette. Il est range dans le calque de la STRUCTURE (ex. 736) >
  sous-calque de l'US (ex. 736.1) ; sans structure, il reste dans le calque du tesson. A l'interieur, chaque forme reste
  un trace SEPARE (double-clic sur le groupe pour les modifier une par une). Le tout est ensuite REDUIT a l'echelle
  1/4 (champ de la fenetre ; 1 = pas de reduction), puis TOUS les traits sont mis a 0,5 pt (sauf le contour blanc
  de 1 pt du rectangle "diametre incertain"). Les zones de traitement de surface sont tout au FOND de la pile du
  groupe. Ce qui est ajoute APRES la reduction (symbole de finition, etiquette) garde sa taille reelle.

  ---- BORD (tesson dessine "rebord en haut, face externe a gauche", UN trace ouvert) ----
    - Ligne du haut interieur            (ouvert, de la pointe interne + un petit vide, jusqu'a l'axe : ne touche pas le tesson)
    - Traitement de surface interne      (FERME, sans remplissage)   si la case est cochee
    - Traitement de surface externe      (FERME, sans remplissage)   si la case est cochee
    - Profil externe + ligne du haut     (ouvert, UN seul trace : courbe d'origine symetrique + ligne du haut
                                          exterieure ; JAMAIS de ligne du bas)
    - Axe                                (ouvert, haut -> bas)       TOUJOURS cree (meme avec un traitement de surface)
    Le decalage des traitements vers le centre est exprime en largeurs de tesson, avec un plancher
    (PT.ECH_MIN_*) : un petit diametre ne provoque plus d'erreur, le traitement n'est jamais plus central
    que sur le PDF.
    CONVENTION : tesson dessine levre en haut, face EXTERNE a GAUCHE, face INTERNE a DROITE. Le script ne devine pas la
    forme du vase : il compare, a hauteur egale sous la levre, la position des deux faces et prend celle de GAUCHE comme
    externe. Un bord rentrant (ecuelle), evase, en crochet ou un profil en S ne change donc rien ; seul le sens du
    trace (de haut en bas ou de bas en haut) est indifferent. Dessin obtenu : face INTERNE (coupe) a gauche de l'axe,
    profil EXTERNE symetrique a droite, comme sur les planches publiees.
    Limite : la levre doit etre le point le plus haut du tesson (levre non repliee au-dela de l'horizontale).

  ---- FOND (tesson dessine DEBOUT, comme sur les captures : UN seul trace OUVERT = face interne, ligne
       droite en haut, face externe, pied, fond ; la ligne droite du haut est reconnue automatiquement : horizontale
       OU oblique, jusqu'a PT.PENTE_HAUT_MAX, a condition de former un coin avec les deux faces) ----
    - Tesson - fond colore               (copie FERMEE du tesson, remplie, SANS contour, SOUS le tesson ;
                                          couleur = champ "Couleur du fond", hex, vide = pas de copie)
    - le tesson d'origine reste OUVERT : contour 0,5 pt seulement, sans remplissage, au premier plan
    - Ligne du fond (coupe)              (ouvert : ligne DROITE a la hauteur du point le plus bas, qui demarre SOUS le tesson
                                          (pied + 0,2 x largeur du tesson, comme sur l'exemple de l'enseignant) et va jusqu'a l'axe)
    - Ligne du fond + profil externe     (ouvert, UN seul trace : de l'AXE au pied symetrique (ligne droite), puis profil
                                          externe symetrique ; il ne deborde jamais a gauche de l'axe median ;
                                          vue EXTERIEURE : le dessous du fond et ses rainures ne sont PAS reproduits.
                                          Le pied = dernier minimum local de hauteur de la face externe, a moins de
                                          PT.TOL_PIED x hauteur du point le plus bas)
    - Traitement de surface interne / externe (FERMES, sans remplissage) si les cases sont cochees
    - Axe                                TOUJOURS cree

  ---- PROFIL COMPLET (bouton "Complet" : bord + fond dans UN seul trace ouvert, levre en haut, pied en bas) ----
    Le haut se calcule comme un bord (ligne du haut continue jusqu'au bord de la levre, profil externe symetrique,
    zones de traitement), le bas comme un fond (vue EXTERIEURE) : la ligne du bas est UNE droite horizontale, au niveau
    du pied, qui demarre sous le tesson (pied + 0,2 x largeur), traverse l'axe et rejoint le pied symetrique, comme sur
    les planches de reference. Elements : "Ligne du bas (coupe)", "Ligne du bas + profil externe + ligne du haut"
    (UN trace ouvert : de l'axe en bas, le long de la ligne du bas, du profil externe symetrique, puis de la ligne du
    haut jusqu'a l'axe), "Ligne du haut int\u00e9rieur", "Axe", zones de traitement fermees. Elevation : silhouette FERMEE
    (profil externe, ligne du bas droite, profil symetrique, ligne du haut).

  ---- OPTIONS ----
    - Diametre incertain : rectangle blanc (remplissage blanc + CONTOUR blanc de 1 pt qui masque le trait du haut de
      la coupe) a l'INTERIEUR, exactement sur la hauteur du dessin (il ne depasse jamais vers le haut : les
      alignements restent possibles), devant les lignes et les zones, derriere le tesson ; largeur
      PT.INTERRUPTION_LARGEUR (pt finals) ou 45 % de la place disponible si elle est plus etroite.
    - Finition : Tournee = barre simple (axe) ; Non tournee = symbole "Asset 2" ; Finie au tour = "Asset 1"
      (bord droit sur l'axe, centre a PT.SYMBOLE_CENTRE pt sous la ligne du haut, taille d'origine).
    - Etiquette = STRUCTURE.ID (structure 736 + tesson 20 -> "736.20" ; sans structure : l'ID tel quel). Texte "point"
      Myriad Pro Regular 8 pt, #58595b, POINT D'ANCRAGE sur le bas de l'axe, justification centree (paragraphe),
      decalage de ligne de base -8 pt (caractere) : on peut changer la taille ou le texte, l'etiquette reste centree
      sous l'axe. Creee APRES la reduction, dans le groupe ; vide = pas d'etiquette. Les sections noires (etiquette
      inclinee) et les ELEVATIONS (etiquette centree sous la silhouette) portent la meme etiquette.
    - Calques : structure (calque) > US (sous-calque). L'US peut etre saisie "1" ou "736.1" (-> calque "736.1").
    - Echelle de sortie : 4 = 1/4 ; 1 = pas de reduction.
    - Point de depart du diametre : le point d'ancrage selectionne a la Selection directe ; sinon le point le plus
      HAUT (bord) ou le plus BAS (fond). Le diametre est exact : distance entre ce point et son symetrique.

  ============ 2. PLANCHES (onglet "Complements") ============
  Section noire (copie fermee du tesson, noire, sans contour, + etiquette inclinee a 45 degres au-dessus du point le
  plus haut, le tout dans UN groupe nomme comme l'etiquette) et vue en ELEVATION (profil externe a gauche + son
  symetrique a droite, sans la coupe : un seul trace ouvert, 0,5 pt, + etiquette centree dessous) sont crees dans
  les MEMES calques que le dessin DAO (structure > US, voir plus haut) et rangees sur des PLANS DE TRAVAIL A PART.
  Deux choses distinctes :
    - les CALQUES suivent la STRUCTURE et l'US (chaque tesson est dans le calque de sa structure) ;
    - le CLASSEMENT sur la planche suit le TYPE (DI.3, Jt.2...) et la TYPOLOGIE (a, b, c...) saisis dans la fenetre.
  Chaque groupe porte dans sa note (panneau Attributs) "Vectomato:section" ou "Vectomato:elevation", suivi de son
  type, de sa typologie et de son horodatage : c'est ce qui le distingue du dessin DAO (qui partage le calque et n'est
  jamais deplace) et ce qui le classe, quel que soit son calque.
    - Le plan de travail "Section" (resp. "Elevation") est cree au premier usage, LOIN a droite de tout ce qui existe
      (PT.PLAN_DISTANCE) ; "Elevation" est dans une bande plus basse (memes colonnes). Quand un plan est plein, le
      suivant ("Section 2", "Section 3"...) est cree juste a cote (PT.PLANS_PAR_RANGEE par rangee, puis une rangee
      en dessous). Les plans de travail sont au format A4 portrait (PT.PLAN_LARGEUR / PT.PLAN_HAUTEUR) ; la planche
      "Section" peut compter 18 plans (6 par rangee, 3 rangees), au-dela le script s'arrete avec un message clair.
    - Rangement AUTOMATIQUE a chaque lancement : types dans l'ordre naturel (DI.2 avant DI.10 ; "Indeterminee" en
      dernier) ; titre du type (gras italique + filet) ; nom de la typologie dans la colonne de gauche (la colonne
      s'elargit pour les noms longs) ; les groupes d'une meme typologie alignes par le HAUT (section) ou par le HAUT /
      le BAS de la silhouette (elevation d'un bord / d'un fond) sur une fine ligne grise, dans l'ordre de creation,
      avec retour a la ligne ; typologie vide en premier ; titre et nom repetes en tete d'un nouveau plan. Les titres
      et lignes sont dessines dans un calque a part, du nom de la planche ("Section" / "Elevation"), et nommes
      "[auto] <planche> - ..." : ils sont refaits a chaque rangement. ATTENTION : un deplacement a la main des
      groupes de ces planches est annule au lancement suivant.
    - Structure facultative : vide = calque "Sans structure" pour les sections / elevations (le dessin DAO reste alors
      dans le calque du tesson). Si une structure est indiquee, le numero du tesson (ID) est obligatoire. Le type est
      obligatoire (ou case "Indeterminee").
    - SANS dessin DAO : decocher "Creer le dessin DAO" pour generer seulement la section / l'elevation a partir d'un
      tesson deja dessine (dessins anterieurs a l'outil). Le tesson n'est pas modifie. Indiquer l'echelle actuelle du
      tesson (1 = taille reelle, 4 = deja au 1/4) ; l'elevation exige le diametre.

  UTILISATION
    - Selectionner le tesson (un seul trace ouvert, echelle 1:1 pour le dessin DAO).
    - Facultatif : avec l'outil Selection directe (A), cliquer le point d'ancrage d'ou part le trait de diametre.
    - Fichier > Scripts > Autre script... (Ctrl+F12), choisir ce fichier.
    - Remplir la fenetre ; OK. En cas d'erreur, tout est defait (rien ne reste a moitie cree : calques crees retires,
      tesson remis dans son calque, a sa taille et avec son contour d'origine).

  Le dessin est suppose a l'echelle 1:1 (1 cm du document = 1 cm reel). Pour un autre rapport, changer
  PT.ECHELLE ci-dessous (0.5 pour du 1:2, etc.).
  Valeurs a ajuster si besoin : PT.OFF_* / PT.ECH_MIN_* (position des traitements), PT.VIDE_HAUT / PT.VIDE_FOND
  (vides), PT.INTERRUPTION_*, PT.SYMBOLE_CENTRE, PT.ETIQUETTE_*, PT.ETIQ_INCL_* (etiquette inclinee), PT.PLAN_* /
  PT.COL_LIBELLE / PT.ECART_* / PT.TITRE_* (planches), PT.COULEUR_FOND_DEFAUT.
*/

var PT = {};

PT.ECHELLE = 1;               // 1 = dessin a l'echelle 1:1
PT.PT_PAR_CM = 72 / 2.54;     // points Illustrator par cm
PT.TOL_TOP = 0.02;            // tolerance (pt) pour reconnaitre la ligne de contact du haut
PT.OFF_EXT_DEFAUT = 1.86;     // BORD : decalage vers le centre, traitement externe, en x largeur du tesson (mesure sur le PDF)
PT.OFF_INT_DEFAUT = 1.22;     // BORD : idem, traitement interne
PT.ECH_MIN_EXT = 0.64;        // BORD : echelle horizontale MINI du traitement externe (valeur du PDF) : jamais plus central
PT.ECH_MIN_INT = 0.75;        // BORD : idem, traitement interne (0,757 sur le PDF)
PT.OFF_EXT_FOND = 0.95;       // FOND : decalage vers le centre, traitement externe, en x largeur du tesson (mesure sur les captures)
PT.OFF_INT_FOND = 0.45;       // FOND : idem, traitement interne
PT.ECH_MIN_EXT_FOND = 0.76;   // FOND : echelle horizontale mini, traitement externe (0,76 sur les captures)
PT.ECH_MIN_INT_FOND = 0.83;   // FOND : idem, traitement interne (0,83-0,85 sur les captures)
PT.VIDE_HAUT = 0.5;           // BORD : la ligne du haut interieure demarre a la pointe interne + 0,5 x largeur du tesson (ne touche pas le tesson)
PT.VIDE_FOND = 0.15;          // FOND : zone libre a l'interieur (interruption de section) : commence a l'extremite du tesson + 0,15 x largeur du tesson
PT.DEBUT_LIGNE_FOND = 0.2;    // FOND : la ligne du fond (coupe) demarre SOUS le tesson, au pied + 0,2 x largeur du tesson (comme sur l'exemple de l'enseignant)
PT.PENTE_HAUT_MAX = 1.7;      // FOND : pente maxi (|dy| / |dx|) de la ligne du haut quand elle est OBLIQUE (cassure inclinee) : 1,7 = environ 60 degres
PT.CREUX_SOMMET = 0.12;       // BORD : creux au sommet de la levre (bosse puis creux avant la pointe) comble s'il fait moins de 12 % de la hauteur
PT.PENTE_SOMMET = 0.35;       // BORD : ... et si le dessus de la levre entre la bosse et la pointe est a peu pres plat (pente maxi 0,35 = 19 degres)
PT.TOL_PIED = 0.015;          // FOND : le pied (point d'appui exterieur) est cherche a moins de 1,5 % de la hauteur du point le plus bas
PT.EPAISSEUR_TRAIT = 0.5;       // epaisseur (contour) finale de TOUS les traits, en points
PT.ECHELLE_SORTIE_DEFAUT = 4;  // le resultat est reduit a l'echelle 1/4 (modifiable dans la fenetre)
PT.COULEUR_FOND_DEFAUT = "939598";  // couleur par defaut de la copie coloree du fond (gris K50) ; modifiable dans la fenetre
PT.INTERRUPTION_LARGEUR = 20;  // largeur du rectangle blanc (diametre incertain), en pt FINAUX (apres reduction)
PT.INTERRUPTION_CONTOUR = 1;   // le rectangle blanc a un contour BLANC de 1 pt (il masque ainsi le trait du haut) ; sa geometrie ne depasse pas du dessin
PT.SYMBOLE_CENTRE = 4.25;      // centre du symbole de finition, en pt finals sous la ligne du haut
PT.ETIQUETTE_TAILLE = 8;       // etiquette : corps 8 pt
PT.ETIQUETTE_DECALAGE = -8;    // etiquette : point d'ancrage sur le bas de l'axe, centree, decalage de ligne de base (caractere) de -8 pt
PT.ETIQ_INCL_ANGLE = 45;       // section noire : etiquette inclinee de 45 degres
PT.ETIQ_INCL_ECART = 2;        // section noire : ecart (pt finals) entre le haut de la section et le coin de l'etiquette
PT.PLAN_LARGEUR = 595.276;     // planches : plans de travail "Section" / "Elevation" : A4 portrait (210 x 297 mm), en pt
PT.PLAN_HAUTEUR = 841.89;
PT.PLAN_MARGE = 40;            // marge interieure d'un plan de travail
PT.PLAN_ECART = 50;            // espace entre deux plans de travail successifs (la suite se cree a droite)
PT.PLAN_DISTANCE = 1500;       // distance entre le PREMIER plan de travail d'une planche et tout ce qui existe deja
PT.PLANS_PAR_RANGEE = 6;       // plans de travail d'une planche : 6 par rangee, puis une nouvelle rangee EN DESSOUS (reste dans le canevas d'Illustrator)
PT.PLAN_RANGEES_RESERVEES = 3; // rangees reservees a la planche "Section" avant la bande "Elevation" (placee plus bas) : 6 x 3 = 18 plans A4
PT.PLAN_ECART_BANDE = 400;     // espace entre la derniere rangee reservee a "Section" et la 1re rangee de "Elevation"
PT.COL_LIBELLE = 36;           // colonne de gauche reservee au nom de la typologie (a, b, c...)
PT.ECART_X = 14;               // espace horizontal entre deux groupes d'une meme rangee
PT.ECART_LIGNE = 14;           // espace vertical entre deux lignes d'une meme typologie
PT.ECART_RANGEE = 8;           // espace vertical entre deux typologies
PT.ECART_TYPE = 20;            // espace vertical entre deux types
PT.TITRE_TYPE_TAILLE = 22;     // titre du type (DI.3...) : corps en pt
PT.TITRE_TYPO_TAILLE = 16;     // nom de la typologie (a, b, c...) : corps en pt
PT.TITRE_HAUTEUR = 38;         // hauteur reservee au titre d'un type (texte + filet)
PT.AUTO = "[auto] ";           // prefixe des decors dessines par le script (titres, filets) : refaits a chaque rangement
PT.NOM_APPLI = "Vectomato";
PT.COPYRIGHT = "\u00a9 Thomas Gagnaire, 2026";
PT.NOM_SECTION = "Section";         // nom (de base) des plans de travail "Section", "Section 2"...
PT.NOM_ELEVATION = "\u00c9l\u00e9vation";
PT.NOM_SANS_STRUCTURE = "Sans structure";   // calque des sections / elevations quand aucune structure n'est indique
PT.NOM_INDETERMINE = "Ind\u00e9termin\u00e9e";   // type "indetermine" : toujours en dernier sur les planchese
PT.NOM_FORME = "Section noire";   // nom de la forme noire dans son groupe (sert de repere d'alignement)
PT.NOM_SILHOUETTE = "\u00c9l\u00e9vation";   // nom du trace de la silhouette dans le groupe d'une elevation
PT.TAG_SECTION = "Vectomato:section";       // note (panneau Attributs) d'un groupe "section noire" : c'est elle qui permet de le ranger
PT.TAG_ELEVATION = "Vectomato:elevation";   // idem pour une elevation ; suivie de ":bas" (fond : pose sur sa ligne de sol) ou ":haut"
PT.POLICES_TITRE = ["Arial-BoldItalicMT", "ArialMT-BoldItalic", "Arial-BoldItalic", "Helvetica-BoldOblique"];
PT.ETIQUETTE_POLICE = "MyriadPro-Regular";

/* ------------------------------------------------------------------ */
/*  Geometrie pure (aucune dependance a Illustrator)                   */
/*  Un segment = [P0, P1, P2, P3] (Bezier cubique), un chemin = [seg]  */
/*  Repere "canonique" : y vers le haut, bord en haut, exterieur a     */
/*  gauche du tesson.                                                  */
/* ------------------------------------------------------------------ */

PT.lerp = function (p, q, t) {
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
};

PT.bezAt = function (s, t) {
    var u = 1 - t;
    var a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * s[0][0] + b * s[1][0] + c * s[2][0] + d * s[3][0],
            a * s[0][1] + b * s[1][1] + c * s[2][1] + d * s[3][1]];
};

PT.splitSeg = function (s, t) {
    var p01 = PT.lerp(s[0], s[1], t);
    var p12 = PT.lerp(s[1], s[2], t);
    var p23 = PT.lerp(s[2], s[3], t);
    var p012 = PT.lerp(p01, p12, t);
    var p123 = PT.lerp(p12, p23, t);
    var m = PT.lerp(p012, p123, t);
    return [[s[0], p01, p012, m], [m, p123, p23, s[3]]];
};

PT.line = function (p, q) {
    return [[p[0], p[1]], [p[0], p[1]], [q[0], q[1]], [q[0], q[1]]];
};

// parametres t (0, 1 et extrema locaux) de la coordonnee k (0 = x, 1 = y)
PT.extremaT = function (s, k) {
    var d0 = s[1][k] - s[0][k], d1 = s[2][k] - s[1][k], d2 = s[3][k] - s[2][k];
    var a = d0 - 2 * d1 + d2, b = 2 * (d1 - d0), c = d0;
    var ts = [0, 1], r, disc, sq;
    if (Math.abs(a) < 1e-12) {
        if (Math.abs(b) > 1e-12) {
            r = -c / b;
            if (r > 0 && r < 1) { ts.push(r); }
        }
    } else {
        disc = b * b - 4 * a * c;
        if (disc >= 0) {
            sq = Math.sqrt(disc);
            r = (-b + sq) / (2 * a);
            if (r > 0 && r < 1) { ts.push(r); }
            r = (-b - sq) / (2 * a);
            if (r > 0 && r < 1) { ts.push(r); }
        }
    }
    return ts;
};

PT.pathExtent = function (segs, k) {
    var mn = Infinity, mx = -Infinity, i, j, ts, v;
    for (i = 0; i < segs.length; i++) {
        ts = PT.extremaT(segs[i], k);
        for (j = 0; j < ts.length; j++) {
            v = PT.bezAt(segs[i], ts[j])[k];
            if (v < mn) { mn = v; }
            if (v > mx) { mx = v; }
        }
    }
    return {min: mn, max: mx};
};

// premiere position {i, t} du chemin ou y >= thr
// Sommet de la levre. En vue exterieure, le trait du haut va jusqu'au BORD de la levre : si, juste avant la pointe (le
// point a la hauteur T), le dessus de la levre est creuse (une BOSSE au bord, puis un creux, puis la pointe), le trace
// est coupe a la bosse, qui est remontee a la hauteur T. Le trait du haut est ainsi continu jusqu'au bord, sans
// renfoncement. Garde-fous : la bosse et le creux sont a moins de PT.CREUX_SOMMET x hauteur du haut, et le dessus entre
// la bosse et la pointe est a peu pres plat (pente <= PT.PENTE_SOMMET) : une nervure ou une gorge sous la levre (qui
// monte presque verticalement vers la pointe) n'est donc jamais aplatie.
// path : segments dont le dernier point est la pointe (y = T). Retourne le trace (coupe et remonte, ou inchange).
PT.lisserSommet = function (path, T, H) {
    var band = PT.CREUX_SOMMET * H, N = 40, pts = [], i, j, k, s, ts, t, p, ymin, dx, dy, pk = null, last, parts, stop = false, ys;
    if (path.length === 0 || !(H > 0)) { return path; }
    // echantillons de la pointe vers le debut du trace
    for (i = path.length - 1; i >= 0 && !stop; i--) {
        s = path[i];
        ts = PT.extremaT(s, 1);
        for (j = 1; j < N; j++) { ts.push(j / N); }
        ts.sort(function (a, b) { return b - a; });
        for (j = 0; j < ts.length; j++) {
            t = ts[j];
            if (t >= 1 - 1e-12 && i < path.length - 1) { continue; }
            if (j > 0 && Math.abs(ts[j] - ts[j - 1]) < 1e-12) { continue; }
            p = PT.bezAt(s, t);
            pts.push({i: i, t: t, x: p[0], y: p[1]});
            if (p[1] < T - band - 1e-9) { stop = true; break; }
        }
    }
    ys = [];
    for (k = 0; k < pts.length; k++) { ys.push(pts[k].y); }
    for (k = 1; k + 1 < pts.length && pk === null; k++) {
        if (!(ys[k] > ys[k - 1] + 1e-9 && ys[k] >= ys[k + 1] - 1e-12)) { continue; }     // maximum local
        if (T - ys[k] < 1e-6 || T - ys[k] > band) { continue; }
        ymin = ys[0];
        for (j = 1; j < k; j++) { if (ys[j] < ymin) { ymin = ys[j]; } }
        if (ys[k] - ymin > band) { continue; }                                          // creux trop profond : ce n'est pas un simple renfoncement
        dx = Math.abs(pts[0].x - pts[k].x);
        dy = T - ys[k];
        if (dx < 1e-9 || dy / dx > PT.PENTE_SOMMET) { continue; }                       // dessus de la levre pas assez plat
        pk = pts[k];
    }
    if (pk === null) { return path; }
    parts = PT.splitPathAt(path, {i: pk.i, t: pk.t})[0];
    if (parts.length === 0) { return path; }
    last = parts[parts.length - 1];
    dy = T - pk.y;
    parts[parts.length - 1] = [last[0], last[1], [last[2][0], last[2][1] + dy], [last[3][0], last[3][1] + dy]];
    return parts;
};

PT.firstAtOrAbove = function (segs, thr) {
    var N = 64, i, j, it, s, ts, t, f, prevT, lo, hi, mid;
    for (i = 0; i < segs.length; i++) {
        s = segs[i];
        ts = PT.extremaT(s, 1);
        for (j = 1; j < N; j++) { ts.push(j / N); }
        ts.sort(function (a, b) { return a - b; });
        prevT = null;
        for (j = 0; j < ts.length; j++) {
            t = ts[j];
            f = PT.bezAt(s, t)[1] - thr;
            if (f >= 0) {
                if (prevT === null) { return {i: i, t: t}; }
                lo = prevT; hi = t;
                for (it = 0; it < 60; it++) {
                    mid = (lo + hi) / 2;
                    if (PT.bezAt(s, mid)[1] - thr >= 0) { hi = mid; } else { lo = mid; }
                }
                return {i: i, t: hi};
            }
            prevT = t;
        }
    }
    return null;
};

PT.splitPathAt = function (segs, pos) {
    var before = [], after = [], i, parts, s = segs[pos.i];
    for (i = 0; i < pos.i; i++) { before.push(segs[i]); }
    if (pos.t <= 1e-6) {
        after.push(s);
    } else if (pos.t >= 1 - 1e-6) {
        before.push(s);
    } else {
        parts = PT.splitSeg(s, pos.t);
        before.push(parts[0]);
        after.push(parts[1]);
    }
    for (i = pos.i + 1; i < segs.length; i++) { after.push(segs[i]); }
    return [before, after];
};

PT.reversePath = function (segs) {
    var out = [], i, s;
    for (i = segs.length - 1; i >= 0; i--) {
        s = segs[i];
        out.push([s[3], s[2], s[1], s[0]]);
    }
    return out;
};

PT.mapX = function (segs, fn) {
    var out = [], i, j, s, q;
    for (i = 0; i < segs.length; i++) {
        s = segs[i];
        q = [];
        for (j = 0; j < 4; j++) { q.push([fn(s[j][0]), s[j][1]]); }
        out.push(q);
    }
    return out;
};

// symetrie par rapport a la verticale x = xc
PT.reflectX = function (segs, xc) {
    return PT.mapX(segs, function (x) { return 2 * xc - x; });
};

// mise a l'echelle horizontale s, centre sur x = xc ("raccourcir vers le centre")
PT.scaleX = function (segs, xc, s) {
    return PT.mapX(segs, function (x) { return xc + s * (x - xc); });
};

PT.addLine = function (out, p, q) {
    if (Math.abs(p[0] - q[0]) > 1e-6 || Math.abs(p[1] - q[1]) > 1e-6) {
        out.push(PT.line(p, q));
    }
};

// x d'une "jambe" (chemin qui part du sommet et descend) au niveau y : premier passage en descendant
PT.xAuNiveau = function (leg, y) {
    var N = 48, i, j, prev, cur, t;
    for (i = 0; i < leg.length; i++) {
        prev = PT.bezAt(leg[i], 0);
        if (prev[1] <= y) { return prev[0]; }
        for (j = 1; j <= N; j++) {
            cur = PT.bezAt(leg[i], j / N);
            if (cur[1] <= y) {
                t = (prev[1] - y) / (prev[1] - cur[1]);
                return prev[0] + t * (cur[0] - prev[0]);
            }
            prev = cur;
        }
    }
    return null;
};

// Remet le tesson dans le sens "face EXTERNE (a gauche) en premier, puis la levre, puis face interne".
// Le sens n'est PAS devine d'apres les extremites du trace (un profil complet a un pied qui les rend trompeuses),
// ni d'apres la forme du vase : on applique la CONVENTION du tesson (face externe a GAUCHE). On compare, a hauteurs
// egales sous le sommet, la position des deux faces qui partent de la levre ; la face la plus a gauche est l'externe
// (valable aussi pour un bord rentrant, evase ou en crochet : la paroi n'a jamais besoin d'etre verticale).
PT.orienter = function (segs) {
    var n = segs.length, T = PT.pathExtent(segs, 1).max, thr = T - PT.TOL_TOP, rev = PT.reversePath(segs);
    var posA = PT.firstAtOrAbove(segs, thr), posB = PT.firstAtOrAbove(rev, thr), legA, legB, dA, dB, d, k, y, xA, xB, sum = 0, cnt = 0;
    if (!posA || !posB) { throw new Error("Impossible de trouver le haut du tesson."); }
    legA = PT.reversePath(PT.splitPathAt(segs, posA)[0]);     // du sommet vers l'extremite de DEPART du trace
    legB = PT.reversePath(PT.splitPathAt(rev, posB)[0]);      // du sommet vers l'extremite de FIN du trace
    if (legA.length === 0 || legB.length === 0) {
        throw new Error("Le point le plus haut du tesson est une extr\u00e9mit\u00e9 du trac\u00e9. Le tesson doit former une l\u00e8vre : une ligne qui monte, contourne la l\u00e8vre, puis redescend.");
    }
    dA = T - PT.pathExtent(legA, 1).min;
    dB = T - PT.pathExtent(legB, 1).min;
    d = Math.min(dA, dB);
    for (k = 1; k <= 16; k++) {
        y = T - d * k / 17;
        xA = PT.xAuNiveau(legA, y);
        xB = PT.xAuNiveau(legB, y);
        if (xA !== null && xB !== null) { sum += xA - xB; cnt++; }
    }
    if (cnt === 0 || Math.abs(sum / cnt) < 1e-6) {
        throw new Error("Impossible de distinguer la face externe de la face interne du tesson (les deux faces sont confondues sous la l\u00e8vre).");
    }
    return (sum / cnt > 0) ? PT.reversePath(segs) : segs;     // le depart du trace doit etre a GAUCHE (face externe)
};

// Point le plus haut du chemin (a egalite, le plus a gauche) : [x, y]
PT.pointHaut = function (segs) {
    var best = null, i, j, ts, p;
    for (i = 0; i < segs.length; i++) {
        ts = PT.extremaT(segs[i], 1);
        for (j = 0; j < ts.length; j++) {
            p = PT.bezAt(segs[i], ts[j]);
            if (best === null || p[1] > best[1] + 0.05 || (Math.abs(p[1] - best[1]) <= 0.05 && p[0] < best[0])) { best = p; }
        }
    }
    return best;
};

/*
  Calcul complet du profil.
    segs : tesson (chemin ouvert) dans le repere canonique
    o    : {rayon, ancreX (nombre ou null), exterieur, interieur, offExt, offInt}
           (offExt / offInt : decalage vers le centre, en multiples de la largeur du tesson)
  Retour : {elements: [{nom, segs, ferme}], T, Bt, xa, xc, xr, xt (pointe du profil externe), xl (depart ligne), W, sE, sI}
           ferme = true : forme fermee (le dernier point est relie au premier par la ligne du haut)
*/
PT.compute = function (segs, o) {
    var n = segs.length, i, T, Bt, X, thr, posOut, rev, posRev, posIn, hautPt;
    var O, I, xa, r, xc, xr, Om, Is, Oext, topStart, out, cur, e, f, elements, W, sE, sI, tipO, tipM, tipI, lim;

    if (n < 1) { throw new Error("Le tesson ne contient aucun segment."); }
    T = PT.pathExtent(segs, 1).max;
    Bt = PT.pathExtent(segs, 1).min;
    X = PT.pathExtent(segs, 0);
    if (T - Bt < 1) { throw new Error("Le tesson est trop plat pour \u00eatre trait\u00e9."); }
    segs = PT.orienter(segs);                                  // apres : de la face externe (gauche) vers l'interne
    hautPt = PT.pointHaut(segs);                               // point sommital (depart automatique du diametre)

    thr = T - PT.TOL_TOP;
    posOut = PT.firstAtOrAbove(segs, thr);
    rev = PT.reversePath(segs);
    posRev = PT.firstAtOrAbove(rev, thr);
    if (!posOut || !posRev) { throw new Error("Impossible de trouver le haut du tesson."); }
    posIn = {i: n - 1 - posRev.i, t: 1 - posRev.t};

    O = PT.splitPathAt(segs, posOut)[0];   // face externe : extremite basse -> haut de la levre
    I = PT.splitPathAt(segs, posIn)[1];    // face interne : haut de la levre -> extremite basse
    if (O.length === 0 || I.length === 0) {
        throw new Error("Le point le plus haut du tesson est une extr\u00e9mit\u00e9 du trac\u00e9. Le tesson doit former une l\u00e8vre : une ligne qui monte, contourne la l\u00e8vre, puis redescend.");
    }

    // Creux au sommet de la levre (bosse au bord, creux, pointe) : comble, le trait du haut va jusqu'au bord
    O = PT.lisserSommet(O, T, T - Bt);
    I = PT.reversePath(PT.lisserSommet(PT.reversePath(I), T, T - Bt));

    // Les pointes de la levre sont detectees a moins de TOL_TOP (0,02 pt) du haut : on les aligne EXACTEMENT
    // sur la ligne du haut, pour que les jonctions (profil externe, fermeture des zones) soient parfaitement
    // horizontales. (Modification de 0,02 pt au plus, invisible ; le tesson d'origine n'est pas touche.)
    f = O[O.length - 1];
    O[O.length - 1] = [f[0], f[1], f[2], [f[3][0], T]];
    f = I[0];
    I[0] = [[f[0][0], T], f[1], f[2], f[3]];

    xa = (o.ancreX === null || o.ancreX === undefined) ? hautPt[0] : o.ancreX;   // sans point choisi : le POINT LE PLUS HAUT
    r = o.rayon;
    xc = xa + r;                // axe du vase
    xr = xc + r;                // extremite droite du trait de diametre (symetrique de xa)
    if (xc < X.max + 0.05) {
        throw new Error("Le diam\u00e8tre saisi est trop petit pour ce tesson : le rayon doit d\u00e9passer la largeur du tesson.");
    }

    // Le decalage des traitements de surface est exprime en multiples de la largeur du tesson
    // (mesure sur le PDF : ~1,86 x pour l'externe, ~1,22 x pour l'interne), mais l'echelle horizontale
    // obtenue ne descend JAMAIS sous celle du PDF (0,64 / 0,75) : un petit diametre ou un tesson large ne
    // ramene donc plus le traitement trop pres du centre, et ne provoque plus d'erreur.
    W = X.max - X.min;
    Om = PT.reflectX(O, xc);    // face externe du tesson symetrique (a droite de l'axe)
    Is = null;
    sI = 1;
    sE = 1;
    tipO = O[O.length - 1][3];                // pointe externe de la levre (haut de la face externe)
    tipM = Om[Om.length - 1][3];              // sa symetrique : pointe du profil externe a droite de l'axe
    tipI = I[0][0];                           // pointe interne de la levre (haut de la face interne)
    // Ligne du haut interieure : elle ne touche JAMAIS le tesson, avec ou sans traitement de surface.
    // Elle demarre un peu a droite de la pointe interne (ramenee vers le centre), au plus a mi-chemin de l'axe.
    topStart = Math.max(xa, tipI[0] + PT.VIDE_HAUT * W);
    lim = tipI[0] + (xc - tipI[0]) / 2;
    if (topStart > lim) { topStart = lim; }
    if (o.interieur) {
        sI = PT.echelleTraitement(o.offInt, W, xc - I[I.length - 1][3][0], PT.ECH_MIN_INT);
        Is = PT.scaleX(I, xc, sI);
    }
    if (o.exterieur) {
        sE = PT.echelleTraitement(o.offExt, W, xc - O[0][0][0], PT.ECH_MIN_EXT);
    }

    elements = [];
    // Ligne du haut, en DEUX parties coupees a l'axe :
    //   - interieur : du depart (decolle du tesson) jusqu'a l'axe (trace separe)
    //   - exterieur : de l'axe jusqu'a la pointe du profil externe, FUSIONNEE avec la courbe du profil
    //     (elle suit donc toujours le profil, meme si le diametre est pris sur un autre point du bord)
    elements.push({nom: "Ligne du haut int\u00e9rieur", segs: [PT.line([topStart, T], [xc, T])], ferme: false});

    // Zone de traitement INTERNE : forme FERMEE, a gauche de l'axe
    //   courbe interne raccourcie -> ligne horizontale a la hauteur de SA fin, jusqu'a l'axe -> axe vers le haut ->
    //   (fermeture automatique) ligne du haut. La zone ne descend JAMAIS plus bas que la face interne du tesson
    //   (pas de trait vertical en plus quand l'autre face descend plus bas).
    if (Is) {
        out = [];
        for (i = 0; i < Is.length; i++) { out.push(Is[i]); }
        e = Is[Is.length - 1][3];
        PT.addLine(out, e, [xc, e[1]]);
        PT.addLine(out, [xc, e[1]], [xc, T]);
        elements.push({nom: "Traitement de surface interne", segs: out, ferme: true});
    }

    // Zone EXTERNE : forme FERMEE, a droite de l'axe
    //   axe -> ligne horizontale a la hauteur du PIED de la courbe externe -> courbe externe raccourcie ->
    //   (fermeture automatique) ligne du haut. Meme regle : la zone ne descend pas plus bas que la face externe.
    if (o.exterieur) {
        Oext = PT.scaleX(Om, xc, sE);
        f = Oext[0][0];
        out = [];
        PT.addLine(out, [xc, T], [xc, f[1]]);
        PT.addLine(out, [xc, f[1]], f);
        for (i = 0; i < Oext.length; i++) { out.push(Oext[i]); }
        elements.push({nom: "Traitement de surface externe", segs: out, ferme: true});
    }

    // Profil externe d'origine + ligne du haut exterieure, en UN SEUL trace OUVERT :
    // pied de la courbe -> pointe de la levre -> axe. Il n'y a JAMAIS de ligne du bas (comme dans la
    // manoeuvre : on supprime le bas de l'exterieur).
    elements.push({nom: "Profil externe + ligne du haut", segs: Om.concat([PT.line(tipM, [xc, T])]), ferme: false});

    // Axe : TOUJOURS genere, en trace ouvert a part (meme avec un traitement externe, dont il double alors le bord gauche).
    elements.push({nom: "Axe", segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    return {elements: elements, T: T, Bt: Bt, xa: xa, xc: xc, xr: xr, xt: tipM[0], xl: topStart, xDebutInt: topStart, X: X, W: W, sE: sE, sI: sI,
            O: O, Om: Om, tipO: tipO, tipM: tipM};
};

// Echelle horizontale d'un traitement : 1 - (decalage en largeurs de tesson) / (distance a l'axe),
// jamais en dessous du minimum de reference (jamais plus pres du centre que sur le PDF / les captures).
PT.echelleTraitement = function (off, W, dist, smin) {
    var s = (dist > 1e-6) ? 1 - off * W / dist : smin;
    return (s < smin) ? smin : s;
};

// Point le plus bas du chemin (a egalite, le plus a gauche) : [x, y]
PT.pointBas = function (segs) {
    var best = null, i, j, ts, p;
    for (i = 0; i < segs.length; i++) {
        ts = PT.extremaT(segs[i], 1);
        for (j = 0; j < ts.length; j++) {
            p = PT.bezAt(segs[i], ts[j]);
            if (best === null || p[1] < best[1] - 0.05 || (Math.abs(p[1] - best[1]) <= 0.05 && p[0] < best[0])) { best = p; }
        }
    }
    return best;
};

// Angle (degres) entre deux directions
PT.angleVecteurs = function (a, b) {
    var la = Math.sqrt(a[0] * a[0] + a[1] * a[1]), lb = Math.sqrt(b[0] * b[0] + b[1] * b[1]), c;
    if (la < 1e-9 || lb < 1e-9) { return 0; }
    c = (a[0] * b[0] + a[1] * b[1]) / (la * lb);
    if (c > 1) { c = 1; }
    if (c < -1) { c = -1; }
    return Math.acos(c) * 180 / Math.PI;
};

// Direction d'ARRIVEE (fin) / de DEPART (debut) d'un segment, meme si une poignee est confondue avec son ancre
PT.tangenteFin = function (s) {
    var k, v;
    for (k = 2; k >= 0; k--) { v = [s[3][0] - s[k][0], s[3][1] - s[k][1]]; if (Math.abs(v[0]) > 1e-9 || Math.abs(v[1]) > 1e-9) { return v; } }
    return [0, 0];
};
PT.tangenteDebut = function (s) {
    var k, v;
    for (k = 1; k <= 3; k++) { v = [s[k][0] - s[0][0], s[k][1] - s[0][1]]; if (Math.abs(v[0]) > 1e-9 || Math.abs(v[1]) > 1e-9) { return v; } }
    return [0, 0];
};

// Ligne du haut d'un tesson de FOND : le segment DROIT (jonction des deux faces) le plus haut, dans le haut du
// tesson. Retourne son indice, ou -1. Ses deux extremites sont les deux pointes (externe a gauche, interne a droite),
// qui peuvent etre a des hauteurs differentes.
//   1re passe : ligne quasi HORIZONTALE (pente <= 0,5), cas habituel.
//   2e passe  : ligne OBLIQUE (cassure inclinee, pente <= PT.PENTE_HAUT_MAX), a condition de former un COIN avec ses deux
//               voisins (angle >= 10 degres de chaque cote) : une paroi droite qui se prolonge en douceur n'est pas une
//               cassure. S'il reste plusieurs candidats, on garde celui dont le coin le moins marque est le plus net.
PT.segmentHaut = function (segs, T, Bt) {
    var best = -1, bestY = -Infinity, bestL = 0, bestC = -1, i, s, dx, dy, L, ym, yh, d1, d2, tol, H = T - Bt, pass, maxPente, pente, d, a1, a2, c;
    for (pass = 0; pass < 2 && best < 0; pass++) {
        maxPente = (pass === 0) ? 0.5 : PT.PENTE_HAUT_MAX;
        for (i = 0; i < segs.length; i++) {
            s = segs[i];
            dx = s[3][0] - s[0][0];
            dy = s[3][1] - s[0][1];
            L = Math.sqrt(dx * dx + dy * dy);
            if (L < 0.5 || Math.abs(dx) < 1e-9) { continue; }
            pente = Math.abs(dy) / Math.abs(dx);
            if (pente > maxPente) { continue; }
            tol = Math.max(0.05, 0.03 * L);
            d1 = Math.abs(dx * (s[1][1] - s[0][1]) - dy * (s[1][0] - s[0][0])) / L;
            d2 = Math.abs(dx * (s[2][1] - s[0][1]) - dy * (s[2][0] - s[0][0])) / L;
            if (d1 > tol || d2 > tol) { continue; }
            if (pass === 0) {
                ym = (s[0][1] + s[3][1]) / 2;
                if (ym < T - 0.12 * H) { continue; }
                if (ym > bestY) { bestY = ym; best = i; }
            } else {
                if (i === 0 || i === segs.length - 1) { continue; }
                d = [dx, dy];
                a1 = PT.angleVecteurs(PT.tangenteFin(segs[i - 1]), d);
                a2 = PT.angleVecteurs(d, PT.tangenteDebut(segs[i + 1]));
                if (a1 < 10 || a2 < 10) { continue; }
                yh = (s[0][1] > s[3][1]) ? s[0][1] : s[3][1];            // extremite la plus haute
                if (yh < T - 0.12 * H) { continue; }
                c = (a1 < a2) ? a1 : a2;
                if (c > bestC + 1e-9 || (Math.abs(c - bestC) <= 1e-9 && (yh > bestY + 1e-9 || (Math.abs(yh - bestY) <= 1e-9 && L > bestL)))) { bestC = c; bestY = yh; bestL = L; best = i; }
            }
        }
    }
    return best;
};

// Hauteur du chemin un peu AVANT (sens = -1) ou APRES (sens = +1) la position (i, t) ; null au bout du chemin
PT.hauteurDecalee = function (segs, i, t, sens) {
    var d = 1e-3, u = t + sens * d;
    if (u < 0) {
        if (i === 0) { return null; }
        i -= 1;
        u = 1 - d;
    } else if (u > 1) {
        if (i === segs.length - 1) { return null; }
        i += 1;
        u = d;
    }
    return PT.bezAt(segs[i], u)[1];
};

// PIED d'un fond = point d'appui de la face EXTERNE : sur O (de l'extremite du fond vers la face externe), le DERNIER
// minimum local de hauteur situe a moins de PT.TOL_PIED x hauteur du point le plus bas. Tout ce qui est apres le pied,
// du cote du fond (rainures, gorge, dessous irregulier), est invisible en vue exterieure : la ligne du bas est une droite.
// Retourne {i, t}.
PT.piedExterne = function (O, H, Bt) {
    var tol = Math.max(0.05, PT.TOL_PIED * H), best = null, bestKey = -1, i, j, ts, t, y, key, avant, apres;
    for (i = 0; i < O.length; i++) {
        ts = PT.extremaT(O[i], 1);
        for (j = 0; j < ts.length; j++) {
            t = ts[j];
            y = PT.bezAt(O[i], t)[1];
            if (y > Bt + tol) { continue; }
            avant = PT.hauteurDecalee(O, i, t, -1);
            apres = PT.hauteurDecalee(O, i, t, 1);
            if ((avant === null || avant >= y - 1e-7) && (apres === null || apres >= y - 1e-7)) {
                key = i + t;
                if (key >= bestKey - 1e-12) { bestKey = key; best = {i: i, t: t}; }
            }
        }
    }
    return (best === null) ? {i: 0, t: 0} : best;
};

/*
  Calcul d'un FOND (tesson dessine DEBOUT, comme sur les captures : cassure en haut, face externe a gauche,
  pied puis fond horizontal qui part vers l'axe, face interne qui descend jusqu'a la cassure de droite).
    segs : le tesson (chemin ouvert) : face interne, ligne droite du haut, face externe, pied, fond
    o    : {rayon, ancreX (nombre ou null), exterieur, interieur, offExt, offInt}
  La ligne du haut peut etre HORIZONTALE ou OBLIQUE (cassure inclinee, jusqu'a PT.PENTE_HAUT_MAX).
  Elements : "Ligne du fond + profil externe" (ouvert : ligne DROITE a partir d'un peu apres le tesson, jusqu'au
  pied symetrique, puis profil externe symetrique a partir du pied : le dessous du fond et ses rainures ne se voient
  pas en vue exterieure ; sans ligne du haut), "Axe" (si pas de zone externe), zones FERMEES de
  traitement interne (fermee par une ligne a la hauteur de la fin de la face interne) et externe.
*/
PT.computeFond = function (segs, o) {
    var n = segs.length, k, O, I, T, Bt, X, tipO, tipI, To, Ti, E, Ei, xa, r, xc, xr, W, Om, Em, Oext, Is, sE, sI;
    var elements, out, f, e, cur, base, baseStart, debutInt, i, pb, Oc, Omc, Fo, Fm;

    if (n < 3) { throw new Error("Le tesson ne contient pas assez de segments."); }
    T = PT.pathExtent(segs, 1).max;
    Bt = PT.pathExtent(segs, 1).min;
    X = PT.pathExtent(segs, 0);
    if (T - Bt < 1) { throw new Error("Le tesson est trop plat pour \u00eatre trait\u00e9."); }
    k = PT.segmentHaut(segs, T, Bt);
    if (k < 0) {
        throw new Error("Impossible de rep\u00e9rer la ligne du haut du tesson : le fond doit \u00eatre UN seul trac\u00e9 ouvert " +
            "(face interne, ligne droite en haut, face externe, pied et fond). La ligne du haut doit \u00eatre un segment DROIT " +
            "(horizontal ou inclin\u00e9 jusqu'\u00e0 60 degr\u00e9s environ) qui forme un angle avec les deux faces. " +
            "Reliez les deux faces par cette ligne (Objet > Trac\u00e9 > Joindre, Ctrl+J).");
    }
    if (segs[k][0][0] > segs[k][3][0]) {          // la face externe (a gauche) doit venir en premier
        segs = PT.reversePath(segs);
        k = n - 1 - k;
    }
    O = segs.slice(0, k);                          // fond -> pied -> face externe, jusqu'a la pointe externe
    I = segs.slice(k + 1);                         // de la pointe interne jusqu'a la cassure (fin de la face interne)
    if (O.length === 0 || I.length === 0) {
        throw new Error("Le tesson doit comporter la face externe, la ligne du haut et la face interne.");
    }
    tipO = segs[k][0];
    tipI = segs[k][3];
    To = tipO[1];
    Ti = tipI[1];
    E = O[0][0];                                   // extremite du fond (cassure, cote externe)
    Ei = I[I.length - 1][3];                       // extremite de la face interne (cassure, cote interne)

    xa = (o.ancreX === null || o.ancreX === undefined) ? PT.pointBas(segs)[0] : o.ancreX;   // sans point choisi : le POINT LE PLUS BAS
    r = o.rayon;
    xc = xa + r;                // axe du vase
    xr = xc + r;
    if (xc < X.max + 0.05) {
        throw new Error("Le diam\u00e8tre saisi est trop petit pour ce tesson : le rayon doit d\u00e9passer la largeur du tesson.");
    }
    W = X.max - X.min;
    Om = PT.reflectX(O, xc);    // fond + pied + face externe, symetriques (a droite de l'axe)
    Em = Om[0][0];              // extremite du fond, symetrique
    // Vue EXTERIEURE : on ne voit ni le dessous du fond ni ses rainures. Le profil externe commence au PIED (point
    // d'appui de la face externe) ; entre les deux pieds, la ligne du bas est UNE droite.
    pb = PT.piedExterne(O, T - Bt, Bt);
    Oc = PT.splitPathAt(O, pb)[1];                 // du pied jusqu'a la pointe externe
    if (Oc.length === 0) { Oc = O; }
    Fo = Oc[0][0];
    Omc = PT.reflectX(Oc, xc);
    Fm = Omc[0][0];
    sI = 1;
    sE = 1;
    Is = null;
    if (o.interieur) {
        sI = PT.echelleTraitement(o.offInt, W, xc - Ei[0], PT.ECH_MIN_INT_FOND);
        Is = PT.scaleX(I, xc, sI);
    }
    if (o.exterieur) { sE = PT.echelleTraitement(o.offExt, W, xc - X.min, PT.ECH_MIN_EXT_FOND); }

    elements = [];

    // Zone de traitement INTERNE : FERMEE, a gauche de l'axe : face interne raccourcie -> ligne a la hauteur
    // de sa fin, jusqu'a l'axe -> axe vers le haut -> (fermeture) ligne du haut a la hauteur de la pointe interne.
    if (Is) {
        out = [];
        for (i = 0; i < Is.length; i++) { out.push(Is[i]); }
        e = Is[Is.length - 1][3];
        PT.addLine(out, e, [xc, e[1]]);
        PT.addLine(out, [xc, e[1]], [xc, Ti]);
        elements.push({nom: "Traitement de surface interne", segs: out, ferme: true});
    }

    // Zone de traitement EXTERNE : FERMEE, a droite de l'axe : axe -> fond -> fond+pied+face externe raccourcis
    // -> (fermeture) ligne du haut a la hauteur de la pointe externe.
    if (o.exterieur) {
        Oext = PT.scaleX(Omc, xc, sE);
        f = Oext[0][0];
        out = [];
        PT.addLine(out, [xc, To], [xc, Bt]);
        PT.addLine(out, [xc, Bt], [f[0], Bt]);
        PT.addLine(out, [f[0], Bt], f);
        for (i = 0; i < Oext.length; i++) { out.push(Oext[i]); }
        elements.push({nom: "Traitement de surface externe", segs: out, ferme: true});
    }

    // Ligne du fond, en DEUX traces ouverts coupes a l'axe (comme la ligne du haut d'un bord) :
    //   - cote coupe : elle demarre un peu APRES le tesson (ramenee vers le centre, ne le touche pas) et va a l'axe ;
    //   - cote elevation : de l'axe au pied symetrique, puis profil externe d'origine symetrique. Ce trace ne
    //     deborde JAMAIS a gauche de l'axe median. Pas de ligne du haut.
    debutInt = E[0] + Math.min(PT.VIDE_FOND * W, (xc - E[0]) / 2);        // debut de l'interieur libre (interruption de section)
    baseStart = Math.min(Fo[0] + PT.DEBUT_LIGNE_FOND * W, debutInt);       // la ligne du fond demarre sous le tesson, au pied + 0,2 x largeur
    elements.push({nom: "Ligne du fond (coupe)", segs: [PT.line([baseStart, Bt], [xc, Bt])], ferme: false});
    base = [PT.line([xc, Bt], [Fm[0], Bt])];
    if (Math.abs(Fm[1] - Bt) > 1e-6) { base.push(PT.line([Fm[0], Bt], Fm)); }
    elements.push({nom: "Ligne du fond + profil externe", segs: base.concat(Omc), ferme: false});

    // Axe : TOUJOURS genere, en trace ouvert a part (meme avec un traitement externe).
    elements.push({nom: "Axe", segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    return {elements: elements, T: T, Bt: Bt, xa: xa, xc: xc, xr: xr, xt: Om[Om.length - 1][3][0], xl: baseStart, xDebutInt: debutInt,
            X: X, W: W, sE: sE, sI: sI, To: To, Ti: Ti, fond: true, O: O, Om: Om, E: E, Em: Em, tipO: tipO,
            Oc: Oc, Omc: Omc, F: Fo, Fm: Fm};
};

/*
  Calcul d'un PROFIL COMPLET (bord + fond dans un meme trace ouvert, levre en haut, pied en bas).
  Haut : calcul d'un bord (PT.compute) ; bas : calcul d'un fond, en vue EXTERIEURE (voir PT.computeFond) : le dessous du
  pied n'est pas reproduit, la ligne du bas est UNE droite horizontale au niveau du pied, qui part un peu apres le
  tesson (pied + PT.DEBUT_LIGNE_FOND x largeur), traverse l'axe et rejoint le pied symetrique.
  Les zones de traitement vont de la ligne du haut a leur propre bas : la zone externe est fermee par la ligne du bas.
*/
PT.computeComplet = function (segs, o) {
    var c = PT.compute(segs, o), O = c.O, T = c.T, Bt = c.Bt, xc = c.xc, W = c.W, tipM = c.tipM;
    var E, pb, Oc, Omc, Fo, Fm, debutInt, baseStart, elements = [], i, j, el, f, Oext, out, base;
    E = O[0][0];                                   // extremite basse de la face externe (cote du dessous du pied)
    pb = PT.piedExterne(O, T - Bt, Bt);
    Oc = PT.splitPathAt(O, pb)[1];                 // du pied jusqu'a la pointe externe
    if (Oc.length === 0) { Oc = O; }
    Fo = Oc[0][0];
    Omc = PT.reflectX(Oc, xc);
    Fm = Omc[0][0];
    debutInt = E[0] + Math.min(PT.VIDE_FOND * W, (xc - E[0]) / 2);
    baseStart = Math.min(Fo[0] + PT.DEBUT_LIGNE_FOND * W, debutInt);

    for (i = 0; i < c.elements.length; i++) {
        el = c.elements[i];
        if (el.nom === "Profil externe + ligne du haut" || el.nom === "Axe") { continue; }
        if (el.nom === "Traitement de surface externe") {
            // axe -> ligne du bas -> pied du profil raccourci -> profil raccourci -> (fermeture) ligne du haut
            Oext = PT.scaleX(Omc, xc, c.sE);
            f = Oext[0][0];
            out = [];
            PT.addLine(out, [xc, T], [xc, Bt]);
            PT.addLine(out, [xc, Bt], [f[0], Bt]);
            PT.addLine(out, [f[0], Bt], f);
            for (j = 0; j < Oext.length; j++) { out.push(Oext[j]); }
            elements.push({nom: el.nom, segs: out, ferme: true});
            continue;
        }
        elements.push(el);
    }
    // Ligne du bas : cote coupe (du depart a l'axe), puis cote elevation + profil externe + ligne du haut en UN trace
    elements.push({nom: "Ligne du bas (coupe)", segs: [PT.line([baseStart, Bt], [xc, Bt])], ferme: false});
    base = [PT.line([xc, Bt], [Fm[0], Bt])];
    if (Math.abs(Fm[1] - Bt) > 1e-6) { base.push(PT.line([Fm[0], Bt], Fm)); }
    base = base.concat(Omc);
    base.push(PT.line(tipM, [xc, T]));
    elements.push({nom: "Ligne du bas + profil externe + ligne du haut", segs: base, ferme: false});
    elements.push({nom: "Axe", segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    c.elements = elements;
    c.complet = true;
    c.fond = false;
    c.Oc = Oc;
    c.Omc = Omc;
    c.F = Fo;
    c.Fm = Fm;
    c.xl = baseStart;
    return c;
};

// segments contigus -> points d'ancrage {a, l, r}
PT.segsToPoints = function (segs) {
    var pts = [], i, s;
    pts.push({a: segs[0][0], l: segs[0][0], r: segs[0][1]});
    for (i = 0; i < segs.length; i++) {
        s = segs[i];
        pts.push({a: s[3], l: s[2], r: (i + 1 < segs.length) ? segs[i + 1][1] : s[3]});
    }
    return pts;
};

/* ------------------------------------------------------------------ */
/*  Lecture / ecriture Illustrator                                     */
/* ------------------------------------------------------------------ */

PT.trim = function (s) { return String(s).replace(/^\s+|\s+$/g, ""); };

PT.parseNombre = function (txt) {
    var s = PT.trim(txt).replace(",", ".");
    if (s === "" || !/^[0-9]*\.?[0-9]+$/.test(s)) { return NaN; }
    return parseFloat(s);
};

PT.collectPaths = function (item, ctx) {
    var tn = item.typename, i;
    if (tn === "PathItem") {
        ctx.paths.push(item);
    } else if (tn === "PathPoint") {
        ctx.paths.push(item.parent);
        ctx.pointX = item.anchor[0];
    } else if (tn === "GroupItem") {
        for (i = 0; i < item.pageItems.length; i++) { PT.collectPaths(item.pageItems[i], ctx); }
    } else {
        ctx.autres++;
    }
};

PT.lireSelection = function (doc) {
    var sel = doc.selection, ctx = {paths: [], autres: 0}, i, path, gb, info;
    var consigne = "S\u00e9lectionnez d'abord le tesson (un seul trac\u00e9 ouvert), puis relancez le script.\n\n" +
        "Facultatif : avec l'outil S\u00e9lection directe (A), cliquez le point d'ancrage d'o\u00f9 part le trait de diam\u00e8tre.";
    if (!sel || sel.length === 0 || typeof sel === "string") { throw new Error(consigne); }
    for (i = 0; i < sel.length; i++) { PT.collectPaths(sel[i], ctx); }
    if (ctx.paths.length !== 1 || ctx.autres > 0) {
        throw new Error("La s\u00e9lection doit contenir un seul trac\u00e9 : le tesson.\n\nSi le tesson est form\u00e9 de plusieurs traits, joignez-les d'abord (Objet > Trac\u00e9 > Joindre, Ctrl+J).");
    }
    path = ctx.paths[0];
    if (path.closed) {
        throw new Error("Le tesson doit \u00eatre un trac\u00e9 ouvert (comme sur le PDF : les deux extr\u00e9mit\u00e9s du bas ne sont pas reli\u00e9es).");
    }
    if (path.pathPoints.length < 3) { throw new Error("Le tesson contient trop peu de points d'ancrage."); }
    gb = path.geometricBounds;
    info = {path: path, anchorX: (ctx.pointX === undefined ? null : ctx.pointX), yUp: (gb[1] >= gb[3])};
    if (info.anchorX === null) { info.anchorX = PT.ancreChoisie(path); }
    return info;
};

// Abscisse du point d'ancrage choisi a la Selection directe, ou null (= depart automatique) si tout le
// tesson est selectionne ou si aucun point precis ne l'est.
// Seuls comptent les points dont l'ANCRE est selectionnee : un point voisin dont seule une poignee est
// selectionnee n'est pas un point choisi (c'est ce qui faisait croire a une selection multiple).
// Si plusieurs ancres sont choisies, on ne bloque pas : on prend la plus a gauche (depart du trait).
PT.ancreChoisie = function (path) {
    var pts = path.pathPoints, n = pts.length, i, sel, mode, xs = [];
    try { mode = PathPointSelection.ANCHORPOINT; } catch (e1) { return null; }
    for (i = 0; i < n; i++) {
        try { sel = pts[i].selected; } catch (e2) { sel = null; }
        if (sel === mode) { xs.push(pts[i].anchor[0]); }
    }
    if (xs.length === 0 || xs.length === n) { return null; }
    xs.sort(function (a, b) { return a - b; });
    return xs[0];
};

// tesson Illustrator -> segments dans le repere canonique (sy = +1 ou -1)
PT.lireSegments = function (path, sy) {
    var pts = path.pathPoints, segs = [], i, p, q;
    function c(v) { return [v[0], v[1] * sy]; }
    for (i = 0; i < pts.length - 1; i++) {
        p = pts[i];
        q = pts[i + 1];
        segs.push([c(p.anchor), c(p.rightDirection), c(q.leftDirection), c(q.anchor)]);
    }
    return segs;
};

PT.styleDe = function (path, doc) {
    var st = {largeur: 1, couleur: null, cap: null, join: null, miter: null}, c;
    try {
        if (path.stroked) {
            st.largeur = path.strokeWidth;
            st.couleur = path.strokeColor;
            st.cap = path.strokeCap;
            st.join = path.strokeJoin;
            st.miter = path.strokeMiterLimit;
        }
    } catch (e1) {}
    if (!st.couleur) {
        if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
            c = new CMYKColor();
            c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 100;
        } else {
            c = new RGBColor();
            c.red = 0; c.green = 0; c.blue = 0;
        }
        st.couleur = c;
    }
    return st;
};

PT.ecrireChemin = function (parent, segs, sy, st, nom, ferme) {
    var pts = PT.segsToPoints(segs), anchors = [], i, p;
    for (i = 0; i < pts.length; i++) { anchors.push([pts[i].a[0], pts[i].a[1] * sy]); }
    p = parent.pathItems.add();
    try {
        p.setEntirePath(anchors);
        for (i = 0; i < pts.length; i++) {
            p.pathPoints[i].leftDirection = [pts[i].l[0], pts[i].l[1] * sy];
            p.pathPoints[i].rightDirection = [pts[i].r[0], pts[i].r[1] * sy];
        }
        p.closed = (ferme === true);
        p.filled = false;
        p.stroked = true;
        p.strokeWidth = st.largeur;
        p.strokeColor = st.couleur;
        if (st.cap !== null) { p.strokeCap = st.cap; }
        if (st.join !== null) { p.strokeJoin = st.join; }
        if (st.miter !== null) { p.strokeMiterLimit = st.miter; }
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Calque (niveau le plus haut) qui contient le tesson : le groupe resultat y est cree directement,
// et non a l'interieur d'un eventuel groupe existant du tesson.
PT.calqueDe = function (item, doc) {
    var p = item, garde = 0;
    while (p && p.typename !== "Layer" && garde < 100) { p = p.parent; garde++; }
    return (p && p.typename === "Layer") ? p : doc.activeLayer;
};

// Copie des points (ancres et poignees) d'un trace, pour le remettre EXACTEMENT comme avant en cas d'erreur
PT.copierPoints = function (path) {
    var out = [], i, p;
    for (i = 0; i < path.pathPoints.length; i++) {
        p = path.pathPoints[i];
        out.push({a: [p.anchor[0], p.anchor[1]], l: [p.leftDirection[0], p.leftDirection[1]], r: [p.rightDirection[0], p.rightDirection[1]]});
    }
    return out;
};

PT.restaurerPoints = function (path, pts, largeur) {
    var i, p;
    try {
        if (pts !== null && path.pathPoints.length === pts.length) {
            for (i = 0; i < pts.length; i++) {
                p = path.pathPoints[i];
                p.anchor = pts[i].a;
                p.leftDirection = pts[i].l;
                p.rightDirection = pts[i].r;
            }
        }
    } catch (e1) {}
    try { if (largeur !== null && largeur !== undefined) { path.strokeWidth = largeur; } } catch (e2) {}
};

// "4" ou "1/4" -> 4 ; NaN si invalide
PT.parseEchelle = function (txt) {
    return PT.parseNombre(PT.trim(txt).replace(/^1\s*\/\s*/, ""));
};

// tous les traces (PathItem) d'un groupe, y compris dans les sous-groupes
PT.collecteTraits = function (item, liste) {
    var i, tn = item.typename;
    if (tn === "PathItem") {
        try { liste.push({p: item, s: item.stroked}); } catch (e) {}
    } else if (tn === "GroupItem") {
        for (i = 0; i < item.pageItems.length; i++) { PT.collecteTraits(item.pageItems[i], liste); }
    }
};

// Reduit le groupe a l'echelle 1/n autour de son centre (rien si n = 1).
PT.reduire = function (groupe, n) {
    var pct;
    if (!(n > 1)) { return; }
    pct = 100 / n;
    groupe.resize(pct, pct);
};

// Contour (stroke) final de tous les traits du groupe, tesson compris. Applique APRES la reduction, de facon
// explicite : le resultat ne depend donc pas de la preference d'Illustrator "Redimensionner contours et effets".
PT.epaisseur = function (groupe, largeur) {
    var liste = [], i;
    PT.collecteTraits(groupe, liste);
    for (i = 0; i < liste.length; i++) {
        if (liste[i].s) { try { liste[i].p.strokeWidth = largeur; } catch (e) {} }
    }
};

/* ------------------------------------------------------------------ */
/*  Couleurs, copie coloree du fond, rectangle blanc, symboles, etiquette */
/* ------------------------------------------------------------------ */

// Gris / noir dans l'espace colorimetrique du document : rgb = [r, g, b] (0-255), k = noir CMYK (0-100)
PT.couleurGris = function (doc, rgb, k) {
    var c;
    if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
        c = new CMYKColor();
        c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = k;
    } else {
        c = new RGBColor();
        c.red = rgb[0]; c.green = rgb[1]; c.blue = rgb[2];
    }
    return c;
};

// "939598" ou "#939598" -> [r, g, b] ; "" -> "" (aucune couleur) ; null si invalide
PT.parseHex = function (txt) {
    var s = PT.trim(txt).replace(/^#/, "");
    if (s === "") { return ""; }
    if (!/^[0-9a-fA-F]{6}$/.test(s)) { return null; }
    return [parseInt(s.substr(0, 2), 16), parseInt(s.substr(2, 2), 16), parseInt(s.substr(4, 2), 16)];
};

// Couleur quelconque [r, g, b] dans l'espace du document (conversion simple vers le CMYK ; le gris par
// defaut devient exactement un gris K50)
PT.couleurRVB = function (doc, rgb) {
    var c, m, kk;
    if (doc.documentColorSpace === DocumentColorSpace.CMYK) {
        c = new CMYKColor();
        if (rgb[0] === 147 && rgb[1] === 149 && rgb[2] === 152) {
            c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 50;
            return c;
        }
        m = Math.max(rgb[0], rgb[1], rgb[2]) / 255;
        if (m <= 0) {
            c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 100;
            return c;
        }
        kk = 1 - m;
        c.cyan = (m - rgb[0] / 255) / m * 100;
        c.magenta = (m - rgb[1] / 255) / m * 100;
        c.yellow = (m - rgb[2] / 255) / m * 100;
        c.black = kk * 100;
        return c;
    }
    c = new RGBColor();
    c.red = rgb[0]; c.green = rgb[1]; c.blue = rgb[2];
    return c;
};

// Copie FERMEE du tesson, avec remplissage et SANS contour (placee sous le tesson ouvert, qui n'a que le contour)
PT.ecrireRempli = function (parent, segs, sy, couleur, nom) {
    var pts = PT.segsToPoints(segs), anchors = [], i, p;
    for (i = 0; i < pts.length; i++) { anchors.push([pts[i].a[0], pts[i].a[1] * sy]); }
    p = parent.pathItems.add();
    try {
        p.setEntirePath(anchors);
        for (i = 0; i < pts.length; i++) {
            p.pathPoints[i].leftDirection = [pts[i].l[0], pts[i].l[1] * sy];
            p.pathPoints[i].rightDirection = [pts[i].r[0], pts[i].r[1] * sy];
        }
        p.closed = true;
        p.stroked = false;
        p.filled = true;
        p.fillColor = couleur;
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Rectangle blanc (interruption de section) : x0 < x1 ; yHaut / yBas en coordonnees document. Rempli de blanc ET
// contour blanc de 1 pt (le contour masque le trait du haut) ; sa GEOMETRIE ne depasse pas du dessin.
PT.ecrireRect = function (parent, x0, x1, yHaut, yBas, couleur, nom) {
    var p = parent.pathItems.add();
    try {
        p.setEntirePath([[x0, yHaut], [x1, yHaut], [x1, yBas], [x0, yBas]]);
        p.closed = true;
        p.filled = true;
        p.fillColor = couleur;
        p.stroked = true;                       // contour blanc (meme couleur) : il masque le trait de sommet de la coupe
        p.strokeColor = couleur;
        p.strokeWidth = PT.INTERRUPTION_CONTOUR;
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Position du rectangle (repere canonique, avant reduction) : un peu large, a l'interieur (entre le tesson et
// l'axe), sur toute la hauteur du dessin ; n = diviseur de l'echelle de sortie (les mesures sont en pt FINAUX).
PT.geomRect = function (calc, n, avecSymbole) {
    var xd = calc.xDebutInt, xc = calc.xc, dispo = xc - xd, w, cx, left, right, lim;
    w = Math.min(PT.INTERRUPTION_LARGEUR * n, 0.45 * dispo);
    cx = xd + dispo / 3;
    left = cx - w / 2;
    if (left < calc.X.max + n) { left = calc.X.max + n; }
    right = left + w;
    lim = xc - (avecSymbole ? 9 : 1) * n;   // avec un symbole de finition (8,2 pt de large, pose contre l'axe) : on le laisse libre
    if (lim - left < 0.5) { lim = xc - n; }
    if (right > lim) { right = lim; }
    if (right - left < 0.5) {
        throw new Error("Pas assez de place entre le tesson et l'axe pour l'interruption de section (diam\u00e8tre incertain).");
    }
    return {x0: left, x1: right, yHaut: calc.T, yBas: calc.Bt};      // exactement la hauteur du dessin : rien ne depasse vers le haut
};

// Trace invisible (aucun contour, aucun remplissage) du haut au bas de l'axe : il subit la reduction comme tout le
// reste, ce qui donne apres coup la position EXACTE de l'axe, du haut et du bas du dessin.
PT.ecrireSonde = function (parent, x, y0, y1) {
    var p = parent.pathItems.add();
    try {
        p.setEntirePath([[x, y0], [x, y1]]);
        p.filled = false;
        p.stroked = false;
        p.name = "sonde";
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Symboles de finition (assets SVG, unites d'origine, y vers le bas) : FT = fini au tour (asset 1), NT = non tournee (asset 2)
PT.ASSET_FT = [
    [0, 4.01, 0, 4.01, 0.12, 3.72, 0.15, 3.52],
    [0.15, 3.52, 0.17, 3.42, 0.2, 3.31, 0.26, 3.21],
    [0.26, 3.21, 0.34, 3.1, 0.46, 2.99, 0.59, 2.86],
    [0.59, 2.86, 0.71, 2.73, 0.9, 2.65, 1.07, 2.53],
    [1.07, 2.53, 1.27, 2.47, 1.49, 2.37, 1.73, 2.38],
    [1.73, 2.38, 2.2, 2.35, 2.66, 2.51, 3.04, 2.7],
    [3.04, 2.7, 3.42, 2.89, 3.76, 3.11, 4.08, 3.28],
    [4.08, 3.28, 4.24, 3.37, 4.39, 3.43, 4.53, 3.5],
    [4.53, 3.5, 4.67, 3.54, 4.8, 3.62, 4.92, 3.63],
    [4.92, 3.63, 5.16, 3.69, 5.34, 3.67, 5.47, 3.63],
    [5.47, 3.63, 5.6, 3.59, 5.97, 3.48, 5.97, 3.48],
    [5.97, 3.48, 5.97, 3.48, 5.97, 4.13, 5.97, 4.13],
    [5.97, 4.13, 5.97, 4.13, 5.86, 4.18, 5.66, 4.27],
    [5.66, 4.27, 5.47, 4.35, 5.13, 4.4, 4.78, 4.34],
    [4.78, 4.34, 4.42, 4.29, 4.05, 4.14, 3.71, 3.95],
    [3.71, 3.95, 3.36, 3.77, 3.02, 3.56, 2.69, 3.39],
    [2.69, 3.39, 2.36, 3.21, 2.04, 3.08, 1.76, 3.08],
    [1.76, 3.08, 1.61, 3.05, 1.49, 3.12, 1.36, 3.14],
    [1.36, 3.14, 1.25, 3.22, 1.11, 3.25, 1.03, 3.34],
    [1.03, 3.34, 0.94, 3.42, 0.86, 3.49, 0.77, 3.55],
    [0.77, 3.55, 0.68, 3.64, 0.59, 3.7, 0.5, 3.74],
    [0.5, 3.74, 0.32, 3.82, 0.03, 3.98, 0.03, 3.98],
    [0.03, 3.98, 0.03, 3.98, 0, 4.01, 0, 4.01]
];
PT.ASSET_NT = [
    [0.01, 3.3, -0.03, 2.9, 0.05, 2.52, 0.18, 2.16],
    [0.18, 2.16, 0.31, 1.8, 0.46, 1.44, 0.64, 1.09],
    [0.64, 1.09, 0.84, 0.75, 1.02, 0.37, 1.51, 0.1],
    [1.51, 0.1, 1.65, 0.03, 1.8, 0, 1.97, 0],
    [1.97, 0, 2.13, 0.02, 2.28, 0.06, 2.4, 0.13],
    [2.4, 0.13, 2.65, 0.26, 2.79, 0.43, 2.94, 0.6],
    [2.94, 0.6, 2.94, 0.6, 2.95, 0.6, 2.95, 0.6],
    [2.95, 0.6, 2.95, 0.6, 2.97, 0.65, 2.97, 0.65],
    [2.97, 0.65, 3.55, 1.72, 4.14, 2.83, 4.97, 3.66],
    [4.97, 3.66, 5.18, 3.85, 5.41, 4.03, 5.64, 4.12],
    [5.64, 4.12, 5.87, 4.23, 6.07, 4.25, 6.29, 4.17],
    [6.29, 4.17, 6.5, 4.12, 6.72, 3.95, 6.92, 3.76],
    [6.92, 3.76, 7.12, 3.56, 8.04, 2.47, 8.21, 2.23],
    [8.21, 2.23, 8.21, 2.23, 8.21, 3.5, 8.21, 3.5],
    [8.21, 3.5, 8.02, 3.77, 7.81, 4.04, 7.56, 4.3],
    [7.56, 4.3, 7.3, 4.54, 6.99, 4.8, 6.56, 4.92],
    [6.56, 4.92, 6.15, 5.06, 5.63, 5, 5.27, 4.83],
    [5.27, 4.83, 4.89, 4.66, 4.62, 4.42, 4.37, 4.18],
    [4.37, 4.18, 3.43, 3.17, 2.88, 2.04, 2.36, 0.9],
    [2.36, 0.9, 2.36, 0.9, 2.39, 0.95, 2.39, 0.95],
    [2.39, 0.95, 2.29, 0.82, 2.18, 0.69, 2.07, 0.63],
    [2.07, 0.63, 1.96, 0.56, 1.9, 0.54, 1.78, 0.59],
    [1.78, 0.59, 1.54, 0.69, 1.3, 1.01, 1.12, 1.31],
    [1.12, 1.31, 0.71, 1.93, 0.57, 2.67, 0.01, 3.3]
];

// Symbole (asset SVG converti en trace ferme) : bord droit sur l'axe, centre vertical en yCentre, taille d'origine.
// asset : segments [x0,y0, c1x,c1y, c2x,c2y, x1,y1] en unites SVG (y vers le bas) ; dirBas = +1 si le document a
// son axe y vers le bas, -1 sinon.
PT.assetSegs = function (a) {
    var out = [], i, v;
    for (i = 0; i < a.length; i++) {
        v = a[i];
        out.push([[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]);
    }
    return out;
};

PT.ecrireAsset = function (parent, asset, xDroite, yCentre, dirBas, couleur, nom) {
    var segs = PT.assetSegs(asset), n = segs.length, bx = PT.pathExtent(segs, 0), by = PT.pathExtent(segs, 1);
    var cy = (by.min + by.max) / 2, anchors = [], i, p, prev;
    function X(x) { return xDroite - (bx.max - x); }
    function Y(y) { return yCentre + dirBas * (y - cy); }
    for (i = 0; i < n; i++) { anchors.push([X(segs[i][0][0]), Y(segs[i][0][1])]); }
    p = parent.pathItems.add();
    try {
        p.setEntirePath(anchors);
        for (i = 0; i < n; i++) {
            prev = segs[(i + n - 1) % n];
            p.pathPoints[i].leftDirection = [X(prev[2][0]), Y(prev[2][1])];
            p.pathPoints[i].rightDirection = [X(segs[i][1][0]), Y(segs[i][1][1])];
        }
        p.closed = true;
        p.stroked = false;
        p.filled = true;
        p.fillColor = couleur;
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Police de l'etiquette (Myriad Pro Regular), ou null
PT.trouverPolice = function () {
    var f = null, i, t;
    try { f = app.textFonts.getByName(PT.ETIQUETTE_POLICE); } catch (e1) { f = null; }
    if (f) { return f; }
    try {
        for (i = 0; i < app.textFonts.length; i++) {
            t = app.textFonts[i];
            if (t.family === "Myriad Pro" && t.style === "Regular") { return t; }
        }
    } catch (e2) {}
    return null;
};

// Style de l'etiquette : Myriad Pro Regular 8 pt, gris #58595b (CMJN : K80), sans contour
PT.styleEtiquette = function (tf, doc, avert) {
    var ca = tf.textRange.characterAttributes, police = PT.trouverPolice();
    if (police) {
        ca.textFont = police;
    } else {
        avert.push("La police Myriad Pro Regular est introuvable : l'\u00e9tiquette utilise la police par d\u00e9faut du document.");
    }
    ca.size = PT.ETIQUETTE_TAILLE;
    ca.fillColor = PT.couleurGris(doc, [88, 89, 91], 80);
    try { ca.strokeColor = new NoColor(); } catch (e1) {}
};

// Etiquette ID sous le dessin (texte "point") : POINT D'ANCRAGE sur le bas de l'axe (ax, ay), justification centree
// (paragraphe) et decalage de ligne de base de -8 pt (caractere). Le placement ne depend donc d'aucune mesure du
// texte : changer la taille de la police ou le contenu garde l'etiquette centree sous l'axe.
PT.etiquette = function (parent, texte, doc, ax, ay, avert) {
    var tf = parent.textFrames.pointText([ax, ay]);
    try {
        tf.contents = texte;
        PT.styleEtiquette(tf, doc, avert);
        tf.textRange.paragraphAttributes.justification = Justification.CENTER;
        tf.textRange.characterAttributes.baselineShift = PT.ETIQUETTE_DECALAGE;
        tf.name = "\u00c9tiquette ID";
    } catch (e) {
        try { tf.remove(); } catch (e2) {}
        throw e;
    }
    return tf;
};

// Etiquette INCLINEE de la section noire : meme style, justifiee a gauche, coin bas-gauche de sa boite en (bx, by),
// pivotee de 45 degres autour de ce coin (elle monte vers la droite, comme sur les planches).
PT.etiquetteInclinee = function (parent, texte, doc, bx, by, avert) {
    var tf = parent.textFrames.pointText([bx, by]), gb, pos, hauteur, rad, gb2, pos2;
    try {
        tf.contents = texte;
        PT.styleEtiquette(tf, doc, avert);
        gb = tf.geometricBounds;                // [gauche, haut, droite, bas] ; "bas" = bas visuel
        pos = tf.position;
        tf.position = [pos[0] + (bx - gb[0]), pos[1] + (by - gb[3])];
        gb = tf.geometricBounds;
        hauteur = Math.abs(gb[1] - gb[3]);
        try {
            // rotate(angle, changePositions, changeFillPatterns, changeFillGradients, changeStrokePattern, rotateAbout) :
            // QUATRE booleens, PUIS le pivot (une valeur Transformation.*) ; un cinquieme booleen a cette place provoque
            // l'erreur "Illegal argument - argument 6 - Enumerated value expected".
            tf.rotate(PT.ETIQ_INCL_ANGLE, true, true, true, true, Transformation.BOTTOMLEFT);
        } catch (eR) {
            // secours : rotation autour du centre, puis recalage par la boite visuelle (independant du pivot) :
            // apres une rotation d'angle a autour du coin bas-gauche, la boite visuelle a son bord gauche en
            // bx - hauteur x sin(a) et son bord bas en by.
            tf.rotate(PT.ETIQ_INCL_ANGLE);
            rad = PT.ETIQ_INCL_ANGLE * Math.PI / 180;
            gb2 = tf.geometricBounds;
            pos2 = tf.position;
            tf.position = [pos2[0] + (bx - hauteur * Math.sin(rad) - gb2[0]), pos2[1] + (by - gb2[3])];
        }
        tf.name = "\u00c9tiquette inclin\u00e9e";
    } catch (e) {
        try { tf.remove(); } catch (e2) {}
        throw e;
    }
    return tf;
};

/* ------------------------------------------------------------------ */
/*  Calques et planches : plans de travail "Section" et "\u00c9l\u00e9vation"    */
/*                                                                      */
/*  Tout ce que le script cree est dans le calque de la STRUCTURE (ex.  */
/*  736) > sous-calque de l'US (ex. 736.1) > un groupe par tesson.      */
/*  Les sections noires et les elevations sont en plus RANGEES tout     */
/*  seul sur des plans de travail a part (alignement par le haut,       */
/*  retours a la ligne, nouveau plan quand le precedent est plein).     */
/* ------------------------------------------------------------------ */

PT.cle = function (s) { return PT.trim(String(s)).toLowerCase(); };

PT.estAuto = function (nom) { return String(nom).indexOf(PT.AUTO) === 0; };

// Nom du calque de l'US : "1" devient "736.1" (structure 736) ; "736.1" reste "736.1" ; vide si pas d'US
PT.nomUS = function (structure, us) {
    var s = PT.trim(structure), u = PT.trim(us);
    if (u === "" || u === s) { return ""; }
    if (s !== "" && u.indexOf(".") < 0 && /^[0-9]+[A-Za-z]*$/.test(u)) { return s + "." + u; }
    return u;
};

// Etiquette = structure.ID : structure 736 + tesson 20 -> "736.20" ; sans structure, l'ID tel quel
PT.etiquetteId = function (structure, id) {
    var s = PT.trim(structure), n = PT.trim(id);
    if (s === "" || n === "") { return n; }
    if (n.indexOf(s + ".") === 0) { return n; }
    return s + "." + n;
};

// Noms des calques de destination, du plus haut au plus bas : [structure, US] (sans les vides)
PT.nomsCalques = function (structure, us) {
    var out = [], s = PT.trim(structure), u = PT.nomUS(structure, us);
    if (s !== "") { out.push(s); }
    if (u !== "") { out.push(u); }
    return out;
};

// Sous-calque (ou calque, si parent = document) de ce nom (sans tenir compte de la casse), ou null
PT.calqueEnfant = function (parent, nom) {
    var i, c = PT.cle(nom);
    for (i = 0; i < parent.layers.length; i++) {
        if (PT.cle(parent.layers[i].name) === c) { return parent.layers[i]; }
    }
    return null;
};

// Calque (ou sous-calque) de ce nom : l'existant, sinon un nouveau (note dans journal.layers pour pouvoir le defaire)
PT.calqueOuCree = function (parent, nom, journal) {
    var l = PT.calqueEnfant(parent, nom);
    if (l === null) {
        l = parent.layers.add();
        l.name = nom;
        if (journal) { journal.layers.push(l); }
    }
    return l;
};

// Calque de destination : calque de la structure puis sous-calque de l'US (crees s'ils n'existent pas, notes dans
// journal.layers), rendus visibles et deverrouilles (etats pour tout remettre comme avant)
PT.calqueCible = function (doc, noms, journal, etats) {
    var parent = doc, l = null, i;
    for (i = 0; i < noms.length; i++) {
        l = PT.calqueOuCree(parent, noms[i], journal);
        PT.ouvrir(l, etats);
        parent = l;
    }
    return l;
};

// Rend visible et deverrouille un calque et ses sous-calques (impossible d'y creer ni d'y deplacer quoi que ce soit
// sinon) ; etats recoit de quoi tout remettre comme avant
PT.ouvrir = function (calque, etats) {
    var i, v = true, l = false;
    try { l = calque.locked; } catch (e1) { l = false; }
    try { v = calque.visible; } catch (e2) { v = true; }
    if (l || !v) { etats.push({calque: calque, locked: l, visible: v}); }
    try { if (!v) { calque.visible = true; } } catch (e3) {}
    try { if (l) { calque.locked = false; } } catch (e4) {}
    for (i = 0; i < calque.layers.length; i++) { PT.ouvrir(calque.layers[i], etats); }
};

PT.refermer = function (etats) {
    var i;
    for (i = etats.length - 1; i >= 0; i--) {
        try { etats[i].calque.visible = etats[i].visible; } catch (e1) {}
        try { etats[i].calque.locked = etats[i].locked; } catch (e2) {}
    }
};

// Ordre "naturel", sans tenir compte de la casse : 736 < 1200 ; 736.2 < 736.10 ; "Sans structure" toujours en dernier,
// les groupes sans US (directement dans le calque de la structure) en premier
PT.compareNaturel = function (a, b) {
    var x = String(a).toLowerCase().match(/[0-9]+|[^0-9]+/g) || [], y = String(b).toLowerCase().match(/[0-9]+|[^0-9]+/g) || [];
    var i, p, q, nx, ny;
    for (i = 0; i < x.length && i < y.length; i++) {
        p = x[i];
        q = y[i];
        if (/^[0-9]/.test(p) && /^[0-9]/.test(q)) {
            nx = parseInt(p, 10);
            ny = parseInt(q, 10);
            if (nx !== ny) { return (nx < ny) ? -1 : 1; }
        } else if (p !== q) {
            return (p < q) ? -1 : 1;
        }
    }
    if (x.length !== y.length) { return (x.length < y.length) ? -1 : 1; }
    return 0;
};

PT.compareStructures = function (a, b) {
    var ia = (PT.cle(a) === PT.cle(PT.NOM_SANS_STRUCTURE)), ib = (PT.cle(b) === PT.cle(PT.NOM_SANS_STRUCTURE));
    if (ia !== ib) { return ia ? 1 : -1; }
    return PT.compareNaturel(a, b);
};

// Types des planches : DI.2 avant DI.10 ; "Indeterminee" toujours en dernier
PT.compareTypes = function (a, b) {
    var ia = (PT.cle(a) === PT.cle(PT.NOM_INDETERMINE)), ib = (PT.cle(b) === PT.cle(PT.NOM_INDETERMINE));
    if (ia !== ib) { return ia ? 1 : -1; }
    return PT.compareNaturel(a, b);
};

// Typologies (a, b, c...) : celles sans nom en premier
PT.compareTypologies = function (a, b) {
    var ia = (a === ""), ib = (b === "");
    if (ia !== ib) { return ia ? -1 : 1; }
    return PT.compareNaturel(a, b);
};

/* ---- disposition (fonction pure, sans Illustrator) ---- */

// Coupe une rangee en lignes : retour a la ligne quand la largeur disponible est depassee
PT.couperLignes = function (items, largeur) {
    var out = [], cur = null, x = 0, i, it;
    for (i = 0; i < items.length; i++) {
        it = items[i];
        if (cur === null || x + it.w > largeur + 1e-9) {
            cur = {idx: [], up: 0, down: 0};
            out.push(cur);
            x = 0;
        }
        cur.idx.push(i);
        if (it.up > cur.up) { cur.up = it.up; }
        if (it.down > cur.down) { cur.down = it.down; }
        x += it.w + PT.ECART_X;
    }
    return out;
};

/*
  types : [{rangees: [{nom, items: [{w, up, down}]}]}]  (dans l'ordre de creation)
    w    = largeur du groupe ; up / down = ce qui depasse au-dessus / au-dessous de la LIGNE D'ALIGNEMENT
  rectPlan(i) : rectangle {L, R, T, B} (y vers le haut) du plan de travail numero i
  Retourne les positions (x gauche et y de la ligne d'alignement de chaque groupe) et les decors (titres des types,
  noms de typologie, lignes d'alignement). Un titre de type est repete sur chaque plan de travail ou le type continue.
*/
PT.colLibelle = function (types) {
    var m = 0, ti, ri;
    for (ti = 0; ti < types.length; ti++) {
        for (ri = 0; ri < types[ti].rangees.length; ri++) {
            if (types[ti].rangees[ri].items.length > 0 && types[ti].rangees[ri].nom.length > m) { m = types[ti].rangees[ri].nom.length; }
        }
    }
    return Math.max(PT.COL_LIBELLE, Math.ceil(PT.TITRE_TYPO_TAILLE * 0.62 * m) + 10);
};

PT.planifier = function (types, rectPlan) {
    var res = {items: [], titres: [], libelles: [], lignes: [], nbPlans: 1};
    var plan = 0, R = rectPlan(0), cur = R.T - PT.PLAN_MARGE, vide = true, col = PT.colLibelle(types);
    var largeur = (R.R - R.L) - 2 * PT.PLAN_MARGE - col;
    var ti, ri, li, k, t, r, lignes, ligne, avecTitre, libelle, besoin, x, xDeb, yLigne, idx, dn;
    for (ti = 0; ti < types.length; ti++) {
        t = types[ti];
        avecTitre = true;
        for (ri = 0; ri < t.rangees.length; ri++) {
            r = t.rangees[ri];
            if (r.items.length === 0) { continue; }
            lignes = PT.couperLignes(r.items, largeur);
            libelle = true;
            for (li = 0; li < lignes.length; li++) {
                ligne = lignes[li];
                // la premiere ligne d'une typologie nommee garde la place de son nom (a gauche, sous la ligne d'alignement)
                dn = (libelle && r.nom !== "") ? Math.max(ligne.down, PT.TITRE_TYPO_TAILLE + 8) : ligne.down;
                besoin = (avecTitre ? PT.TITRE_HAUTEUR : 0) + ligne.up + dn;
                if (!vide && cur - besoin < R.B + PT.PLAN_MARGE) {
                    plan++;
                    R = rectPlan(plan);
                    cur = R.T - PT.PLAN_MARGE;
                    vide = true;
                    avecTitre = true;
                    libelle = true;
                }
                if (avecTitre) {
                    res.titres.push({plan: plan, ti: ti, x: R.L + PT.PLAN_MARGE, xFin: R.R - PT.PLAN_MARGE, yHaut: cur});
                    cur -= PT.TITRE_HAUTEUR;
                    avecTitre = false;
                }
                yLigne = cur - ligne.up;
                xDeb = R.L + PT.PLAN_MARGE + col;
                x = xDeb;
                for (k = 0; k < ligne.idx.length; k++) {
                    idx = ligne.idx[k];
                    res.items.push({ti: ti, ri: ri, ii: idx, plan: plan, x: x, yLigne: yLigne});
                    x += r.items[idx].w + PT.ECART_X;
                }
                res.lignes.push({plan: plan, ti: ti, ri: ri, x0: xDeb, x1: x - PT.ECART_X, y: yLigne});
                if (libelle && r.nom !== "") {
                    res.libelles.push({plan: plan, ti: ti, ri: ri, nom: r.nom, x: R.L + PT.PLAN_MARGE, yHaut: yLigne - 6});
                }
                libelle = false;
                cur = yLigne - dn - PT.ECART_LIGNE;
                vide = false;
            }
            cur -= PT.ECART_RANGEE;
        }
        cur -= PT.ECART_TYPE;
    }
    res.nbPlans = plan + 1;
    return res;
};

/* ---- lecture / ecriture des calques ---- */

// Contenu de la note (panneau Attributs) d'un groupe de planche :
//   "Vectomato:section|TYPE|TYPOLOGIE|HORODATAGE"   ou   "Vectomato:elevation:bas|TYPE|TYPOLOGIE|HORODATAGE"
// genre "section" / "elevation" / "" (dessin DAO, autre groupe) ; bas = elevation d'un fond ; type et typologie servent
// au classement sur la planche (le calque, lui, est celui de la structure / US) ; horodatage = ordre de creation
PT.infoNote = function (g) {
    var note = "", p, out = {genre: "", bas: false, type: PT.NOM_INDETERMINE, typo: "", stamp: 0}, n;
    try { note = String(g.note); } catch (e) { note = ""; }
    p = note.split("|");
    if (p[0].indexOf(PT.TAG_SECTION) === 0) {
        out.genre = "section";
    } else if (p[0].indexOf(PT.TAG_ELEVATION) === 0) {
        out.genre = "elevation";
        out.bas = (p[0].indexOf(":bas") > 0);
    }
    if (p.length > 1 && PT.trim(p[1]) !== "") { out.type = PT.trim(p[1]); }
    if (p.length > 2) { out.typo = PT.trim(p[2]); }
    if (p.length > 3) {
        n = parseFloat(p[3]);
        if (!isNaN(n)) { out.stamp = n; }
    }
    return out;
};

PT.genre = function (g) { return PT.infoNote(g).genre; };

PT.compteur = 0;

// Complete la note d'un groupe de planche avec son type, sa typologie et son horodatage (ordre de creation)
PT.marquer = function (g, type, typo) {
    var t = String(type).replace(/\|/g, "/"), y = String(typo).replace(/\|/g, "/");
    PT.compteur = (PT.compteur + 1) % 1000;
    try { g.note = String(g.note) + "|" + t + "|" + y + "|" + (new Date().getTime() * 1000 + PT.compteur); } catch (e) {}
};

// Dimensions d'un groupe de planche et position de sa ligne d'alignement (repere canonique, y vers le haut) :
//   section : haut de la forme noire (l'etiquette inclinee depasse au-dessus) ; elevation : haut de la silhouette,
//   ou bas de la silhouette si la note finit par "bas" (un fond repose sur sa ligne de sol) ; l'etiquette sous
//   la silhouette ne compte donc pas dans l'alignement
PT.mesureGroupe = function (g, sy) {
    var gb = g.geometricBounds, haut = Math.max(gb[1] * sy, gb[3] * sy), bas = Math.min(gb[1] * sy, gb[3] * sy);
    var ligne = null, i, p, pb, sil = null, hS, bS;
    for (i = 0; i < g.pageItems.length; i++) {
        p = g.pageItems[i];
        if (p.name === PT.NOM_FORME) {
            pb = p.geometricBounds;
            ligne = Math.max(pb[1] * sy, pb[3] * sy);
            break;
        }
        if (p.name === PT.NOM_SILHOUETTE && sil === null) { sil = p; }
    }
    if (ligne === null) {
        hS = haut;
        bS = bas;
        if (sil !== null) {
            pb = sil.geometricBounds;
            hS = Math.max(pb[1] * sy, pb[3] * sy);
            bS = Math.min(pb[1] * sy, pb[3] * sy);
        }
        ligne = PT.infoNote(g).bas ? bS : hS;
    }
    return {w: gb[2] - gb[0], up: haut - ligne, down: ligne - bas};
};

// Un groupe est-il directement dans son calque (et non dans un autre groupe) ?
PT.estDirect = function (g) {
    var t;
    try { t = g.parent.typename; } catch (e) { return true; }
    return (t === undefined || t === "Layer");
};

// Structure d'une planche (nomBase = "Section" ou "Elevation") : un "type" par TYPE (DI.3, Jt.2... tries : DI.2 avant
// DI.10, "Indeterminee" a la fin), une "rangee" par TYPOLOGIE (a, b, c... ; sans typologie en premier), puis les groupes
// de ce genre dans l'ordre de creation. Les groupes sont lus dans TOUS les calques (structure, US...) : c'est leur note
// (type, typologie, horodatage) qui les classe, pas leur calque. Les dessins DAO, qui partagent ces calques, sont
// ignores. calqueDecors : calque qui recevra les titres et lignes de la planche.
PT.lirePlan = function (doc, nomBase, sy, calqueDecors) {
    var genre = (nomBase === PT.NOM_ELEVATION) ? "elevation" : "section", liste = [], types = [], ordre = 0, i, k, t, r;
    function parcours(L) {
        var n, g, inf;
        for (n = L.groupItems.length - 1; n >= 0; n--) {
            g = L.groupItems[n];
            if (PT.estAuto(g.name) || !PT.estDirect(g)) { continue; }
            inf = PT.infoNote(g);
            if (inf.genre !== genre) { continue; }
            liste.push({g: g, type: inf.type, typo: inf.typo, stamp: inf.stamp, ordre: ordre++});
        }
        for (n = L.layers.length - 1; n >= 0; n--) { parcours(L.layers[n]); }
    }
    function chercher(tab, nom) {
        var j;
        for (j = 0; j < tab.length; j++) { if (PT.cle(tab[j].nom) === PT.cle(nom)) { return tab[j]; } }
        return null;
    }
    for (i = doc.layers.length - 1; i >= 0; i--) { parcours(doc.layers[i]); }
    liste.sort(function (a, b) { return (a.stamp !== b.stamp) ? ((a.stamp < b.stamp) ? -1 : 1) : (a.ordre - b.ordre); });
    for (k = 0; k < liste.length; k++) {
        t = chercher(types, liste[k].type);
        if (t === null) {
            t = {nom: liste[k].type, calque: calqueDecors, rangees: []};
            types.push(t);
        }
        r = chercher(t.rangees, liste[k].typo);
        if (r === null) {
            r = {nom: liste[k].typo, calque: calqueDecors, groupes: [], items: []};
            t.rangees.push(r);
        }
        r.groupes.push(liste[k].g);
        r.items.push(PT.mesureGroupe(liste[k].g, sy));
    }
    for (i = 0; i < types.length; i++) { types[i].rangees.sort(function (a, b) { return PT.compareTypologies(a.nom, b.nom); }); }
    types.sort(function (a, b) { return PT.compareTypes(a.nom, b.nom); });
    return types;
};

// Un calque (ou l'un de ses sous-calques) contient-il une section noire / une elevation ?
PT.contientExtras = function (l) {
    var i;
    for (i = 0; i < l.groupItems.length; i++) {
        if (PT.genre(l.groupItems[i]) !== "") { return true; }
    }
    for (i = 0; i < l.layers.length; i++) {
        if (PT.contientExtras(l.layers[i])) { return true; }
    }
    return false;
};

// Supprime les decors automatiques de cette planche (titres, filets, lignes d'alignement) : ils sont redessines a chaque
// rangement. Ils sont nommes "[auto] <planche> - ..." : ceux de l'autre planche, qui peuvent etre dans les memes calques,
// ne sont pas touches.
PT.nettoyerDecors = function (doc, nomBase) {
    var pre = PT.AUTO + nomBase + " - ", i;
    function purge(l) {
        var a = [], n;
        for (n = 0; n < l.pageItems.length; n++) {
            if (String(l.pageItems[n].name).indexOf(pre) === 0) { a.push(l.pageItems[n]); }
        }
        for (n = 0; n < a.length; n++) { try { a[n].remove(); } catch (e) {} }
        for (n = 0; n < l.layers.length; n++) { purge(l.layers[n]); }
    }
    for (i = 0; i < doc.layers.length; i++) { purge(doc.layers[i]); }
};

// Place chaque groupe : bord gauche en x, ligne d'alignement en yLigne
PT.appliquerPlacements = function (types, res, sy) {
    var i, p, r, g, m, gb, pos, dx, dy;
    for (i = 0; i < res.items.length; i++) {
        p = res.items[i];
        r = types[p.ti].rangees[p.ri];
        g = r.groupes[p.ii];
        m = r.items[p.ii];
        gb = g.geometricBounds;
        pos = g.position;
        dx = p.x - gb[0];
        dy = (p.yLigne + m.up) * sy - gb[1];
        if (Math.abs(dx) > 1e-9 || Math.abs(dy) > 1e-9) { g.position = [pos[0] + dx, pos[1] + dy]; }
    }
};

PT.policeTitre = function () {
    var i, f;
    for (i = 0; i < PT.POLICES_TITRE.length; i++) {
        try {
            f = app.textFonts.getByName(PT.POLICES_TITRE[i]);
            if (f) { return f; }
        } catch (e) {}
    }
    return null;
};

PT.ecrireTitre = function (parent, texte, x, yBase, taille, rgb, k, doc, police, nom) {
    var tf = parent.textFrames.pointText([x, yBase]), ca;
    try {
        tf.contents = texte;
        ca = tf.textRange.characterAttributes;
        if (police) { ca.textFont = police; }
        ca.size = taille;
        ca.fillColor = PT.couleurGris(doc, rgb, k);
        try { ca.strokeColor = new NoColor(); } catch (e1) {}
        tf.name = nom;
    } catch (e) {
        try { tf.remove(); } catch (e2) {}
        throw e;
    }
    return tf;
};

PT.ecrireFilet = function (parent, x0, x1, y, doc, rgb, k, nom) {
    var p = parent.pathItems.add();
    try {
        p.setEntirePath([[x0, y], [x1, y]]);
        p.closed = false;
        p.filled = false;
        p.stroked = true;
        p.strokeColor = PT.couleurGris(doc, rgb, k);
        p.strokeWidth = PT.EPAISSEUR_TRAIT;
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
};

// Titres des types (gras italique + filet), noms des typologies, lignes d'alignement
PT.dessinerDecors = function (doc, types, res, sy, avert, nomBase) {
    var police = PT.policeTitre(), i, d, t, r, ln, pre = PT.AUTO + nomBase + " - ";
    if (police === null && (res.titres.length + res.libelles.length) > 0) {
        avert.push("La police Arial Gras Italique est introuvable : les titres des planches utilisent la police par d\u00e9faut.");
    }
    for (i = 0; i < res.titres.length; i++) {
        d = res.titres[i];
        t = types[d.ti];
        PT.ecrireTitre(t.calque, t.nom, d.x, (d.yHaut - 0.72 * PT.TITRE_TYPE_TAILLE) * sy, PT.TITRE_TYPE_TAILLE, [35, 31, 32], 100, doc, police, pre + "Titre du type");
        PT.ecrireFilet(t.calque, d.x, d.xFin, (d.yHaut - PT.TITRE_TYPE_TAILLE - 6) * sy, doc, [88, 89, 91], 80, pre + "Filet du type");
    }
    for (i = 0; i < res.libelles.length; i++) {
        d = res.libelles[i];
        r = types[d.ti].rangees[d.ri];
        PT.ecrireTitre(r.calque, d.nom, d.x, (d.yHaut - 0.72 * PT.TITRE_TYPO_TAILLE) * sy, PT.TITRE_TYPO_TAILLE, [88, 89, 91], 80, doc, police, pre + "Nom de la typologie");
    }
    for (i = 0; i < res.lignes.length; i++) {
        d = res.lignes[i];
        r = types[d.ti].rangees[d.ri];
        ln = PT.ecrireFilet(r.calque, d.x0 - 2, d.x1 + 4, d.y * sy, doc, [167, 169, 172], 40, pre + "Ligne d'alignement");
        try { ln.zOrder(ZOrderMethod.SENDTOBACK); } catch (e) {}
    }
};

/* ---- plans de travail (artboards) ---- */

PT.nomPlan = function (base, k) { return (k === 0) ? base : (base + " " + (k + 1)); };

// Calibrage : correspondance entre les coordonnees des plans de travail (artboardRect) et celles des objets, par un
// plan de travail temporaire ajuste a un rectangle connu (donc sans rien supposer sur l'orientation ni l'origine).
PT.etalonner = function (doc, sy, hote) {
    var ab, probe, r, conv, XL = 100, XR = 300, yt = 300 * sy, yb = 100 * sy, a0 = doc.artboards[0].artboardRect;
    ab = doc.artboards.add([a0[0], a0[1], a0[2], a0[3]]);      // (rectangle valide quelle que soit la convention : celui du 1er plan de travail)
    try {
        probe = hote.pathItems.add();
        try {
            probe.setEntirePath([[XL, yt], [XR, yt], [XR, yb], [XL, yb]]);
            probe.closed = true;
            probe.stroked = false;
            probe.filled = true;
            probe.fillColor = PT.couleurGris(doc, [0, 0, 0], 100);
            doc.selection = [probe];
            doc.fitArtboardToSelectedArt(doc.artboards.length - 1);
            r = ab.artboardRect;
        } finally {
            try { probe.remove(); } catch (e1) {}
        }
    } finally {
        try { ab.remove(); } catch (e2) {}
    }
    conv = {ox: r[0] - XL, ky: ((r[1] - r[3]) * (yt - yb) >= 0) ? 1 : -1, oy: 0};
    conv.oy = r[1] - conv.ky * yt;
    return conv;
};

// artboardRect -> rectangle {L, R, T, B} du repere canonique (y vers le haut)
PT.rectCanonique = function (conv, r, sy) {
    var yh = conv.ky * (r[1] - conv.oy) * sy, yb = conv.ky * (r[3] - conv.oy) * sy;
    return {L: r[0] - conv.ox, R: r[2] - conv.ox, T: Math.max(yh, yb), B: Math.min(yh, yb)};
};

// Numero (0, 1, 2...) d'un plan de travail de la planche "base" d'apres son nom ("Section" = 0, "Section 2" = 1...), ou -1
PT.numeroPlan = function (nom, base) {
    var n = String(nom);
    if (n === base) { return 0; }
    if (n.indexOf(base + " ") === 0 && /^[0-9]+$/.test(n.substr(base.length + 1))) { return parseInt(n.substr(base.length + 1), 10) - 1; }
    return -1;
};

PT.estPlan = function (nom) {
    return PT.numeroPlan(nom, PT.NOM_SECTION) >= 0 || PT.numeroPlan(nom, PT.NOM_ELEVATION) >= 0;
};

// Plans de travail deja crees pour cette planche ("Section", "Section 2", ...), tries
PT.plansExistants = function (doc, base, conv, sy) {
    var out = [], i, k, ab;
    for (i = 0; i < doc.artboards.length; i++) {
        ab = doc.artboards[i];
        k = PT.numeroPlan(ab.name, base);
        if (k >= 0) { out.push({k: k, ab: ab, rect: PT.rectCanonique(conv, ab.artboardRect, sy)}); }
    }
    out.sort(function (a, b) { return a.k - b.k; });
    return out;
};

// Rectangle du plan numero k, sachant que le plan numero k0 occupe rect0 : grille de PT.PLANS_PAR_RANGEE plans par rangee,
// les rangees suivantes en dessous
PT.rectNumero = function (rect0, k0, k) {
    var w = rect0.R - rect0.L, h = rect0.T - rect0.B, c0 = k0 % PT.PLANS_PAR_RANGEE, r0 = Math.floor(k0 / PT.PLANS_PAR_RANGEE);
    var c = k % PT.PLANS_PAR_RANGEE, r = Math.floor(k / PT.PLANS_PAR_RANGEE), dx = (c - c0) * (w + PT.PLAN_ECART), dy = (r - r0) * (h + PT.PLAN_ECART);
    return {L: rect0.L + dx, R: rect0.R + dx, T: rect0.T - dy, B: rect0.B - dy};
};

// Origine (coin haut-gauche du plan numero 0) de la planche "Section" : celle qui existe deja, sinon tres a droite de
// tout ce qui existe (PT.PLAN_DISTANCE), au niveau du haut du premier plan de travail
PT.origineSection = function (doc, conv, sy) {
    var ex = PT.plansExistants(doc, PT.NOM_SECTION, conv, sy), i, r, maxR = -Infinity, t0 = null, c, ra;
    if (ex.length > 0) {
        r = PT.rectNumero(ex[0].rect, ex[0].k, 0);
        return {L: r.L, T: r.T};
    }
    for (i = 0; i < doc.artboards.length; i++) {
        if (PT.estPlan(doc.artboards[i].name)) { continue; }
        r = PT.rectCanonique(conv, doc.artboards[i].artboardRect, sy);
        if (r.R > maxR) { maxR = r.R; }
        if (t0 === null) { t0 = r.T; }
    }
    if (t0 === null) {
        r = PT.rectCanonique(conv, doc.artboards[0].artboardRect, sy);
        maxR = r.R;
        t0 = r.T;
    }
    return {L: maxR + PT.PLAN_DISTANCE, T: t0};
};

// Emplacement du PREMIER plan de travail d'une planche. "Elevation" : memes colonnes que "Section", mais dans une bande
// plus bas, apres les rangees reservees a "Section" : rien ne se chevauche jamais.
PT.rectInitial = function (doc, conv, sy, elevation) {
    var o = PT.origineSection(doc, conv, sy), T = elevation ? o.T - (PT.PLAN_RANGEES_RESERVEES * (PT.PLAN_HAUTEUR + PT.PLAN_ECART) + PT.PLAN_ECART_BANDE) : o.T;
    return {L: o.L, R: o.L + PT.PLAN_LARGEUR, T: T, B: T - PT.PLAN_HAUTEUR};
};

PT.rectPlanZero = function (doc, base, conv, sy, elevation) {
    var ex = PT.plansExistants(doc, base, conv, sy);
    return (ex.length > 0) ? ex[0].rect : PT.rectInitial(doc, conv, sy, elevation);
};

// Cree un plan de travail EXACTEMENT sur rect (repere canonique) : un rectangle temporaire est ajuste par "ajuster
// le plan de travail aux objets selectionnes"
PT.creerPlan = function (doc, rect, sy, nom, hote) {
    var a0 = doc.artboards[0].artboardRect, ab = doc.artboards.add([a0[0], a0[1], a0[2], a0[3]]), probe = null, yt = rect.T * sy, yb = rect.B * sy;
    try {
        probe = hote.pathItems.add();
        probe.setEntirePath([[rect.L, yt], [rect.R, yt], [rect.R, yb], [rect.L, yb]]);
        probe.closed = true;
        probe.stroked = false;
        probe.filled = true;
        probe.fillColor = PT.couleurGris(doc, [0, 0, 0], 100);
        doc.selection = [probe];
        doc.fitArtboardToSelectedArt(doc.artboards.length - 1);
        ab.name = nom;
    } catch (e) {
        try { ab.remove(); } catch (e2) {}
        try { if (probe) { probe.remove(); } } catch (e3) {}
        throw new Error("Impossible de cr\u00e9er le plan de travail \u00ab " + nom + " \u00bb : " + e.message);
    }
    try { probe.remove(); } catch (e4) {}
    return ab;
};

// Range une planche : lit sa structure, calcule la disposition, cree les plans de travail manquants, deplace les
// groupes et redessine les decors.
PT.ranger = function (doc, nomBase, sy, conv, avert, journal, hote, etats) {
    var decors = PT.calqueOuCree(doc, nomBase, journal), types, exist, elevation;
    var r0, kRef, rectPlan, res, i, noms = [], k0, ab, nom;
    PT.ouvrir(decors, etats || []);
    types = PT.lirePlan(doc, nomBase, sy, decors);
    exist = PT.plansExistants(doc, nomBase, conv, sy);
    elevation = (nomBase === PT.NOM_ELEVATION);
    r0 = (exist.length > 0) ? exist[0].rect : PT.rectInitial(doc, conv, sy, elevation);
    kRef = (exist.length > 0) ? exist[0].k : 0;
    k0 = (exist.length > 0) ? exist[exist.length - 1].k + 1 : 0;       // numero du prochain plan de travail a creer
    rectPlan = function (j) {
        if (j < exist.length) { return exist[j].rect; }
        return PT.rectNumero(r0, kRef, k0 + (j - exist.length));
    };
    res = PT.planifier(types, rectPlan);
    // la planche "Section" occupe PT.PLAN_RANGEES_RESERVEES rangees : au-dela, elle recouvrirait la bande "Elevation"
    if (!elevation && res.nbPlans > PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES) {
        throw new Error("La planche \u00ab " + nomBase + " \u00bb est pleine : elle ne peut pas d\u00e9passer " + (PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES) +
            " plans de travail (sinon elle recouvrirait la planche \u00ab " + PT.NOM_ELEVATION + " \u00bb). Exportez ou supprimez des sections, ou augmentez PT.PLAN_RANGEES_RESERVEES en t\u00eate du fichier.");
    }
    for (i = exist.length; i < res.nbPlans; i++) {
        nom = PT.nomPlan(nomBase, k0 + (i - exist.length));
        ab = PT.creerPlan(doc, rectPlan(i), sy, nom, hote);
        if (journal) { journal.artboards.push(ab); }
        noms.push(nom);
    }
    PT.nettoyerDecors(doc, nomBase);
    PT.appliquerPlacements(types, res, sy);
    PT.dessinerDecors(doc, types, res, sy, avert, nomBase);
    if (noms.length > 0) {
        avert.push("Plan de travail cr\u00e9\u00e9 : \u00ab " + noms.join(" \u00bb, \u00ab ") + " \u00bb (loin \u00e0 droite des autres ; panneau Plans de travail pour y aller). " +
            "Les \u00e9l\u00e9ments y sont rang\u00e9s automatiquement.");
    }
};

/* ---- section noire et elevation ---- */

// Copie des segments : mise a l'echelle s puis translation, le point (x0, y0) allant en (X0, Y0)
PT.placer = function (segs, s, x0, y0, X0, Y0) {
    var out = [], i, j, q, g;
    for (i = 0; i < segs.length; i++) {
        q = [];
        for (j = 0; j < 4; j++) { g = segs[i][j]; q.push([X0 + (g[0] - x0) * s, Y0 + (g[1] - y0) * s]); }
        out.push(q);
    }
    return out;
};

// Silhouette en ELEVATION du recipient (sans la coupe) : profil externe a gauche (tesson d'origine) et son symetrique
// a droite, relies en UN seul trace ouvert.
//   bord : face externe du pied a la levre, ligne du haut, face externe symetrique redescendant au pied
//   fond : face externe de la pointe au pied, ligne du fond DROITE d'un pied a l'autre, face externe symetrique
PT.segsElevation = function (calc) {
    var out = [], i, E, Em, Bt = calc.Bt;
    if (calc.complet) {
        // profil complet : silhouette FERMEE (la fermeture automatique est la ligne du haut, de la pointe droite a la pointe gauche)
        E = calc.F;
        Em = calc.Fm;
        out = PT.reversePath(calc.Oc);
        if (Math.abs(E[1] - Bt) > 1e-6) { PT.addLine(out, E, [E[0], Bt]); }
        PT.addLine(out, [E[0], Bt], [Em[0], Bt]);
        if (Math.abs(Em[1] - Bt) > 1e-6) { PT.addLine(out, [Em[0], Bt], Em); }
        for (i = 0; i < calc.Omc.length; i++) { out.push(calc.Omc[i]); }
        return out;
    }
    if (calc.fond) {
        E = calc.F;                      // pied de la face externe (le dessous du fond et ses rainures ne se voient pas)
        Em = calc.Fm;
        out = PT.reversePath(calc.Oc);
        if (Math.abs(E[1] - Bt) > 1e-6) { PT.addLine(out, E, [E[0], Bt]); }
        PT.addLine(out, [E[0], Bt], [Em[0], Bt]);
        if (Math.abs(Em[1] - Bt) > 1e-6) { PT.addLine(out, [Em[0], Bt], Em); }
        for (i = 0; i < calc.Omc.length; i++) { out.push(calc.Omc[i]); }
        return out;
    }
    out = calc.O.slice(0);
    out.push(PT.line(calc.tipO, calc.tipM));
    return out.concat(PT.reversePath(calc.Om));
};

// Section NOIRE (comme sur les planches) : GROUPE = copie FERMEE du tesson (ses deux extremites reliees par une
// droite), remplie de noir, sans contour, + l'identifiant en diagonale au-dessus. Echelle s ; coin haut-gauche en (xo, yo).
PT.sectionNoire = function (parent, segs, s, sy, doc, texte, nomGroupe, xo, yo, avert) {
    var g = parent.groupItems.add(), ex = PT.pathExtent(segs, 0), ey = PT.pathExtent(segs, 1), placed, hx;
    try {
        placed = PT.placer(segs, s, ex.min, ey.max, xo, yo);
        PT.ecrireRempli(g, placed, sy, PT.couleurGris(doc, [35, 31, 32], 100), PT.NOM_FORME);
        if (texte !== "") {
            hx = PT.pointHaut(segs)[0];
            PT.etiquetteInclinee(g, texte, doc, xo + (hx - ex.min) * s, (yo + PT.ETIQ_INCL_ECART) * sy, avert);
        }
        g.name = nomGroupe;
        try { g.note = PT.TAG_SECTION; } catch (e0) {}
    } catch (e) {
        try { g.remove(); } catch (e2) {}
        throw e;
    }
    return g;
};

// Vue en ELEVATION : GROUPE contenant la silhouette (un seul trace ouvert, contour 0,5 pt) et l'etiquette ID (meme style
// que sous un dessin DAO : centree sous l'axe, au bas de la silhouette), echelle s
PT.elevationGroupe = function (parent, calc, s, sy, st, xo, yo, nomGroupe, texte, doc, avert) {
    var g = parent.groupItems.add(), segs = PT.segsElevation(calc), placed, st2, ex = PT.pathExtent(segs, 0), ey = PT.pathExtent(segs, 1);
    try {
        placed = PT.placer(segs, s, ex.min, ey.max, xo, yo);
        st2 = {largeur: PT.EPAISSEUR_TRAIT, couleur: st.couleur, cap: st.cap, join: st.join, miter: st.miter};
        PT.ecrireChemin(g, placed, sy, st2, PT.NOM_SILHOUETTE, calc.complet === true);
        if (texte !== "") {
            PT.etiquette(g, texte, doc, xo + (calc.xc - ex.min) * s, (yo - (ey.max - ey.min) * s) * sy, avert);
        }
        g.name = nomGroupe;
        try { g.note = PT.TAG_ELEVATION + (calc.fond ? ":bas" : ":haut"); } catch (e0) {}
    } catch (e) {
        try { g.remove(); } catch (e2) {}
        throw e;
    }
    return g;
};

// Ajoute les sections noires / elevations demandees dans le calque cible (structure > US), sur leur plan de travail a
// part, puis range la planche (classement par TYPE et TYPOLOGIE, indique dans la note du groupe). groupes : recoit
// les groupes crees (pour pouvoir tout defaire en cas d'erreur).
PT.ajouterExtras = function (doc, rep, segs, calc, s, sy, st, avert, groupes, journal, cible) {
    var etats = [], conv = null, k, job, jobs = [], g, r0, xo, yo, nomId, i;
    if (rep.section.actif) { jobs.push({ele: false, base: PT.NOM_SECTION, opt: rep.section}); }
    if (rep.elevation.actif) { jobs.push({ele: true, base: PT.NOM_ELEVATION, opt: rep.elevation}); }
    try {
        // les calques qui contiennent deja des sections / elevations sont rendus modifiables le temps du rangement
        for (i = 0; i < doc.layers.length; i++) {
            if (PT.contientExtras(doc.layers[i])) { PT.ouvrir(doc.layers[i], etats); }
        }
        for (k = 0; k < jobs.length; k++) {
            job = jobs[k];
            if (conv === null) { conv = PT.etalonner(doc, sy, cible); }
            r0 = PT.rectPlanZero(doc, job.base, conv, sy, job.ele);
            xo = r0.L + PT.PLAN_MARGE + PT.COL_LIBELLE;
            yo = r0.T - PT.PLAN_MARGE;
            if (job.ele) {
                nomId = (rep.etiquette !== "") ? rep.etiquette : "\u00c9l\u00e9vation";
                g = PT.elevationGroupe(cible, calc, s, sy, st, xo, yo, nomId, rep.etiquette, doc, avert);
            } else {
                nomId = (rep.etiquette !== "") ? rep.etiquette : "Section noire";
                g = PT.sectionNoire(cible, segs, s, sy, doc, rep.etiquette, nomId, xo, yo, avert);
            }
            PT.marquer(g, job.opt.indetermine ? PT.NOM_INDETERMINE : PT.trim(job.opt.type), PT.trim(job.opt.typologie));
            groupes.push(g);
            PT.ranger(doc, job.base, sy, conv, avert, journal, cible, etats);
        }
    } finally {
        PT.refermer(etats);
    }
};

// Defait ce que ajouterExtras a cree en cas d'erreur : groupes, puis calques et plans de travail crees pendant cette execution
PT.annulerExtras = function (groupes, journal) {
    var i;
    for (i = 0; i < groupes.length; i++) { try { groupes[i].remove(); } catch (e1) {} }
    for (i = journal.layers.length - 1; i >= 0; i--) { try { journal.layers[i].remove(); } catch (e2) {} }
    for (i = journal.artboards.length - 1; i >= 0; i--) { try { journal.artboards[i].remove(); } catch (e3) {} }
};

/* ------------------------------------------------------------------ */
/*  Fenetre                                                            */
/* ------------------------------------------------------------------ */

// Logo (tomate dessinee comme un profil de ceramique : moitie gauche en SECTION noire, moitie droite en elevation,
// axe median). PNG 56 x 56 encode en pourcentages (format "ScriptUI Dialog Builder"). Si l'image ne peut pas etre
// affichee, la fenetre s'ouvre quand meme, sans logo.
PT.LOGO_PNG = ""
    + "%C2%89PNG%0D%0A%1A%0A%00%00%00%0DIHDR%00%00%008%00%00%008%08%03%00%00%00%C2%9FX%C3%8B%2C%00%00%00HPLTE%23%20%203"
    + "%14%14%1D%20%1F%C3%A53%2BW%26%24%23%1D%1FM%C2%95%2E%C2%A1%2C%274R%26%5C%03%00Eb%28%C3%BB%C3%9D%C3%978%C2%8C%2C"
    + "%C3%BF%00%00%C3%A5%5FWjj%00%C3%AF%C2%95%C2%8D%00%7F%00%5E%C3%863%C2%AA%00%00%C3%A0C%3B%C3%AC%C2%82%7B%00%00%00"
    + "%C3%9D4%2C%C3%95%7B%5F%0D%00%00%00%18tRNS%C3%B3%0E%C2%A1%C3%BD%C3%BEa%C3%BE%C3%BC%C3%BC%03%C3%BE%C3%AC%C3%BF%01"
    + "%C3%BA%02%C3%B3%02%C3%BD%03%C3%BD%C3%B6%00%C3%BE%7C%1E%C3%8C%23%00%00%02%06IDATx%C3%9A%C3%A5%C2%96%0Do%C2%A30%0C"
    + "%C2%86m%C3%A7%C2%83%00%5D%C2%B7%C3%9Dm%C3%A4%C3%BF%C3%BF%C3%93%C2%B3%C3%B3%01%09%C2%A4%C2%90v%C3%92I%C2%A7s%2B"
    + "%C3%91%02%C2%8F%5E%3Bv%C3%AC%C3%80%C3%B2%C2%A2%C3%81%7F%0E%1A%C3%B3%12%C2%88%0B%C3%81%3F%04%C2%9Ae%7C%06D%C3%BE"
    + "%22%C2%8E%02%C2%BEc%C2%B2%1E%C3%90%40ZM%02%7C%C3%86U%03%00%14%2C%C3%BF0%C3%BC%C3%81kP%C3%9E%07g%C2%ADu%C3%A1k%27"
    + "%C3%B9%0F%C3%94%C3%A5j%40%C2%81%21%C3%8B%17%C2%AD%C2%94%C2%86%0EE%7E%C2%831F%C3%80M%C3%96%05%C3%89%01%20%C3%9C"
    + "%3F%03eA%29%C3%B8%C3%A9%7EY%C3%91%C2%9D%26%7B%C2%BB%C2%B9%C2%A4%C2%88%27%C2%8A%C3%88%C2%8E%3A%27ANDZ%3B%C3%AB%C2"
    + "%B4%C2%9E%26%C2%BEav%29%C2%81%C2%9A%C2%8A%C3%B1%C2%81q%C2%96sBZ%0D%C3%BA%C3%A6%C2%94R%C3%83%10oc%13D%C2%82d%C2"
    + "%8Cs%2A%3F%19d%06%C3%80%C3%B3%C3%85%0FZ%C3%B3%13%5CKi%031c%C2%84D%C2%B1%C3%A4%C2%B4%C3%B2%5Ey%C2%AD%3D%5B%C2%80a"
    + "%2B%09%C3%98q%C3%84%C3%8B%20%C3%91%C2%BCgP%C3%90%21%5C%7D%C2%90%C3%87%3D%18%C2%B5%C2%B0%2Ar%C2%9D%01%C2%9FL%C3"
    + "%88%C2%B7%12%C3%84Xh%C3%95%C2%92o%C3%A0%C2%8A%29%21%C3%93%C2%8E%C2%81%C3%82Q%C2%AC%12u%00%C3%95%C3%87%C2%9D%C3"
    + "%91%2C%19%C3%801%08%C2%9A%C2%BA%3A%C2%8E%C2%8A%C3%B3%7C%C2%97%C3%B23e%C2%8C%04%C2%B0%C3%9FCG%C3%B0k%C2%9Ey%C2%A5"
    + "8%C2%A2q%C2%8B%C3%B1%28%C3%98%C2%8A%C3%B1%3E%7F%C2%8B%C3%A4%C3%9BR%C2%81%C2%B8%5C%29%C2%8A%C2%B3%02b%06%C3%A3%C2"
    + "%9Av%C2%80%C3%AAc%C2%8E%C3%ABZ%C2%81K%C2%87bLe%08%0AR%3F%C3%BB%C3%9B%60g%C2%8C%3F%07%C2%9F%C3%8Cc%04%C2%8BtD%C2"
    + "%90%C3%BA%40%C2%AF%C3%A1wQ%C2%AB%14%24%3B%40%C3%B64%2A%C3%94%C2%BB%C2%A3C1y%C2%BAnds%C3%A8%C3%96Mp%C3%9D%1C%19"
    + "%1C1%C3%B6%C3%B9%C3%B1%1C%C2%94%0E0%C2%B6z%0E%5D%C3%94j%C2%AB%C3%A7%24r%C3%AB%02%C2%8Dm%C3%A5%5B%5D%2E%0F%1B%C3"
    + "%B3%C2%B8u%0Ce%C2%B2%C3%8B%12%C3%85%C3%94V%C2%9B%C2%A0%C2%AA%C2%B9%C3%9D%08%C2%88%C2%BD%5C%C3%9C%C2%95%C3%B1%5D"
    + "%C2%82%C3%9C%C2%97%C3%ABn%06%C2%AD%C3%99%C2%98%1E%17%C2%A0%C3%88Q%C3%95%05%0F%C3%93%2A%C3%B5%C3%B30%C3%8AW0%C2"
    + "%BAy%3E%1F%C2%B7%C3%91%03%2BX%C2%A6%C3%A1%C2%A1b%C3%B26%C2%83J%C2%86M%C3%98%11xu%06%40%28%C3%88dG%C3%81%C2%8B%C2"
    + "%93%15e%C3%83%27%C2%8Ed%C3%A3O%C3%8Er%C3%B8%C3%B0Dv%C2%AA%C3%B8%C3%A2A%C3%B7%C3%82%C3%BE%00C%C2%95%C3%90%C3%92"
    + "%C3%BCR%C3%8D%06%00%00%00%00IEND%C2%AEB%60%C2%82"
;

PT.logo = function (parent) {
    var img = null, f = null;
    try {
        img = parent.add("image", undefined, File.decode(PT.LOGO_PNG), {name: "logo"});
    } catch (e1) {
        img = null;
    }
    if (img === null) {
        try {
            f = new File(Folder.temp + "/vectomato_logo.png");
            f.encoding = "BINARY";
            if (f.open("w")) {
                f.write(File.decode(PT.LOGO_PNG));
                f.close();
                img = parent.add("image", undefined, f, {name: "logo"});
            }
        } catch (e2) {
            img = null;
        }
    }
    return img;
};

PT.fenetre = function (info) {
    var w = new Window("dialog", PT.NOM_APPLI);
    var res = null, gH, gHT, tNom, tSous, gT, rB, rF, rC, gD, eD, gSt, eSt, gUs, eUs, gL, eL, tAp, gS, eS, tp, t1, t2;
    var cDao, cE, cI, cU, gF, rT, rN, rA, gC, eC;
    var cSec, cEle, gA, eA, gB, tCopy, gSp, bC, bO;
    var gSec, gSecT, eSecT, cSecInd, gSecY, eSecY, gEle, gEleT, eEleT, cEleInd, gEleY, eEleY;

    function ligne(parent, titre, largeurTitre) {
        var g = parent.add("group"), t;
        g.orientation = "row";
        g.alignChildren = ["left", "center"];
        t = g.add("statictext", undefined, titre);
        if (largeurTitre) { t.preferredSize.width = largeurTitre; }
        return g;
    }
    function aide(ctrl, texte) { try { ctrl.helpTip = texte; } catch (e) {} }
    function grise(ctrl) {
        /* Secondary texts keep the theme's default colour: a fixed dark grey was invisible on Illustrator's dark interface. */
        return ctrl;
    }
    function montrer(g, oui) {
        g.visible = oui;
        try { g.maximumSize = oui ? [10000, 10000] : [10000, 0]; } catch (e1) {}
    }
    function relayout() {
        try { w.layout.layout(true); } catch (e2) {}
        try { w.layout.resize(); } catch (e3) {}
    }
    // Apercu en direct : etiquette (structure.ID) et calques (structure > US) qui seront utilises
    function apercu() {
        var e = PT.etiquetteId(eSt.text, eL.text), n = PT.nomsCalques(eSt.text, eUs.text);
        tAp.text = "\u00c9tiquette : " + (e === "" ? "(aucune)" : e) + "      Calques : " + (n.length > 0 ? n.join("  >  ") : "(calque du tesson)");
    }
    function maj() {
        var dao = cDao.value, ele = cEle.value, sec = cSec.value;
        cE.enabled = dao;
        cI.enabled = dao;
        cU.enabled = dao;
        rT.enabled = dao;
        rN.enabled = dao;
        rA.enabled = dao;
        eC.enabled = dao && rF.value;
        eD.enabled = dao || ele;
        eA.enabled = !dao;
        eSecT.enabled = !cSecInd.value;
        eEleT.enabled = !cEleInd.value;
        montrer(gSec, sec);
        montrer(gEle, ele);
        relayout();
    }

    w.orientation = "column";
    w.alignChildren = ["fill", "top"];
    w.spacing = 10;
    w.margins = 16;

    // ---- en-tete : logo + nom
    gH = w.add("group");
    gH.orientation = "row";
    gH.alignChildren = ["left", "center"];
    gH.spacing = 12;
    PT.logo(gH);
    gHT = gH.add("group");
    gHT.orientation = "column";
    gHT.alignChildren = ["left", "top"];
    gHT.spacing = 0;
    tNom = gHT.add("statictext", undefined, PT.NOM_APPLI, {name: "titre"});
    try {
        tNom.graphics.font = ScriptUI.newFont("Arial", "BOLD", 22);
    } catch (eT) {}
    tNom.preferredSize.width = 200;
    tNom.preferredSize.height = 30;
    tSous = gHT.add("statictext", undefined, "Profils de tessons : dessin DAO, section noire, \u00e9l\u00e9vation", {name: "sous-titre"});
    grise(tSous);

    w.add("statictext", undefined, "1) S\u00e9lectionnez le tesson : UN trac\u00e9 ouvert (bord, fond ou profil complet), \u00e0 l'\u00e9chelle 1:1,");
    w.add("statictext", undefined, "    l\u00e8vre en haut, face externe \u00e0 gauche.");
    w.add("statictext", undefined, info.anchorX === null ?
        "2) D\u00e9part du diam\u00e8tre : automatique = point le plus HAUT (bord, complet) ou le plus BAS (fond)." :
        "2) D\u00e9part du diam\u00e8tre : le point d'ancrage que vous avez s\u00e9lectionn\u00e9.");
    w.add("statictext", undefined, "3) Remplissez la fen\u00eatre. Les options avanc\u00e9es sont dans l'onglet \u00ab Compl\u00e9ments \u00bb.");

    gT = ligne(w, "Tesson :", 125);
    rB = gT.add("radiobutton", undefined, "Bord", {name: "bord"});
    rF = gT.add("radiobutton", undefined, "Fond", {name: "fond"});
    rC = gT.add("radiobutton", undefined, "Complet", {name: "complet"});
    rB.value = true;
    aide(rB, "Tesson de bord (l\u00e8vre en haut) : le diam\u00e8tre part du point le plus haut.");
    aide(rF, "Fond : trac\u00e9 avec une ligne droite en haut (cassure) ; le diam\u00e8tre part du point le plus bas.");
    aide(rC, "Profil complet : bord et fond dans UN seul trac\u00e9 ouvert (l\u00e8vre en haut, pied en bas) ; le diam\u00e8tre part du point le plus haut.");

    gD = ligne(w, "Diam\u00e8tre (cm) :", 125);
    eD = gD.add("edittext", undefined, "", {name: "diametre"});
    eD.preferredSize.width = 90;
    aide(eD, "Diam\u00e8tre r\u00e9el du vase au point de d\u00e9part, en centim\u00e8tres (17,5 ou 18).");

    gSt = ligne(w, "Structure :", 125);
    eSt = gSt.add("edittext", undefined, "", {name: "structure"});
    eSt.preferredSize.width = 100;
    gSt.add("statictext", undefined, "(ex. 736 ; facultatif) = calque de la structure");
    aide(eSt, "Num\u00e9ro de la structure. Le dessin est rang\u00e9 dans le calque de ce nom, et l'\u00e9tiquette devient structure.ID.");

    gUs = ligne(w, "US :", 125);
    eUs = gUs.add("edittext", undefined, "", {name: "us"});
    eUs.preferredSize.width = 100;
    gUs.add("statictext", undefined, "(ex. 736.1 ou simplement 1 ; facultatif) = sous-calque");
    aide(eUs, "Unit\u00e9 stratigraphique : sous-calque du calque de la structure. \u00ab 1 \u00bb donne 736.1 pour la structure 736.");

    gL = ligne(w, "N\u00b0 du tesson (ID) :", 125);
    eL = gL.add("edittext", undefined, "", {name: "id"});
    eL.preferredSize.width = 100;
    gL.add("statictext", undefined, "(ex. 20 ; structure 736 -> \u00e9tiquette 736.20)");
    aide(eL, "Num\u00e9ro du tesson. \u00c9tiquette = structure.ID (nom du groupe + texte sous le dessin + \u00e9tiquette des sections noires et des \u00e9l\u00e9vations). Sans structure : l'ID tel quel (ex. 20008.26).");

    tAp = w.add("statictext", undefined, "\u00c9tiquette : (aucune)      Calques : (calque du tesson)", {name: "apercu"});
    tAp.preferredSize.width = 520;
    grise(tAp);

    gS = ligne(w, "\u00c9chelle de sortie : 1 /", 125);
    eS = gS.add("edittext", undefined, String(PT.ECHELLE_SORTIE_DEFAUT), {name: "echelle"});
    eS.preferredSize.width = 50;
    gS.add("statictext", undefined, "(4 = 1/4 ; 1 = pas de r\u00e9duction)");

    tp = w.add("tabbedpanel");
    tp.alignChildren = ["fill", "top"];
    t1 = tp.add("tab", undefined, "Dessin DAO");
    t2 = tp.add("tab", undefined, "Compl\u00e9ments (section noire, \u00e9l\u00e9vation)");
    t1.orientation = "column";
    t1.alignChildren = ["left", "top"];
    t1.spacing = 8;
    t2.orientation = "column";
    t2.alignChildren = ["left", "top"];
    t2.spacing = 8;

    // ---- onglet 1 : dessin DAO
    cDao = t1.add("checkbox", undefined, "Cr\u00e9er le dessin DAO (profil, axe, lignes, r\u00e9duction, groupe)", {name: "dao"});
    cDao.value = true;
    aide(cDao, "D\u00e9cochez pour ne cr\u00e9er QUE la section noire et/ou l'\u00e9l\u00e9vation (onglet Compl\u00e9ments) \u00e0 partir du tesson, sans dessin DAO.");
    cE = t1.add("checkbox", undefined, "Traitement de surface externe", {name: "ext"});
    cI = t1.add("checkbox", undefined, "Traitement de surface interne", {name: "int"});
    cU = t1.add("checkbox", undefined, "Diam\u00e8tre incertain (rectangle blanc)", {name: "inc"});
    cE.value = false;
    cI.value = false;
    cU.value = false;
    gF = ligne(t1, "Finition :", 80);
    rT = gF.add("radiobutton", undefined, "Tourn\u00e9e", {name: "tournee"});
    rN = gF.add("radiobutton", undefined, "Non tourn\u00e9e", {name: "non"});
    rA = gF.add("radiobutton", undefined, "Finie au tour", {name: "fini"});
    rT.value = true;
    gC = ligne(t1, "Couleur du fond (hex) :", 150);
    eC = gC.add("edittext", undefined, PT.COULEUR_FOND_DEFAUT, {name: "couleur"});
    eC.preferredSize.width = 80;
    gC.add("statictext", undefined, "(fonds seulement ; vide = pas de couleur)");

    // ---- onglet 2 : compl\u00e9ments
    t2.add("statictext", undefined, "Rang\u00e9s dans les m\u00eames calques que le dessin (structure > US) et, automatiquement, sur des plans de travail");
    t2.add("statictext", undefined, "\u00e0 part (\u00ab Section \u00bb, \u00ab \u00c9l\u00e9vation \u00bb), cr\u00e9\u00e9s au premier usage. Sur ces planches : classement par TYPE > TYPOLOGIE.");

    cSec = t2.add("checkbox", undefined, "Section noire + \u00e9tiquette inclin\u00e9e (comme sur les planches)", {name: "sec"});
    cSec.value = false;
    gSec = t2.add("group");
    gSec.orientation = "column";
    gSec.alignChildren = ["left", "top"];
    gSec.margins = [20, 0, 0, 0];
    gSecT = ligne(gSec, "Type (ex. DI.3, Jt.2) :", 150);
    eSecT = gSecT.add("edittext", undefined, "", {name: "secType"});
    eSecT.preferredSize.width = 100;
    cSecInd = gSecT.add("checkbox", undefined, "Ind\u00e9termin\u00e9e", {name: "secInd"});
    cSecInd.value = false;
    gSecY = ligne(gSec, "Typologie (a, b, c\u2026) :", 150);
    eSecY = gSecY.add("edittext", undefined, "", {name: "secTypo"});
    eSecY.preferredSize.width = 100;
    gSecY.add("statictext", undefined, "(seulement la lettre : a, b ou c\u2026 ; facultatif)");

    cEle = t2.add("checkbox", undefined, "Vue en \u00e9l\u00e9vation du r\u00e9cipient (sans la coupe), avec son \u00e9tiquette", {name: "ele"});
    cEle.value = false;
    aide(cEle, "N\u00e9cessite le diam\u00e8tre : profil externe \u00e0 gauche et son sym\u00e9trique \u00e0 droite.");
    gEle = t2.add("group");
    gEle.orientation = "column";
    gEle.alignChildren = ["left", "top"];
    gEle.margins = [20, 0, 0, 0];
    gEleT = ligne(gEle, "Type (ex. OI.3, Pt.4) :", 150);
    eEleT = gEleT.add("edittext", undefined, "", {name: "eleType"});
    eEleT.preferredSize.width = 100;
    cEleInd = gEleT.add("checkbox", undefined, "Ind\u00e9termin\u00e9e", {name: "eleInd"});
    cEleInd.value = false;
    gEleY = ligne(gEle, "Typologie (a, b, c\u2026) :", 150);
    eEleY = gEleY.add("edittext", undefined, "", {name: "eleTypo"});
    eEleY.preferredSize.width = 100;
    gEleY.add("statictext", undefined, "(seulement la lettre : a, b ou c\u2026 ; facultatif)");

    gA = ligne(t2, "Si \u00ab Cr\u00e9er le dessin DAO \u00bb est d\u00e9coch\u00e9 : le tesson est d\u00e9j\u00e0 \u00e0 l'\u00e9chelle 1 /", 0);
    eA = gA.add("edittext", undefined, "1", {name: "echAct"});
    eA.preferredSize.width = 40;
    gA.add("statictext", undefined, "(1 = grandeur nature ; 4 = d\u00e9j\u00e0 r\u00e9duit au 1/4)");

    // ---- pied : copyright + boutons
    gB = w.add("group");
    gB.orientation = "row";
    gB.alignment = ["fill", "top"];
    gB.alignChildren = ["left", "center"];
    tCopy = gB.add("statictext", undefined, PT.COPYRIGHT, {name: "copyright"});
    grise(tCopy);
    gSp = gB.add("group");
    gSp.alignment = ["fill", "center"];
    bC = gB.add("button", undefined, "Annuler", {name: "cancel"});
    bO = gB.add("button", undefined, "OK", {name: "ok"});

    cDao.onClick = maj;
    cSec.onClick = maj;
    cEle.onClick = maj;
    cSecInd.onClick = maj;
    cEleInd.onClick = maj;
    rB.onClick = maj;
    rF.onClick = maj;
    rC.onClick = maj;
    eSt.onChanging = apercu;
    eUs.onChanging = apercu;
    eL.onChanging = apercu;

    bO.onClick = function () {
        var dao = cDao.value, sec = cSec.value, ele = cEle.value, d = PT.parseNombre(eD.text), n = PT.parseEchelle(eS.text);
        var rgb = PT.parseHex(eC.text), act = PT.parseEchelle(eA.text), st = PT.trim(eSt.text), id = PT.trim(eL.text);
        if (!dao && !sec && !ele) {
            alert("Rien \u00e0 cr\u00e9er : cochez \u00ab Cr\u00e9er le dessin DAO \u00bb, ou (onglet Compl\u00e9ments) une section noire ou une \u00e9l\u00e9vation.");
            return;
        }
        if ((dao || ele) && (isNaN(d) || d <= 0)) {
            alert("Saisissez un diam\u00e8tre valide en cm (par exemple 18 ou 17,5).");
            return;
        }
        if (isNaN(n) || n < 1 || n > 100) {
            alert("Saisissez une \u00e9chelle de sortie valide : 4 pour du 1/4, 1 pour ne pas r\u00e9duire.");
            return;
        }
        if (dao && rF.value && rgb === null) {
            alert("Saisissez la couleur du fond en hexad\u00e9cimal (6 caract\u00e8res, par exemple 939598), ou laissez vide pour ne pas colorer le fond.");
            return;
        }
        if (sec && !cSecInd.value && PT.trim(eSecT.text) === "") {
            alert("Section noire : indiquez le TYPE (par exemple DI.3) ou cochez \u00ab Ind\u00e9termin\u00e9e \u00bb.");
            return;
        }
        if (ele && !cEleInd.value && PT.trim(eEleT.text) === "") {
            alert("\u00c9l\u00e9vation : indiquez le TYPE (par exemple OI.3) ou cochez \u00ab Ind\u00e9termin\u00e9e \u00bb.");
            return;
        }
        if (st !== "" && id === "") {
            alert("Structure indiqu\u00e9e : saisissez aussi le num\u00e9ro du tesson (ID), par exemple 20 pour obtenir l'\u00e9tiquette " + st + ".20.");
            return;
        }
        if (!dao && (isNaN(act) || act < 1 || act > 100)) {
            alert("Saisissez l'\u00e9chelle actuelle du tesson : 1 s'il est \u00e0 taille r\u00e9elle, 4 s'il est d\u00e9j\u00e0 au 1/4.");
            return;
        }
        res = {dao: dao, diametreCm: (isNaN(d) ? 0 : d), fond: rF.value, complet: rC.value,
               exterieur: dao && cE.value, interieur: dao && cI.value, incertain: dao && cU.value,
               finition: (dao && rN.value) ? "non" : ((dao && rA.value) ? "fini" : "tournee"),
               offExt: rF.value ? PT.OFF_EXT_FOND : PT.OFF_EXT_DEFAUT, offInt: rF.value ? PT.OFF_INT_FOND : PT.OFF_INT_DEFAUT,
               echelle: n, echelleActuelle: (dao ? 1 : act),
               structure: st, us: PT.nomUS(st, eUs.text), noms: PT.nomsCalques(st, eUs.text), etiquette: PT.etiquetteId(st, id),
               couleurFond: (dao && rF.value && rgb !== null) ? rgb : "",
               section: {actif: sec, type: PT.trim(eSecT.text), indetermine: cSecInd.value, typologie: PT.trim(eSecY.text)},
               elevation: {actif: ele, type: PT.trim(eEleT.text), indetermine: cEleInd.value, typologie: PT.trim(eEleY.text)}};
        w.close(1);
    };
    w.defaultElement = bO;
    w.cancelElement = bC;
    eD.active = true;
    // Place reservee : la fenetre garde, des le depart, la hauteur qu'elle aura quand toutes les options des
    // Complements sont visibles (elle n'a donc pas besoin de grandir quand on coche une case)
    try {
        montrer(gSec, true);
        montrer(gEle, true);
        w.layout.layout(true);
        if (tp.preferredSize.height > 0 && tp.preferredSize.width > 0) { tp.minimumSize = [tp.preferredSize.width, tp.preferredSize.height]; }
    } catch (e5) {}
    maj();

    if (w.show() !== 1) { return null; }
    return res;
};

/* ------------------------------------------------------------------ */
/*  Programme principal                                                */
/* ------------------------------------------------------------------ */

PT.main = function () {
    var oldCS = null, csChanged = false, doc, info, rep, sy, segs, calc = null, st, calque, crees, i, rayon, groupe = null, parentOrigine, deplace = false, el;
    var n, sEx, sonde, avert = [], gb, hautY, basY, axeX, dirBas, opts, geo = null, blanc, ycentre, couleurFond, asset, rect = null;
    var extras = [], ancienNom = "", nomId, calqueActif = null, sel, journal = {layers: [], artboards: []}, planActif = -1;
    var cible = null, etatsCalques = [], ptsOrig = null, largeurOrig = null;
    try {
        if (app.documents.length === 0) {
            alert("Ouvrez un document Illustrator contenant le tesson, puis relancez le script.");
            return;
        }
        doc = app.activeDocument;
        try {
            oldCS = app.coordinateSystem;
            app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            csChanged = true;
        } catch (e0) {}
        try { calqueActif = doc.activeLayer; } catch (e13) {}
        try { planActif = doc.artboards.getActiveArtboardIndex(); } catch (e15) { planActif = -1; }

        info = PT.lireSelection(doc);
        rep = PT.fenetre(info);
        if (!rep) { return; }

        sy = info.yUp ? 1 : -1;                     // repere canonique : y vers le haut ; un fond est dessine debout, comme un bord
        dirBas = info.yUp ? -1 : 1;                 // sens "vers le bas" dans les coordonnees du document
        segs = PT.lireSegments(info.path, sy);
        n = (rep.echelle > 1) ? rep.echelle : 1;
        sEx = rep.echelleActuelle / n;              // echelle des sections / elevations par rapport au tesson selectionne
        if (rep.dao || rep.elevation.actif) {
            // (sans dessin DAO, le tesson peut deja etre reduit : le rayon est alors exprime a SON echelle)
            rayon = (rep.diametreCm / 2) * PT.PT_PAR_CM * PT.ECHELLE / rep.echelleActuelle;
            opts = {
                rayon: rayon,
                ancreX: info.anchorX,
                exterieur: rep.exterieur,
                interieur: rep.interieur,
                offExt: rep.offExt,
                offInt: rep.offInt
            };
            calc = rep.complet ? PT.computeComplet(segs, opts) : (rep.fond ? PT.computeFond(segs, opts) : PT.compute(segs, opts));
        }
        if (rep.dao && rep.incertain) {
            geo = PT.geomRect(calc, n, rep.finition !== "tournee");     // (avant toute creation : une erreur ne laisse rien derriere)
        }
        nomId = (rep.etiquette !== "") ? rep.etiquette : ("Profil tesson - diam\u00e8tre " + rep.diametreCm + " cm (1/" + rep.echelle + ")");

        st = PT.styleDe(info.path, doc);
        calque = PT.calqueDe(info.path, doc);
        parentOrigine = info.path.parent;
        try { ancienNom = info.path.name; } catch (e9) { ancienNom = ""; }
        try { ptsOrig = PT.copierPoints(info.path); } catch (e17) { ptsOrig = null; }
        try { largeurOrig = info.path.strokeWidth; } catch (e18) { largeurOrig = null; }
        crees = [];
        try {
            // Calques de destination : structure > US ; sans structure, le dessin DAO reste dans le calque du tesson et
            // les sections / elevations vont dans le calque "Sans structure"
            if (rep.noms.length > 0) {
                cible = PT.calqueCible(doc, rep.noms, journal, etatsCalques);
            } else if (rep.section.actif || rep.elevation.actif) {
                cible = PT.calqueCible(doc, [PT.NOM_SANS_STRUCTURE], journal, etatsCalques);
            }
            if (rep.dao) {
                groupe = ((rep.noms.length > 0) ? cible : calque).groupItems.add();
                // Pile (du fond vers le devant) : zones de traitement de surface, copie coloree du fond, lignes et
                // profils, rectangle blanc, tesson d'origine. Les zones sont creees EN PREMIER : elles se retrouvent
                // ainsi tout au fond de la pile du groupe.
                for (i = 0; i < calc.elements.length; i++) {
                    el = calc.elements[i];
                    if (/^Traitement/.test(el.nom)) { crees.push(PT.ecrireChemin(groupe, el.segs, sy, st, el.nom, el.ferme)); }
                }
                if (rep.fond && rep.couleurFond) {
                    couleurFond = PT.couleurRVB(doc, rep.couleurFond);
                    crees.push(PT.ecrireRempli(groupe, segs, sy, couleurFond, "Tesson - fond color\u00e9 (copie ferm\u00e9e, sans contour)"));
                }
                for (i = 0; i < calc.elements.length; i++) {
                    el = calc.elements[i];
                    if (!/^Traitement/.test(el.nom)) { crees.push(PT.ecrireChemin(groupe, el.segs, sy, st, el.nom, el.ferme)); }
                }
                sonde = PT.ecrireSonde(groupe, calc.xc, calc.T * sy, calc.Bt * sy);
                if (geo) {
                    blanc = PT.couleurGris(doc, [255, 255, 255], 0);
                    rect = PT.ecrireRect(groupe, geo.x0, geo.x1, geo.yHaut * sy, geo.yBas * sy, blanc, "Interruption de section (diam\u00e8tre incertain)");
                    crees.push(rect);
                }
                // le tesson d'origine rejoint le groupe, au premier plan, et s'appelle "section"
                info.path.move(groupe, ElementPlacement.PLACEATBEGINNING);
                deplace = true;
                try { info.path.name = "section"; } catch (e10) {}
                // ceinture et bretelles : zones de traitement explicitement renvoyees a l'arriere du groupe
                for (i = 0; i < crees.length; i++) {
                    if (/^Traitement/.test(crees[i].name)) { try { crees[i].zOrder(ZOrderMethod.SENDTOBACK); } catch (e6) {} }
                }
                groupe.name = nomId;                    // le groupe porte le nom de l'etiquette ID
                PT.reduire(groupe, rep.echelle);
                PT.epaisseur(groupe, PT.EPAISSEUR_TRAIT);
                if (rect) { rect.strokeWidth = PT.INTERRUPTION_CONTOUR; }     // seul trait qui n'est pas a 0,5 : contour blanc de 1 pt

                // Apres la reduction : position exacte de l'axe, du haut et du bas du dessin (lue sur la sonde)
                gb = sonde.geometricBounds;
                axeX = gb[0];
                hautY = gb[1];
                basY = gb[3];
                try { sonde.remove(); } catch (e8) {}
                // Finition : tournee = barre simple (rien) ; non tournee / finie au tour = symbole a gauche de l'axe, taille d'origine
                if (rep.finition !== "tournee") {
                    asset = (rep.finition === "non") ? PT.ASSET_NT : PT.ASSET_FT;
                    ycentre = hautY + dirBas * Math.min(PT.SYMBOLE_CENTRE, Math.abs(hautY - basY) / 2);
                    PT.ecrireAsset(groupe, asset, axeX, ycentre, dirBas, PT.couleurGris(doc, [35, 31, 32], 100),
                        (rep.finition === "non") ? "Non tourn\u00e9e" : "Fini au tour");
                }
                // Etiquette : creee APRES la reduction, donc a sa taille reelle (Myriad Pro Regular 8 pt) ; ancree sur le bas de l'axe
                if (rep.etiquette !== "") {
                    PT.etiquette(groupe, rep.etiquette, doc, axeX, basY, avert);
                }
            }

            // Sections noires / elevations : rangees dans leurs planches (plans de travail a part)
            if (rep.section.actif || rep.elevation.actif) {
                PT.ajouterExtras(doc, rep, segs, calc, sEx, sy, st, avert, extras, journal, cible);
            }
        } catch (e2) {
            // d'abord le tesson (il doit retrouver sa place AVANT que le groupe et les calques crees ne disparaissent)
            if (deplace) {
                try { info.path.name = ancienNom; } catch (e12) {}
                try { info.path.move(parentOrigine, ElementPlacement.PLACEATEND); } catch (e7) {}
                PT.restaurerPoints(info.path, ptsOrig, largeurOrig);      // (la reduction l'avait modifie : taille et contour d'origine)
            }
            try { if (groupe) { groupe.remove(); } } catch (e3) {}
            PT.annulerExtras(extras, journal);
            throw e2;
        }
        sel = groupe ? groupe : (extras.length > 0 ? extras[extras.length - 1] : null);
        try { if (sel) { doc.selection = [sel]; } } catch (e5) {}
        try { if (calqueActif) { doc.activeLayer = calqueActif; } } catch (e14) {}
        try { if (planActif >= 0) { doc.artboards.setActiveArtboardIndex(planActif); } } catch (e16) {}
        app.redraw();
        if (avert.length > 0) { alert(avert.join("\n")); }
    } catch (e) {
        alert(e.message);
    } finally {
        PT.refermer(etatsCalques);
        if (csChanged) { try { app.coordinateSystem = oldCS; } catch (e4) {} }
    }
};

if (typeof PT_TEST === "undefined") { PT.main(); }
