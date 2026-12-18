/*
  Vectomato for Affinity  -  (c) Thomas Gagnaire, 2026
  https://github.com/ThomasGagnaire/Vectomato

  Pottery sherd profiles in Affinity: CAD drawing (rim, base, complete profile, body sherd), black section, elevation.
  This is the Affinity version of Vectomato.jsx (Adobe Illustrator). Both versions share the same calculation core
  (everything between the two "SHARED CORE" markers below is generated from Vectomato.jsx by a build script).

  HOW TO USE
    1. Affinity > Settings > Scripting: turn scripting on (it is off by default). Vectomato needs no file or network access.
    2. Window > Scripting > Script Editor > New Script: paste this whole file, then "Save as..." (title Vectomato, a category)
       to put it in the Scripts Library. After that, run it from the Scripts Library panel (first run: click "Trust & Run").
       To share it as a .afscript file, use the export button of the Scripts Library.
    3. Draw the sherd at 1:1 scale as ONE OPEN CURVE (outer face on the left, lip - or joining line - at the top),
       select it, run the script, fill in the window (3 short pages: 1/3, 2/3, 3/3).
       Diameter start (body sherds, bases): leave "Automatic", or choose "Marker object": select the sherd AND one small
       object (a dot, a short line) placed where the diameter was taken, then run the script.
    The window is in English or French: use the switch on the first page.

  NOTE: written from the public Affinity scripting documentation and checked against a simulation of it, not in the application
  itself. If an alert appears, please report its exact text (including the last "Details for the bug report" line) on GitHub.

  VECTOMATO POUR AFFINITY - mode d'emploi rapide
    1. Affinity > Reglages > Scripts : activer les scripts (desactives par defaut). Vectomato n'a besoin d'aucun acces aux fichiers.
    2. Fenetre > Scripts > Editeur de scripts > Nouveau script : coller ce fichier en entier, puis "Enregistrer sous..."
       (titre Vectomato, une categorie) pour le ranger dans la bibliotheque de scripts. Ensuite, le lancer depuis le panneau
       Bibliotheque de scripts (premier lancement : cliquer sur "Faire confiance et executer").
       Pour le partager en fichier .afscript : bouton d'export de la bibliotheque de scripts.
    3. Dessiner le tesson a l'echelle 1:1 en UNE SEULE COURBE OUVERTE (face externe a gauche, levre en haut),
       la selectionner, lancer le script et remplir la fenetre (3 pages courtes : 1/3, 2/3, 3/3).
       Depart du diametre (panses, fonds) : laisser "Automatique", ou choisir "Objet repere" : selectionner le tesson ET un
       petit objet (un point, un trait court) place la ou le diametre a ete pris, puis lancer le script.
    La fenetre est en francais ou en anglais : interrupteur sur la premiere page.
*/

/* Language of the window the first time: "auto" (system language), "fr" or "en". It can always be changed in the window. */
var VECTOMATO_LANGUAGE = "auto";

/* ===================== SHARED CORE (generated from Vectomato.jsx by build_aff.js: do not edit here) ===================== */
var PT = {};

PT.ECHELLE = 1;               // 1 = drawing at 1:1 scale
PT.PT_PAR_CM = 72 / 2.54;     // Illustrator points per cm
PT.TOL_TOP = 0.02;            // tolerance (pt) for recognizing the top contact line
PT.OFF_EXT_DEFAUT = 1.86;     // RIM: offset toward the center, outer surface treatment, in x sherd width (measured on the PDF)
PT.OFF_INT_DEFAUT = 1.22;     // RIM: same, inner surface treatment
PT.ECH_MIN_EXT = 0.64;        // RIM: MINIMUM horizontal scale of the outer surface treatment (value from the PDF): never more central
PT.ECH_MIN_INT = 0.75;        // RIM: same, inner surface treatment (0.757 on the PDF)
PT.OFF_EXT_FOND = 0.95;       // BASE: offset toward the center, outer surface treatment, in x sherd width (measured on the screenshots)
PT.OFF_INT_FOND = 0.45;       // BASE: same, inner surface treatment
PT.ECH_MIN_EXT_FOND = 0.76;   // BASE: minimum horizontal scale, outer surface treatment (0.76 on the screenshots)
PT.ECH_MIN_INT_FOND = 0.83;   // BASE: same, inner surface treatment (0.83-0.85 on the screenshots)
PT.VIDE_HAUT = 0.5;           // RIM: the inner top line starts at the inner tip + 0.5 x sherd width (does not touch the sherd)
PT.OFF_EXT_PANSE = 0.95;      // BODY SHERD : shift towards the axis of the outer treatment, in x width of the sherd (same as the bases)
PT.OFF_INT_PANSE = 0.45;      // BODY SHERD : idem, inner treatment
PT.ECH_MIN_EXT_PANSE = 0.76;  // BODY SHERD : minimum horizontal scale of the outer treatment
PT.ECH_MIN_INT_PANSE = 0.83;  // BODY SHERD : idem, inner treatment
PT.VIDE_FOND = 0.15;          // BASE: free zone on the inside (section interruption): starts at the end of the sherd + 0.15 x sherd width
PT.DEBUT_LIGNE_FOND = 0.2;    // BASE: the base line (section) starts UNDER the sherd, at the foot + 0.2 x sherd width (as in the teacher's example)
PT.PENTE_HAUT_MAX = 1.7;      // BASE: max slope (|dy| / |dx|) of the top line when it is OBLIQUE (slanted break): 1.7 = about 60 degrees
PT.CREUX_SOMMET = 0.12;       // RIM: dip at the top of the lip (bump then dip before the tip) filled in if it is less than 12% of the height
PT.PENTE_SOMMET = 0.35;       // RIM: ... and if the top of the lip between the bump and the tip is roughly flat (max slope 0.35 = 19 degrees)
PT.TOL_PIED = 0.015;          // BASE: the foot (outer support point) is searched within 1.5% of the height of the lowest point
PT.EPAISSEUR_TRAIT = 0.5;       // final stroke width of ALL strokes, in points
PT.ECHELLE_SORTIE_DEFAUT = 4;  // the result is scaled down to 1/4 scale (changeable in the dialog)
PT.COULEUR_FOND_DEFAUT = "939598";  // default color of the colored copy of the base (gray K50); changeable in the dialog
PT.INTERRUPTION_LARGEUR = 20;  // width of the white rectangle (uncertain diameter), in FINAL pt (after reduction)
PT.INTERRUPTION_CONTOUR = 1;   // the white rectangle has a 1 pt WHITE stroke (so it hides the top line); its geometry does not extend beyond the drawing
PT.SYMBOLE_CENTRE = 4.25;      // center of the finish symbol, in final pt below the top line
PT.ETIQUETTE_TAILLE = 8;       // label: 8 pt type size
PT.ETIQUETTE_DECALAGE = -8;    // label: anchor point at the bottom of the axis, centered, baseline shift (character) of -8 pt
PT.ETIQ_INCL_ANGLE = 45;       // black section: label tilted at 45 degrees
PT.ETIQ_INCL_ECART = 2;        // black section: gap (final pt) between the top of the section and the corner of the label
PT.PLAN_LARGEUR = 595.276;     // plates: "Section" / "Elevation" artboards: A4 portrait (210 x 297 mm), in pt
PT.PLAN_HAUTEUR = 841.89;
PT.PLAN_MARGE = 40;            // inner margin of an artboard
PT.PLAN_ECART = 50;            // gap between two successive artboards (the next one is created to the right)
PT.PLAN_DISTANCE = 1500;       // distance between the FIRST artboard of a plate and everything that already exists
PT.PLANS_PAR_RANGEE = 6;       // artboards of a plate: 6 per row, then a new row BELOW (stays within the Illustrator canvas)
PT.PLAN_RANGEES_RESERVEES = 3; // rows reserved for the "Section" plate before the "Elevation" band (placed lower): 6 x 3 = 18 A4 artboards
PT.PLAN_ECART_BANDE = 400;     // gap between the last row reserved for "Section" and the 1st row of "Elevation"
PT.COL_LIBELLE = 36;           // left column reserved for the typology name (a, b, c...)
PT.ECART_X = 14;               // horizontal gap between two groups of the same row
PT.ECART_LIGNE = 14;           // vertical gap between two lines of the same typology
PT.ECART_RANGEE = 8;           // vertical gap between two typologies
PT.ECART_TYPE = 20;            // vertical gap between two types
PT.TITRE_TYPE_TAILLE = 22;     // type title (DI.3...): font size in pt
PT.TITRE_TYPO_TAILLE = 16;     // typology name (a, b, c...): font size in pt
PT.TITRE_HAUTEUR = 38;         // height reserved for a type title (text + rule)
PT.AUTO = "[auto] ";           // prefix of the decorations drawn by the script (titles, rules): redone at each arrangement onto the plate
PT.NOM_APPLI = "Vectomato";
PT.COPYRIGHT = "\u00a9 Thomas Gagnaire, 2026";
PT.TAG_SECTION = "Vectomato:section";       // note (Attributes panel) of a "black section" group: it is what allows it to be arranged onto the plate
PT.TAG_ELEVATION = "Vectomato:elevation";   // same for an elevation; followed by ":bas" (base: set on its ground line) or ":haut"
PT.POLICES_TITRE = ["Arial-BoldItalicMT", "ArialMT-BoldItalic", "Arial-BoldItalic", "Helvetica-BoldOblique"];
PT.ETIQUETTE_POLICE = "MyriadPro-Regular";

/* ------------------------------------------------------------------ */
/*  Language (English / French)                                        */
/*  Every text shown to the user (dialog, messages) and every name the  */
/*  script writes in the document (layers, artboards, paths) comes from */
/*  the tables below. The language is chosen in the dialog ("Language") */
/*  and remembered; the first time it follows the Illustrator interface */
/*  language (French -> French, anything else -> English).               */
/*  To add a language: add its code to PT.LANGS and a PT.TX.xx table.   */
/* ------------------------------------------------------------------ */
PT.LANGS = ["en", "fr"];
PT.LANG_NAMES = {en: "English", fr: "Fran\u00e7ais"};
PT.LANG_PREF = "plugin/Vectomato/language";     // key under which the chosen language is remembered
PT.URL_GITHUB = "https://github.com/ThomasGagnaire/Vectomato";
// Interface options that rely on native ScriptUI features (images created while the window is open, image buttons, saved
// preferences). They are switched OFF because a crash of Illustrator was reported with them: the window uses only plain
// controls (text buttons FR / EN, fields, buttons). Set to true only to experiment.
PT.DRAPEAUX_IMAGES = false;      // FR / EN buttons as pictures (flags) instead of text buttons
PT.PREFS_ACTIVES = false;        // remember the language through app.preferences
PT.CHOISIR_ACTIF = false;        // "Choose..." button (pick the diameter start from inside the window): OFF, the anchor point is selected BEFORE running the script
// Diagnostic log (OFF: nothing is written anywhere). When true, every step is appended to Vectomato_log.txt on the Desktop
// (rewritten at each run); only useful to find where Illustrator stops if it ever crashes.
PT.TRACE = false;
PT.traceOuvert = false;
PT.trace = function (msg) {
    var f;
    if (!PT.TRACE) { return; }
    try {
        f = new File(Folder.desktop + "/Vectomato_log.txt");
        f.encoding = "UTF-8";
        if (f.open(PT.traceOuvert ? "a" : "w")) {
            f.writeln(String(msg));
            f.close();
            PT.traceOuvert = true;
        }
    } catch (e) {}
};
PT.langue = "en";
PT.TX = {};
PT.TX.en = {
    "n.section": "Section",
    "n.elevation": "Elevation",
    "n.nostruct": "No structure",
    "n.undetermined": "Undetermined",
    "n.blackshape": "Black section",
    "n.silhouette": "Elevation",
    "n.sherd": "section",
    "n.axis": "Axis",
    "n.top_inner": "Inner top line",
    "n.ts_inner": "Inner surface treatment",
    "n.ts_outer": "Outer surface treatment",
    "n.outer_top": "Outer profile + top line",
    "n.base_line": "Base line (section)",
    "n.base_outer": "Base line + outer profile",
    "n.bottom_cut": "Bottom line (section)",
    "n.bottom_outer_top": "Bottom line + outer profile + top line",
    "n.label_id": "ID label",
    "n.label_tilted": "Tilted label",
    "n.fill_base": "Sherd - coloured base (closed copy, no stroke)",
    "n.interruption": "Section break (uncertain diameter)",
    "n.finish_non": "Non-wheel-thrown",
    "n.finish_fini": "Wheel-finished",
    "n.default_group": "Sherd profile - diameter {0} cm (1/{1})",
    "n.type_title": "Type title",
    "n.type_rule": "Type rule",
    "n.typo_name": "Typology name",
    "n.align_line": "Alignment line",
    "q.open": "\"",
    "q.close": "\"",
    "m.no_top": "Cannot find the top of the sherd.",
    "m.top_is_end": "The highest point of the sherd is an end of the path. The sherd must form a lip: a line that rises, goes around the lip, then comes back down.",
    "m.faces_merged": "Cannot tell the outer face from the inner face of the sherd (the two faces coincide under the lip).",
    "m.no_segment": "The sherd contains no segment.",
    "m.too_flat": "The sherd is too flat to be processed.",
    "m.diameter_small": "The diameter entered is too small for this sherd: the radius must exceed the width of the sherd.",
    "m.few_segments": "The sherd does not contain enough segments.",
    "m.base_topline": "Cannot locate the top line of the sherd: a base must be ONE open path (inner face, straight line at the top, outer face, foot and base). The top line must be a STRAIGHT segment (horizontal or inclined up to about 60 degrees) that forms an angle with both faces. Join the two faces with that line (Object > Path > Join, Ctrl+J).",
    "m.base_faces": "The sherd must include the outer face, the top line and the inner face.",
    "m.select_first": "First select the sherd (a single open path), then run the script again.\n\nOptional: with the Direct Selection tool (A), click the anchor point where the diameter line starts.",
    "m.one_path": "The selection must contain a single path: the sherd.\n\nIf the sherd is made of several strokes, join them first (Object > Path > Join, Ctrl+J).",
    "m.open_path": "The sherd must be an open path (as in the PDF: the two bottom ends are not connected).",
    "m.few_points": "The sherd contains too few anchor points.",
    "m.no_room": "Not enough room between the sherd and the axis for the section break (uncertain diameter).",
    "m.font_myriad": "The font Myriad Pro Regular was not found: the label uses the document's default font.",
    "m.font_arial": "The font Arial Bold Italic was not found: plate titles use the document's default font.",
    "m.artboard_fail": "Cannot create the artboard {0}: {1}",
    "m.plate_full": "The plate {0} is full: it cannot exceed {1} artboards (otherwise it would overlap the plate {2}). Export or delete some sections, or increase PT.PLAN_RANGEES_RESERVEES at the top of the file.",
    "m.artboard_created": "Artboard created: {0} (far to the right of the others; use the Artboards panel to go there). Items are arranged there automatically.",
    "m.no_doc": "Open an Illustrator document containing the sherd, then run the script again.",
    "d.subtitle": "Pottery sherd profiles: CAD drawing, black section, elevation",
    "d.info1": "1) Select the sherd: ONE open path (rim, base, complete profile or body sherd), at 1:1 scale,",
    "d.info1b": "    lip (or joining line) at the top, outer face on the left.",
    "d.info2": "2) Enter the diameter. To start it at a given point: select ONE anchor point of the sherd (Direct Selection) BEFORE running the script.",
    "d.info3": "3) Fill in the window. Advanced options are in the \"Extras\" tab.",
    "d.sherd": "Sherd:",
    "d.rim": "Rim",
    "d.base": "Base",
    "d.complete": "Complete",
    "d.rim.tip": "Rim sherd (lip at the top): the diameter starts at the highest point.",
    "d.base.tip": "Base: path with a straight line at the top (break); the diameter starts at the lowest point.",
    "d.complete.tip": "Complete profile: rim and base in ONE open path (lip at the top, foot at the bottom); the diameter starts at the highest point.",
    "d.diameter": "Diameter (cm):",
    "d.diameter.tip": "Real diameter of the vessel at the starting point, in centimetres (17.5 or 18).",
    "d.structure": "Structure:",
    "d.structure.hint": "(e.g. 736; optional) = structure layer",
    "d.structure.tip": "Structure number. The drawing is stored in the layer of that name, and the label becomes structure.ID.",
    "d.su": "SU:",
    "d.su.hint": "(e.g. 736.1 or simply 1; optional) = sublayer",
    "d.su.tip": "Stratigraphic unit: sublayer of the structure layer. \"1\" gives 736.1 for structure 736.",
    "d.id": "Sherd no. (ID):",
    "d.id.hint": "(e.g. 20; structure 736 -> label 736.20)",
    "d.id.tip": "Sherd number. Label = structure.ID (group name + text under the drawing + label of the black sections and elevations). Without a structure: the ID as typed (e.g. 20008.26).",
    "d.preview": "Label: {0}      Layers: {1}",
    "d.none": "(none)",
    "d.sherd_layer": "(the sherd's layer)",
    "d.scale": "Output scale: 1 /",
    "d.scale.hint": "(4 = 1/4; 1 = no reduction)",
    "d.tab_cad": "CAD drawing",
    "d.tab_extras": "Extras (black section, elevation)",
    "d.create_cad": "Create the CAD drawing (profile, axis, lines, reduction, group)",
    "d.create_cad.tip": "Uncheck to create ONLY the black section and/or the elevation (Extras tab) from the sherd, without the CAD drawing.",
    "d.ts_outer": "Outer surface treatment",
    "d.ts_inner": "Inner surface treatment",
    "d.uncertain": "Uncertain diameter (white rectangle)",
    "d.finish": "Finish:",
    "d.f_turned": "Wheel-thrown",
    "d.f_non": "Non-wheel-thrown",
    "d.f_fini": "Wheel-finished",
    "d.bgcolor": "Base colour (hex):",
    "d.bgcolor.hint": "(bases and body sherds only; empty = no colour)",
    "d.extras1": "Stored in the same layers as the drawing (structure > SU) and, automatically, on separate artboards",
    "d.extras2": "(\"Section\", \"Elevation\"), created on first use. On these plates: sorted by TYPE > TYPOLOGY.",
    "d.black_section": "Black section + tilted label (as on the plates)",
    "d.type_sec": "Type (e.g. DI.3, Jt.2):",
    "d.undetermined": "Undetermined",
    "d.typology": "Typology (a, b, c...):",
    "d.typology.hint": "(letter only: a, b or c...; optional)",
    "d.elevation": "Elevation view of the vessel (without the section), with its label",
    "d.elevation.tip": "Requires the diameter: outer profile on the left and its mirror image on the right.",
    "d.type_ele": "Type (e.g. OI.3, Pt.4):",
    "d.cur_scale": "If \"Create the CAD drawing\" is unchecked: the sherd is already at scale 1 /",
    "d.cur_scale.hint": "(1 = life size; 4 = already reduced to 1/4)",
    "d.language": "Language:",
    "d.cancel": "Cancel",
    "d.ok": "OK",
    "v.nothing": "Nothing to create: check \"Create the CAD drawing\", or (Extras tab) a black section or an elevation.",
    "v.diameter": "Enter a valid diameter in cm (for example 18 or 17.5).",
    "v.scale": "Enter a valid output scale: 4 for 1/4, 1 for no reduction.",
    "v.color": "Enter the base colour in hexadecimal (6 characters, for example 939598), or leave it empty for no base colour.",
    "v.sec_type": "Black section: enter the TYPE (for example DI.3) or check \"Undetermined\".",
    "v.ele_type": "Elevation: enter the TYPE (for example OI.3) or check \"Undetermined\".",
    "v.struct_id": "Structure entered: also enter the sherd number (ID), for example 20 to get the label {0}.20.",
    "v.cur_scale": "Enter the sherd's current scale: 1 if it is life size, 4 if it is already at 1/4.",
    "n.panse_outline": "Outer profile",
    "n.fill_panse": "Sherd - coloured body (closed copy, no stroke)",
    "m.panse_joint": "Cannot find the joining line at the top of the sherd: a body sherd must be ONE open path (outer face, a line joining the two faces at the top, inner face). The joining line must be a STRAIGHT segment (horizontal, or inclined up to about 60 degrees). Join the two faces with that line (Object > Path > Join, Ctrl+J).",
    "m.panse_faces": "The body sherd must include the outer face, the joining line at the top and the inner face.",
    "d.panse": "Body",
    "d.panse.tip": "Body sherd (no rim, no base): ONE open path whose two faces are joined by a line at the top. The diameter starts where you choose below.",
    "d.start": "Diameter start:",
    "d.start.auto": "Automatic",
    "d.start.auto.tip": "Rim and complete profile: highest point. Base: lowest point. Body sherd: mid-height of the sherd.",
    "d.start.point": "Anchor point selected before launch",
    "d.start.point.tip": "The anchor point where the diameter starts. Before running the script, take the Direct Selection tool (white arrow) and click ONE anchor point of the sherd (add one with the Add Anchor Point tool if needed). The script detects it when the window opens.",
    "d.pick.none2": "(no anchor point selected: close the window, select one with the Direct Selection tool, run the script again)",
    "d.pick.done2": "(anchor point found: it is used)",
    "d.update": "Newer version: {0}",
    "d.pick": "Choose...",
    "d.pick.tip": "The window gives way to a small panel: click the anchor point of the sherd where the diameter starts, then validate. The window comes back with everything you entered.",
    "d.pick.none": "(no point chosen yet)",
    "d.pick.done": "(point chosen)",
    "d.pick.title": "Choose where the diameter starts",
    "d.pick.l1": "1) In the toolbar on the left, take the Direct Selection tool (the white arrow).",
    "d.pick.l2": "2) Click the anchor point of the sherd where the diameter must start.",
    "d.pick.l2b": "    No point at that spot? Add one with the Add Anchor Point tool (+), then click it with the Direct Selection tool.",
    "d.pick.l3": "3) Click \"Validate\" (or \"Back\" to return without choosing).",
    "d.pick.ok": "Validate",
    "d.pick.back": "Back",
    "m.pick_none": "No anchor point is selected on the sherd.\n\nWith the Direct Selection tool (the white arrow of the toolbar), click ONE anchor point of the sherd, then click \"Validate\".",
    "m.pick_lost": "The sherd is no longer available (the document was changed or closed). Select the sherd again and run the script again.",
    "m.pick_diag": "Technical detail (to report if the problem persists): {0}",
    "m.pick_counts": "(anchor points on the sherd: {0} ; selected: {1})",
    "v.pick_needed": "No anchor point is selected on the sherd.\n\nEither tick \"Automatic\" (rim and complete profile: highest point, base: lowest point, body sherd: mid-height), or close the window, select ONE anchor point of the sherd with the Direct Selection tool (white arrow), then run the script again."
};
PT.TX.fr = {
    "n.section": "Section",
    "n.elevation": "\u00c9l\u00e9vation",
    "n.nostruct": "Sans structure",
    "n.undetermined": "Ind\u00e9termin\u00e9e",
    "n.blackshape": "Section noire",
    "n.silhouette": "\u00c9l\u00e9vation",
    "n.sherd": "section",
    "n.axis": "Axe",
    "n.top_inner": "Ligne du haut int\u00e9rieur",
    "n.ts_inner": "Traitement de surface interne",
    "n.ts_outer": "Traitement de surface externe",
    "n.outer_top": "Profil externe + ligne du haut",
    "n.base_line": "Ligne du fond (coupe)",
    "n.base_outer": "Ligne du fond + profil externe",
    "n.bottom_cut": "Ligne du bas (coupe)",
    "n.bottom_outer_top": "Ligne du bas + profil externe + ligne du haut",
    "n.label_id": "\u00c9tiquette ID",
    "n.label_tilted": "\u00c9tiquette inclin\u00e9e",
    "n.fill_base": "Tesson - fond color\u00e9 (copie ferm\u00e9e, sans contour)",
    "n.interruption": "Interruption de section (diam\u00e8tre incertain)",
    "n.finish_non": "Non tourn\u00e9e",
    "n.finish_fini": "Fini au tour",
    "n.default_group": "Profil tesson - diam\u00e8tre {0} cm (1/{1})",
    "n.type_title": "Titre du type",
    "n.type_rule": "Filet du type",
    "n.typo_name": "Nom de la typologie",
    "n.align_line": "Ligne d'alignement",
    "q.open": "\u00ab ",
    "q.close": " \u00bb",
    "m.no_top": "Impossible de trouver le haut du tesson.",
    "m.top_is_end": "Le point le plus haut du tesson est une extr\u00e9mit\u00e9 du trac\u00e9. Le tesson doit former une l\u00e8vre : une ligne qui monte, contourne la l\u00e8vre, puis redescend.",
    "m.faces_merged": "Impossible de distinguer la face externe de la face interne du tesson (les deux faces sont confondues sous la l\u00e8vre).",
    "m.no_segment": "Le tesson ne contient aucun segment.",
    "m.too_flat": "Le tesson est trop plat pour \u00eatre trait\u00e9.",
    "m.diameter_small": "Le diam\u00e8tre saisi est trop petit pour ce tesson : le rayon doit d\u00e9passer la largeur du tesson.",
    "m.few_segments": "Le tesson ne contient pas assez de segments.",
    "m.base_topline": "Impossible de rep\u00e9rer la ligne du haut du tesson : le fond doit \u00eatre UN seul trac\u00e9 ouvert (face interne, ligne droite en haut, face externe, pied et fond). La ligne du haut doit \u00eatre un segment DROIT (horizontal ou inclin\u00e9 jusqu'\u00e0 60 degr\u00e9s environ) qui forme un angle avec les deux faces. Reliez les deux faces par cette ligne (Objet > Trac\u00e9 > Joindre, Ctrl+J).",
    "m.base_faces": "Le tesson doit comporter la face externe, la ligne du haut et la face interne.",
    "m.select_first": "S\u00e9lectionnez d'abord le tesson (un seul trac\u00e9 ouvert), puis relancez le script.\n\nFacultatif : avec l'outil S\u00e9lection directe (A), cliquez le point d'ancrage d'o\u00f9 part le trait de diam\u00e8tre.",
    "m.one_path": "La s\u00e9lection doit contenir un seul trac\u00e9 : le tesson.\n\nSi le tesson est form\u00e9 de plusieurs traits, joignez-les d'abord (Objet > Trac\u00e9 > Joindre, Ctrl+J).",
    "m.open_path": "Le tesson doit \u00eatre un trac\u00e9 ouvert (comme sur le PDF : les deux extr\u00e9mit\u00e9s du bas ne sont pas reli\u00e9es).",
    "m.few_points": "Le tesson contient trop peu de points d'ancrage.",
    "m.no_room": "Pas assez de place entre le tesson et l'axe pour l'interruption de section (diam\u00e8tre incertain).",
    "m.font_myriad": "La police Myriad Pro Regular est introuvable : l'\u00e9tiquette utilise la police par d\u00e9faut du document.",
    "m.font_arial": "La police Arial Gras Italique est introuvable : les titres des planches utilisent la police par d\u00e9faut.",
    "m.artboard_fail": "Impossible de cr\u00e9er le plan de travail {0} : {1}",
    "m.plate_full": "La planche {0} est pleine : elle ne peut pas d\u00e9passer {1} plans de travail (sinon elle recouvrirait la planche {2}). Exportez ou supprimez des sections, ou augmentez PT.PLAN_RANGEES_RESERVEES en t\u00eate du fichier.",
    "m.artboard_created": "Plan de travail cr\u00e9\u00e9 : {0} (loin \u00e0 droite des autres ; panneau Plans de travail pour y aller). Les \u00e9l\u00e9ments y sont rang\u00e9s automatiquement.",
    "m.no_doc": "Ouvrez un document Illustrator contenant le tesson, puis relancez le script.",
    "d.subtitle": "Profils de tessons : dessin DAO, section noire, \u00e9l\u00e9vation",
    "d.info1": "1) S\u00e9lectionnez le tesson : UN trac\u00e9 ouvert (bord, fond, profil complet ou panse), \u00e0 l'\u00e9chelle 1:1,",
    "d.info1b": "    l\u00e8vre (ou ligne de jonction) en haut, face externe \u00e0 gauche.",
    "d.info2": "2) Saisissez le diam\u00e8tre. Pour le faire partir d'un point pr\u00e9cis : s\u00e9lectionnez UN point d'ancrage du tesson (S\u00e9lection directe) AVANT de lancer le script.",
    "d.info3": "3) Remplissez la fen\u00eatre. Les options avanc\u00e9es sont dans l'onglet \u00ab Compl\u00e9ments \u00bb.",
    "d.sherd": "Tesson :",
    "d.rim": "Bord",
    "d.base": "Fond",
    "d.complete": "Complet",
    "d.rim.tip": "Tesson de bord (l\u00e8vre en haut) : le diam\u00e8tre part du point le plus haut.",
    "d.base.tip": "Fond : trac\u00e9 avec une ligne droite en haut (cassure) ; le diam\u00e8tre part du point le plus bas.",
    "d.complete.tip": "Profil complet : bord et fond dans UN seul trac\u00e9 ouvert (l\u00e8vre en haut, pied en bas) ; le diam\u00e8tre part du point le plus haut.",
    "d.diameter": "Diam\u00e8tre (cm) :",
    "d.diameter.tip": "Diam\u00e8tre r\u00e9el du vase au point de d\u00e9part, en centim\u00e8tres (17,5 ou 18).",
    "d.structure": "Structure :",
    "d.structure.hint": "(ex. 736 ; facultatif) = calque de la structure",
    "d.structure.tip": "Num\u00e9ro de la structure. Le dessin est rang\u00e9 dans le calque de ce nom, et l'\u00e9tiquette devient structure.ID.",
    "d.su": "US :",
    "d.su.hint": "(ex. 736.1 ou simplement 1 ; facultatif) = sous-calque",
    "d.su.tip": "Unit\u00e9 stratigraphique : sous-calque du calque de la structure. \u00ab 1 \u00bb donne 736.1 pour la structure 736.",
    "d.id": "N\u00b0 du tesson (ID) :",
    "d.id.hint": "(ex. 20 ; structure 736 -> \u00e9tiquette 736.20)",
    "d.id.tip": "Num\u00e9ro du tesson. \u00c9tiquette = structure.ID (nom du groupe + texte sous le dessin + \u00e9tiquette des sections noires et des \u00e9l\u00e9vations). Sans structure : l'ID tel quel (ex. 20008.26).",
    "d.preview": "\u00c9tiquette : {0}      Calques : {1}",
    "d.none": "(aucune)",
    "d.sherd_layer": "(calque du tesson)",
    "d.scale": "\u00c9chelle de sortie : 1 /",
    "d.scale.hint": "(4 = 1/4 ; 1 = pas de r\u00e9duction)",
    "d.tab_cad": "Dessin DAO",
    "d.tab_extras": "Compl\u00e9ments (section noire, \u00e9l\u00e9vation)",
    "d.create_cad": "Cr\u00e9er le dessin DAO (profil, axe, lignes, r\u00e9duction, groupe)",
    "d.create_cad.tip": "D\u00e9cochez pour ne cr\u00e9er QUE la section noire et/ou l'\u00e9l\u00e9vation (onglet Compl\u00e9ments) \u00e0 partir du tesson, sans dessin DAO.",
    "d.ts_outer": "Traitement de surface externe",
    "d.ts_inner": "Traitement de surface interne",
    "d.uncertain": "Diam\u00e8tre incertain (rectangle blanc)",
    "d.finish": "Finition :",
    "d.f_turned": "Tourn\u00e9e",
    "d.f_non": "Non tourn\u00e9e",
    "d.f_fini": "Finie au tour",
    "d.bgcolor": "Couleur du fond (hex) :",
    "d.bgcolor.hint": "(fonds et panses seulement ; vide = pas de couleur)",
    "d.extras1": "Rang\u00e9s dans les m\u00eames calques que le dessin (structure > US) et, automatiquement, sur des plans de travail",
    "d.extras2": "\u00e0 part (\u00ab Section \u00bb, \u00ab \u00c9l\u00e9vation \u00bb), cr\u00e9\u00e9s au premier usage. Sur ces planches : classement par TYPE > TYPOLOGIE.",
    "d.black_section": "Section noire + \u00e9tiquette inclin\u00e9e (comme sur les planches)",
    "d.type_sec": "Type (ex. DI.3, Jt.2) :",
    "d.undetermined": "Ind\u00e9termin\u00e9e",
    "d.typology": "Typologie (a, b, c\u2026) :",
    "d.typology.hint": "(seulement la lettre : a, b ou c\u2026 ; facultatif)",
    "d.elevation": "Vue en \u00e9l\u00e9vation du r\u00e9cipient (sans la coupe), avec son \u00e9tiquette",
    "d.elevation.tip": "N\u00e9cessite le diam\u00e8tre : profil externe \u00e0 gauche et son sym\u00e9trique \u00e0 droite.",
    "d.type_ele": "Type (ex. OI.3, Pt.4) :",
    "d.cur_scale": "Si \u00ab Cr\u00e9er le dessin DAO \u00bb est d\u00e9coch\u00e9 : le tesson est d\u00e9j\u00e0 \u00e0 l'\u00e9chelle 1 /",
    "d.cur_scale.hint": "(1 = grandeur nature ; 4 = d\u00e9j\u00e0 r\u00e9duit au 1/4)",
    "d.language": "Langue :",
    "d.cancel": "Annuler",
    "d.ok": "OK",
    "v.nothing": "Rien \u00e0 cr\u00e9er : cochez \u00ab Cr\u00e9er le dessin DAO \u00bb, ou (onglet Compl\u00e9ments) une section noire ou une \u00e9l\u00e9vation.",
    "v.diameter": "Saisissez un diam\u00e8tre valide en cm (par exemple 18 ou 17,5).",
    "v.scale": "Saisissez une \u00e9chelle de sortie valide : 4 pour du 1/4, 1 pour ne pas r\u00e9duire.",
    "v.color": "Saisissez la couleur du fond en hexad\u00e9cimal (6 caract\u00e8res, par exemple 939598), ou laissez vide pour ne pas colorer le fond.",
    "v.sec_type": "Section noire : indiquez le TYPE (par exemple DI.3) ou cochez \u00ab Ind\u00e9termin\u00e9e \u00bb.",
    "v.ele_type": "\u00c9l\u00e9vation : indiquez le TYPE (par exemple OI.3) ou cochez \u00ab Ind\u00e9termin\u00e9e \u00bb.",
    "v.struct_id": "Structure indiqu\u00e9e : saisissez aussi le num\u00e9ro du tesson (ID), par exemple 20 pour obtenir l'\u00e9tiquette {0}.20.",
    "v.cur_scale": "Saisissez l'\u00e9chelle actuelle du tesson : 1 s'il est \u00e0 taille r\u00e9elle, 4 s'il est d\u00e9j\u00e0 au 1/4.",
    "n.panse_outline": "Profil externe",
    "n.fill_panse": "Tesson - panse color\u00e9e (copie ferm\u00e9e, sans contour)",
    "m.panse_joint": "Impossible de rep\u00e9rer la ligne de jonction en haut du tesson : la panse doit \u00eatre UN seul trac\u00e9 ouvert (face externe, ligne qui joint les deux faces en haut, face interne). La ligne de jonction doit \u00eatre un segment DROIT (horizontal, ou inclin\u00e9 jusqu'\u00e0 60 degr\u00e9s environ). Reliez les deux faces par cette ligne (Objet > Trac\u00e9 > Joindre, Ctrl+J).",
    "m.panse_faces": "La panse doit comporter la face externe, la ligne de jonction en haut et la face interne.",
    "d.panse": "Panse",
    "d.panse.tip": "Panse (ni bord ni fond) : UN trac\u00e9 ouvert dont les deux faces sont jointes par une ligne en haut. Le diam\u00e8tre part de l'endroit choisi ci-dessous.",
    "d.start": "D\u00e9part du diam\u00e8tre :",
    "d.start.auto": "Automatique",
    "d.start.auto.tip": "Bord et profil complet : point le plus haut. Fond : point le plus bas. Panse : mi-hauteur du tesson.",
    "d.start.point": "Point d'ancrage s\u00e9lectionn\u00e9 avant le lancement",
    "d.start.point.tip": "Le point d'ancrage d'o\u00f9 part le diam\u00e8tre. Avant de lancer le script, prenez l'outil S\u00e9lection directe (fl\u00e8che blanche) et cliquez UN point d'ancrage du tesson (ajoutez-en un avec l'outil Ajout de point d'ancrage si besoin). Le script le d\u00e9tecte \u00e0 l'ouverture de la fen\u00eatre.",
    "d.pick.none2": "(aucun point d'ancrage s\u00e9lectionn\u00e9 : fermez la fen\u00eatre, s\u00e9lectionnez-en un \u00e0 la S\u00e9lection directe, relancez le script)",
    "d.pick.done2": "(point d'ancrage trouv\u00e9 : il est utilis\u00e9)",
    "d.update": "Version plus r\u00e9cente : {0}",
    "d.pick": "Choisir...",
    "d.pick.tip": "La fen\u00eatre laisse place \u00e0 un petit panneau : cliquez le point d'ancrage du tesson d'o\u00f9 part le diam\u00e8tre, puis validez. La fen\u00eatre revient avec tout ce que vous avez saisi.",
    "d.pick.none": "(aucun point choisi pour l'instant)",
    "d.pick.done": "(point choisi)",
    "d.pick.title": "Choisir le d\u00e9part du diam\u00e8tre",
    "d.pick.l1": "1) Dans la barre d'outils \u00e0 gauche, prenez l'outil S\u00e9lection directe (la fl\u00e8che blanche).",
    "d.pick.l2": "2) Cliquez le point d'ancrage du tesson d'o\u00f9 le diam\u00e8tre doit partir.",
    "d.pick.l2b": "    Pas de point \u00e0 cet endroit ? Ajoutez-en un avec l'outil Ajout de point d'ancrage (+), puis cliquez dessus avec la S\u00e9lection directe.",
    "d.pick.l3": "3) Cliquez sur \u00ab Valider \u00bb (ou \u00ab Retour \u00bb pour revenir sans choisir).",
    "d.pick.ok": "Valider",
    "d.pick.back": "Retour",
    "m.pick_none": "Aucun point d'ancrage n'est s\u00e9lectionn\u00e9 sur le tesson.\n\nAvec l'outil S\u00e9lection directe (la fl\u00e8che blanche de la barre d'outils), cliquez UN point d'ancrage du tesson, puis cliquez sur \u00ab Valider \u00bb.",
    "m.pick_lost": "Le tesson n'est plus disponible (le document a \u00e9t\u00e9 modifi\u00e9 ou ferm\u00e9). S\u00e9lectionnez de nouveau le tesson et relancez le script.",
    "m.pick_diag": "D\u00e9tail technique (\u00e0 me communiquer si le probl\u00e8me persiste) : {0}",
    "m.pick_counts": "(points d'ancrage du tesson : {0} ; s\u00e9lectionn\u00e9s : {1})",
    "v.pick_needed": "Aucun point d'ancrage n'est s\u00e9lectionn\u00e9 sur le tesson.\n\nSoit cochez \u00ab Automatique \u00bb (bord et profil complet : point le plus haut, fond : point le plus bas, panse : mi-hauteur), soit fermez la fen\u00eatre, s\u00e9lectionnez UN point d'ancrage du tesson \u00e0 l'outil S\u00e9lection directe (fl\u00e8che blanche), puis relancez le script."
};

// text of a key in the current language ({0}, {1}... are replaced by the extra arguments)
PT.t = function (key) {
    var s = PT.TX[PT.langue][key], i;
    if (s === undefined) { s = PT.TX.en[key]; }
    if (s === undefined) { return key; }
    for (i = 1; i < arguments.length; i++) { s = s.split("{" + (i - 1) + "}").join(String(arguments[i])); }
    return s;
};
// every translation of a key (names written by an earlier run in ANOTHER language must still be recognised)
PT.toutes = function (key) {
    var out = [], i, s;
    for (i = 0; i < PT.LANGS.length; i++) {
        s = PT.TX[PT.LANGS[i]][key];
        if (s !== undefined) { out.push(s); }
    }
    return out;
};
PT.estNom = function (nom, key) {
    var a = PT.toutes(key), n = String(nom).replace(/^\s+|\s+$/g, "").toLowerCase(), i;
    for (i = 0; i < a.length; i++) {
        if (a[i].toLowerCase() === n) { return true; }
    }
    return false;
};
PT.guil = function (s) { return PT.t("q.open") + s + PT.t("q.close"); };
PT.guilListe = function (noms) {
    var out = [], i;
    for (i = 0; i < noms.length; i++) { out.push(PT.guil(noms[i])); }
    return out.join(", ");
};
PT.estZone = function (nom) { return PT.estNom(nom, "n.ts_inner") || PT.estNom(nom, "n.ts_outer"); };   // either language

PT.setLangue = function (l) {
    if (l !== "fr") { l = "en"; }
    PT.langue = l;
    PT.NOM_SECTION = PT.t("n.section");           // base name of the "Section" artboards ("Section", "Section 2"...)
    PT.NOM_ELEVATION = PT.t("n.elevation");       // base name of the "Elevation" artboards
    PT.NOM_SANS_STRUCTURE = PT.t("n.nostruct");   // layer of the sections / elevations when no structure is given
    PT.NOM_INDETERMINE = PT.t("n.undetermined");  // "undetermined" type: always last on the plates
    PT.NOM_FORME = PT.t("n.blackshape");          // name of the black shape inside its group (alignment reference)
    PT.NOM_SILHOUETTE = PT.t("n.silhouette");     // name of the silhouette path inside an elevation group
};
// language of the Illustrator interface (French if it is French, English otherwise)


/* ------------------------------------------------------------------ */
/*  Pure geometry (no dependency on Illustrator)                       */
/*  A segment = [P0, P1, P2, P3] (cubic Bezier), a path = [seg]        */
/*  "Canonical" frame: y up, rim at the top, outside on                */
/*  the left of the sherd.                                             */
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

// parameters t (0, 1 and local extrema) of coordinate k (0 = x, 1 = y)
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

// first position {i, t} of the path where y >= thr
// Top of the lip. In outer view, the top line extends to the EDGE of the lip: if, just before the tip (the
// point at height T), the top of the lip is hollowed (a BUMP at the edge, then a dip, then the tip), the path
// is cut at the bump, which is raised to height T. The top line is thus continuous up to the edge, with no
// recess. Safeguards: the bump and the dip are within PT.CREUX_SOMMET x top height, and the top between
// the bump and the tip is roughly flat (slope <= PT.PENTE_SOMMET): a rib or a groove under the lip (which
// rises almost vertically toward the tip) is therefore never flattened.
// path: segments whose last point is the tip (y = T). Returns the path (cut and raised, or unchanged).
PT.lisserSommet = function (path, T, H) {
    var band = PT.CREUX_SOMMET * H, N = 40, pts = [], i, j, k, s, ts, t, p, ymin, dx, dy, pk = null, last, parts, stop = false, ys;
    if (path.length === 0 || !(H > 0)) { return path; }
    // samples from the tip toward the start of the path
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
        if (!(ys[k] > ys[k - 1] + 1e-9 && ys[k] >= ys[k + 1] - 1e-12)) { continue; }     // local maximum
        if (T - ys[k] < 1e-6 || T - ys[k] > band) { continue; }
        ymin = ys[0];
        for (j = 1; j < k; j++) { if (ys[j] < ymin) { ymin = ys[j]; } }
        if (ys[k] - ymin > band) { continue; }                                          // dip too deep: it is not a simple recess
        dx = Math.abs(pts[0].x - pts[k].x);
        dy = T - ys[k];
        if (dx < 1e-9 || dy / dx > PT.PENTE_SOMMET) { continue; }                       // top of the lip not flat enough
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

// mirror about the vertical x = xc
PT.reflectX = function (segs, xc) {
    return PT.mapX(segs, function (x) { return 2 * xc - x; });
};

// horizontal scaling by s, centered on x = xc ("shorten toward the center")
PT.scaleX = function (segs, xc, s) {
    return PT.mapX(segs, function (x) { return xc + s * (x - xc); });
};

PT.addLine = function (out, p, q) {
    if (Math.abs(p[0] - q[0]) > 1e-6 || Math.abs(p[1] - q[1]) > 1e-6) {
        out.push(PT.line(p, q));
    }
};

// x of a "leg" (path that starts at the top and goes down) at level y: first crossing going down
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

// Puts the sherd back in the direction "OUTER face (on the left) first, then the lip, then the inner face".
// The direction is NOT guessed from the ends of the path (a complete profile has a foot that makes them misleading),
// nor from the shape of the vessel: the sherd CONVENTION is applied (outer face on the LEFT). At equal heights
// below the top, the position of the two faces that start from the lip is compared; the leftmost face is the outer one
// (also valid for an inward-curving, flared or hooked rim: the wall never needs to be vertical).
PT.orienter = function (segs) {
    var n = segs.length, T = PT.pathExtent(segs, 1).max, thr = T - PT.TOL_TOP, rev = PT.reversePath(segs);
    var posA = PT.firstAtOrAbove(segs, thr), posB = PT.firstAtOrAbove(rev, thr), legA, legB, dA, dB, d, k, y, xA, xB, sum = 0, cnt = 0;
    if (!posA || !posB) { throw new Error(PT.t("m.no_top")); }
    legA = PT.reversePath(PT.splitPathAt(segs, posA)[0]);     // from the top toward the START of the path
    legB = PT.reversePath(PT.splitPathAt(rev, posB)[0]);      // from the top toward the END of the path
    if (legA.length === 0 || legB.length === 0) {
        throw new Error(PT.t("m.top_is_end"));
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
        throw new Error(PT.t("m.faces_merged"));
    }
    return (sum / cnt > 0) ? PT.reversePath(segs) : segs;     // the start of the path must be on the LEFT (outer face)
};

// Highest point of the path (in case of a tie, the leftmost): [x, y]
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
  Full computation of the profile.
    segs : sherd (open path) in the canonical frame
    o    : {rayon, ancreX (number or null), exterieur, interieur, offExt, offInt}
           (offExt / offInt : offset toward the center, in multiples of the sherd width)
  Returns: {elements: [{nom, segs, ferme}], T, Bt, xa, xc, xr, xt (tip of the outer profile), xl (start of line), W, sE, sI}
           ferme = true : closed shape (the last point is joined to the first by the top line)
*/
PT.compute = function (segs, o) {
    var n = segs.length, i, T, Bt, X, thr, posOut, rev, posRev, posIn, hautPt;
    var O, I, xa, r, xc, xr, Om, Is, Oext, topStart, out, cur, e, f, elements, W, sE, sI, tipO, tipM, tipI, lim;

    if (n < 1) { throw new Error(PT.t("m.no_segment")); }
    T = PT.pathExtent(segs, 1).max;
    Bt = PT.pathExtent(segs, 1).min;
    X = PT.pathExtent(segs, 0);
    if (T - Bt < 1) { throw new Error(PT.t("m.too_flat")); }
    segs = PT.orienter(segs);                                  // after: from the outer face (left) toward the inner one
    hautPt = PT.pointHaut(segs);                               // top point (automatic start of the diameter)

    thr = T - PT.TOL_TOP;
    posOut = PT.firstAtOrAbove(segs, thr);
    rev = PT.reversePath(segs);
    posRev = PT.firstAtOrAbove(rev, thr);
    if (!posOut || !posRev) { throw new Error(PT.t("m.no_top")); }
    posIn = {i: n - 1 - posRev.i, t: 1 - posRev.t};

    O = PT.splitPathAt(segs, posOut)[0];   // outer face: bottom end -> top of the lip
    I = PT.splitPathAt(segs, posIn)[1];    // inner face: top of the lip -> bottom end
    if (O.length === 0 || I.length === 0) {
        throw new Error(PT.t("m.top_is_end"));
    }

    // Dip at the top of the lip (bump at the edge, dip, tip): filled in, the top line extends to the edge
    O = PT.lisserSommet(O, T, T - Bt);
    I = PT.reversePath(PT.lisserSommet(PT.reversePath(I), T, T - Bt));

    // The tips of the lip are detected within TOL_TOP (0.02 pt) of the top: they are aligned EXACTLY
    // on the top line, so that the junctions (outer profile, closing of the zones) are perfectly
    // horizontal. (A change of 0.02 pt at most, invisible; the original sherd is not touched.)
    f = O[O.length - 1];
    O[O.length - 1] = [f[0], f[1], f[2], [f[3][0], T]];
    f = I[0];
    I[0] = [[f[0][0], T], f[1], f[2], f[3]];

    xa = (o.ancreX === null || o.ancreX === undefined) ? hautPt[0] : o.ancreX;   // no point chosen: the HIGHEST POINT
    r = o.rayon;
    xc = xa + r;                // axis of the vessel
    xr = xc + r;                // right end of the diameter line (mirror of xa)
    if (xc < X.max + 0.05) {
        throw new Error(PT.t("m.diameter_small"));
    }

    // The offset of the surface treatment zones is expressed in multiples of the sherd width
    // (measured on the PDF: ~1.86 x for the outer one, ~1.22 x for the inner one), but the resulting horizontal
    // scale NEVER goes below that of the PDF (0.64 / 0.75): a small diameter or a wide sherd therefore no
    // longer brings the treatment too close to the center, and no longer causes an error.
    W = X.max - X.min;
    Om = PT.reflectX(O, xc);    // outer face of the symmetric sherd (to the right of the axis)
    Is = null;
    sI = 1;
    sE = 1;
    tipO = O[O.length - 1][3];                // outer tip of the lip (top of the outer face)
    tipM = Om[Om.length - 1][3];              // its mirror: tip of the outer profile to the right of the axis
    tipI = I[0][0];                           // inner tip of the lip (top of the inner face)
    // Inner top line: it NEVER touches the sherd, with or without surface treatment.
    // It starts slightly to the right of the inner tip (brought toward the center), at most halfway to the axis.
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
    // Top line, in TWO parts cut at the axis:
    //   - inner: from the start (lifted off the sherd) to the axis (separate path)
    //   - outer: from the axis to the tip of the outer profile, MERGED with the profile curve
    //     (so it always follows the profile, even if the diameter is taken at another point of the rim)
    elements.push({nom: PT.t("n.top_inner"), segs: [PT.line([topStart, T], [xc, T])], ferme: false});

    // INNER treatment zone: CLOSED shape, to the left of the axis
    //   shortened inner curve -> horizontal line at the height of ITS end, up to the axis -> axis upward ->
    //   (automatic closing) top line. The zone NEVER goes lower than the inner face of the sherd
    //   (no extra vertical line when the other face goes lower).
    if (Is) {
        out = [];
        for (i = 0; i < Is.length; i++) { out.push(Is[i]); }
        e = Is[Is.length - 1][3];
        PT.addLine(out, e, [xc, e[1]]);
        PT.addLine(out, [xc, e[1]], [xc, T]);
        elements.push({nom: PT.t("n.ts_inner"), segs: out, ferme: true});
    }

    // OUTER zone: CLOSED shape, to the right of the axis
    //   axis -> horizontal line at the height of the FOOT of the outer curve -> shortened outer curve ->
    //   (automatic closing) top line. Same rule: the zone does not go lower than the outer face.
    if (o.exterieur) {
        Oext = PT.scaleX(Om, xc, sE);
        f = Oext[0][0];
        out = [];
        PT.addLine(out, [xc, T], [xc, f[1]]);
        PT.addLine(out, [xc, f[1]], f);
        for (i = 0; i < Oext.length; i++) { out.push(Oext[i]); }
        elements.push({nom: PT.t("n.ts_outer"), segs: out, ferme: true});
    }

    // Original outer profile + outer top line, in ONE OPEN path:
    // foot of the curve -> tip of the lip -> axis. There is NEVER a bottom line (as in the
    // manual procedure: the bottom of the exterior is removed).
    elements.push({nom: PT.t("n.outer_top"), segs: Om.concat([PT.line(tipM, [xc, T])]), ferme: false});

    // Axis: ALWAYS generated, as a separate open path (even with an outer treatment, whose left edge it then doubles).
    elements.push({nom: PT.t("n.axis"), segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    return {elements: elements, T: T, Bt: Bt, xa: xa, xc: xc, xr: xr, xt: tipM[0], xl: topStart, xDebutInt: topStart, X: X, W: W, sE: sE, sI: sI,
            O: O, Om: Om, tipO: tipO, tipM: tipM};
};

// Horizontal scale of a treatment: 1 - (offset in sherd widths) / (distance to the axis),
// never below the reference minimum (never closer to the center than on the PDF / the screenshots).
PT.echelleTraitement = function (off, W, dist, smin) {
    var s = (dist > 1e-6) ? 1 - off * W / dist : smin;
    return (s < smin) ? smin : s;
};

// Lowest point of the path (in case of a tie, the leftmost): [x, y]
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

// Angle (degrees) between two directions
PT.angleVecteurs = function (a, b) {
    var la = Math.sqrt(a[0] * a[0] + a[1] * a[1]), lb = Math.sqrt(b[0] * b[0] + b[1] * b[1]), c;
    if (la < 1e-9 || lb < 1e-9) { return 0; }
    c = (a[0] * b[0] + a[1] * b[1]) / (la * lb);
    if (c > 1) { c = 1; }
    if (c < -1) { c = -1; }
    return Math.acos(c) * 180 / Math.PI;
};

// ARRIVAL (end) / DEPARTURE (start) direction of a segment, even if a handle coincides with its anchor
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

// Top line of a BASE sherd: the highest STRAIGHT segment (junction of the two faces), in the upper part of the
// sherd. Returns its index, or -1. Its two ends are the two tips (outer on the left, inner on the right),
// which may be at different heights.
//   1st pass  : nearly HORIZONTAL line (slope <= 0.5), the usual case.
//   2nd pass  : OBLIQUE line (slanted break, slope <= PT.PENTE_HAUT_MAX), provided it forms a CORNER with its two
//               neighbors (angle >= 10 degrees on each side): a straight wall that continues smoothly is not a
//               break. If several candidates remain, the one whose weakest corner is the sharpest is kept.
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
                yh = (s[0][1] > s[3][1]) ? s[0][1] : s[3][1];            // highest end
                if (yh < T - 0.12 * H) { continue; }
                c = (a1 < a2) ? a1 : a2;
                if (c > bestC + 1e-9 || (Math.abs(c - bestC) <= 1e-9 && (yh > bestY + 1e-9 || (Math.abs(yh - bestY) <= 1e-9 && L > bestL)))) { bestC = c; bestY = yh; bestL = L; best = i; }
            }
        }
    }
    return best;
};

// Height of the path a little BEFORE (sens = -1) or AFTER (sens = +1) position (i, t); null at the end of the path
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

// FOOT of a base = support point of the OUTER face: on O (from the end of the base toward the outer face), the LAST
// local minimum of height located within PT.TOL_PIED x height of the lowest point. Everything after the foot,
// on the base side (grooves, channel, irregular underside), is invisible in outer view: the bottom line is a straight line.
// Returns {i, t}.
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
  Computation of a BASE (sherd drawn UPRIGHT, as in the screenshots: break at the top, outer face on the left,
  foot then horizontal base heading toward the axis, inner face going down to the break on the right).
    segs : the sherd (open path): inner face, straight top line, outer face, foot, base
    o    : {rayon, ancreX (number or null), exterieur, interieur, offExt, offInt}
  The top line can be HORIZONTAL or OBLIQUE (slanted break, up to PT.PENTE_HAUT_MAX).
  Elements: "Ligne du fond + profil externe" (open: STRAIGHT line from a little after the sherd up to the
  symmetric foot, then symmetric outer profile from the foot: the underside of the base and its grooves are not
  visible in outer view; no top line), "Axe" (if no outer zone), CLOSED zones of
  inner surface treatment (closed by a line at the height of the end of the inner face) and outer.
*/
PT.computeFond = function (segs, o) {
    var n = segs.length, k, O, I, T, Bt, X, tipO, tipI, To, Ti, E, Ei, xa, r, xc, xr, W, Om, Em, Oext, Is, sE, sI;
    var elements, out, f, e, cur, base, baseStart, debutInt, i, pb, Oc, Omc, Fo, Fm;

    if (n < 3) { throw new Error(PT.t("m.few_segments")); }
    T = PT.pathExtent(segs, 1).max;
    Bt = PT.pathExtent(segs, 1).min;
    X = PT.pathExtent(segs, 0);
    if (T - Bt < 1) { throw new Error(PT.t("m.too_flat")); }
    k = PT.segmentHaut(segs, T, Bt);
    if (k < 0) {
        throw new Error(PT.t("m.base_topline"));
    }
    if (segs[k][0][0] > segs[k][3][0]) {          // the outer face (on the left) must come first
        segs = PT.reversePath(segs);
        k = n - 1 - k;
    }
    O = segs.slice(0, k);                          // base -> foot -> outer face, up to the outer tip
    I = segs.slice(k + 1);                         // from the inner tip to the break (end of the inner face)
    if (O.length === 0 || I.length === 0) {
        throw new Error(PT.t("m.base_faces"));
    }
    tipO = segs[k][0];
    tipI = segs[k][3];
    To = tipO[1];
    Ti = tipI[1];
    E = O[0][0];                                   // end of the base (break, outer side)
    Ei = I[I.length - 1][3];                       // end of the inner face (break, inner side)

    xa = (o.ancreX === null || o.ancreX === undefined) ? PT.pointBas(segs)[0] : o.ancreX;   // no point chosen: the LOWEST POINT
    r = o.rayon;
    xc = xa + r;                // axis of the vessel
    xr = xc + r;
    if (xc < X.max + 0.05) {
        throw new Error(PT.t("m.diameter_small"));
    }
    W = X.max - X.min;
    Om = PT.reflectX(O, xc);    // base + foot + outer face, symmetric (to the right of the axis)
    Em = Om[0][0];              // end of the base, symmetric
    // OUTER view: neither the underside of the base nor its grooves are visible. The outer profile starts at the FOOT (support
    // point of the outer face); between the two feet, the bottom line is ONE straight line.
    pb = PT.piedExterne(O, T - Bt, Bt);
    Oc = PT.splitPathAt(O, pb)[1];                 // from the foot to the outer tip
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

    // INNER treatment zone: CLOSED, to the left of the axis: shortened inner face -> line at the height
    // of its end, up to the axis -> axis upward -> (closing) top line at the height of the inner tip.
    if (Is) {
        out = [];
        for (i = 0; i < Is.length; i++) { out.push(Is[i]); }
        e = Is[Is.length - 1][3];
        PT.addLine(out, e, [xc, e[1]]);
        PT.addLine(out, [xc, e[1]], [xc, Ti]);
        elements.push({nom: PT.t("n.ts_inner"), segs: out, ferme: true});
    }

    // OUTER treatment zone: CLOSED, to the right of the axis: axis -> base -> shortened base+foot+outer face
    // -> (closing) top line at the height of the outer tip.
    if (o.exterieur) {
        Oext = PT.scaleX(Omc, xc, sE);
        f = Oext[0][0];
        out = [];
        PT.addLine(out, [xc, To], [xc, Bt]);
        PT.addLine(out, [xc, Bt], [f[0], Bt]);
        PT.addLine(out, [f[0], Bt], f);
        for (i = 0; i < Oext.length; i++) { out.push(Oext[i]); }
        elements.push({nom: PT.t("n.ts_outer"), segs: out, ferme: true});
    }

    // Base line, in TWO open paths cut at the axis (like the top line of a rim):
    //   - section side: it starts a little AFTER the sherd (brought toward the center, does not touch it) and goes to the axis;
    //   - elevation side: from the axis to the symmetric foot, then the symmetric original outer profile. This path
    //     NEVER extends beyond the left of the median axis. No top line.
    debutInt = E[0] + Math.min(PT.VIDE_FOND * W, (xc - E[0]) / 2);        // start of the free inner part (interruption of the section)
    baseStart = Math.min(Fo[0] + PT.DEBUT_LIGNE_FOND * W, debutInt);       // the base line starts under the sherd, at the foot + 0.2 x width
    elements.push({nom: PT.t("n.base_line"), segs: [PT.line([baseStart, Bt], [xc, Bt])], ferme: false});
    base = [PT.line([xc, Bt], [Fm[0], Bt])];
    if (Math.abs(Fm[1] - Bt) > 1e-6) { base.push(PT.line([Fm[0], Bt], Fm)); }
    elements.push({nom: PT.t("n.base_outer"), segs: base.concat(Omc), ferme: false});

    // Axis: ALWAYS generated, as a separate open path (even with an outer treatment).
    elements.push({nom: PT.t("n.axis"), segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    return {elements: elements, T: T, Bt: Bt, xa: xa, xc: xc, xr: xr, xt: Om[Om.length - 1][3][0], xl: baseStart, xDebutInt: debutInt,
            X: X, W: W, sE: sE, sI: sI, To: To, Ti: Ti, fond: true, O: O, Om: Om, E: E, Em: Em, tipO: tipO,
            Oc: Oc, Omc: Omc, F: Fo, Fm: Fm};
};

/*
  Computation of a COMPLETE PROFILE (rim + base in the same open path, lip at the top, foot at the bottom).
  Top: computation of a rim (PT.compute); bottom: computation of a base, in OUTER view (see PT.computeFond): the underside
  of the foot is not reproduced, the bottom line is ONE horizontal straight line at the level of the foot, which starts
  a little after the sherd (foot + PT.DEBUT_LIGNE_FOND x width), crosses the axis and joins the symmetric foot.
  The treatment zones go from the top line to their own bottom: the outer zone is closed by the bottom line.
*/
PT.computeComplet = function (segs, o) {
    var c = PT.compute(segs, o), O = c.O, T = c.T, Bt = c.Bt, xc = c.xc, W = c.W, tipM = c.tipM;
    var E, pb, Oc, Omc, Fo, Fm, debutInt, baseStart, elements = [], i, j, el, f, Oext, out, base;
    E = O[0][0];                                   // bottom end of the outer face (underside-of-the-foot side)
    pb = PT.piedExterne(O, T - Bt, Bt);
    Oc = PT.splitPathAt(O, pb)[1];                 // from the foot to the outer tip
    if (Oc.length === 0) { Oc = O; }
    Fo = Oc[0][0];
    Omc = PT.reflectX(Oc, xc);
    Fm = Omc[0][0];
    debutInt = E[0] + Math.min(PT.VIDE_FOND * W, (xc - E[0]) / 2);
    baseStart = Math.min(Fo[0] + PT.DEBUT_LIGNE_FOND * W, debutInt);

    for (i = 0; i < c.elements.length; i++) {
        el = c.elements[i];
        if (el.nom === PT.t("n.outer_top") || el.nom === PT.t("n.axis")) { continue; }
        if (el.nom === PT.t("n.ts_outer")) {
            // axis -> bottom line -> foot of the shortened profile -> shortened profile -> (closing) top line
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
    // Bottom line: section side (from the start to the axis), then elevation side + outer profile + top line in ONE path
    elements.push({nom: PT.t("n.bottom_cut"), segs: [PT.line([baseStart, Bt], [xc, Bt])], ferme: false});
    base = [PT.line([xc, Bt], [Fm[0], Bt])];
    if (Math.abs(Fm[1] - Bt) > 1e-6) { base.push(PT.line([Fm[0], Bt], Fm)); }
    base = base.concat(Omc);
    base.push(PT.line(tipM, [xc, T]));
    elements.push({nom: PT.t("n.bottom_outer_top"), segs: base, ferme: false});
    elements.push({nom: PT.t("n.axis"), segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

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

/*
  BODY SHERD ("panse") : neither rim nor base. Drawn upright like a base : the outer face on the LEFT, the inner face on
  the RIGHT, and a straight line at the TOP that JOINS the two faces (the person adds it with Object > Path > Join ;
  it is only there so that the coloured copy is a closed shape, and it can be deleted afterwards).
    segs : ONE open path : outer face, joining line, inner face (in either direction)
    o    : {rayon, ancreX (number or null), exterieur, interieur, offExt, offInt}
  The result has NO top line and NO bottom line : only the axis, the OUTER profile mirrored to the right of the axis
  (open path), and the closed treatment zones (inner : between the inner face and the axis ; outer : between the axis and
  the mirrored outer face). ancreX = x of the point where the diameter starts (see PT.ancreDepart) ; without it, the point
  of the outer face at mid-height of the sherd.
*/
PT.computePanse = function (segs, o) {
    var n = segs.length, k, O, I, T, Bt, X, tipO, tipI, To, Ti, E, Ei, xa, r, xc, xr, W, Om, Em, sE = 1, sI = 1, Is = null;
    var Oext, f, e, out, elements = [], i;

    if (n < 3) { throw new Error(PT.t("m.few_segments")); }
    T = PT.pathExtent(segs, 1).max;
    Bt = PT.pathExtent(segs, 1).min;
    X = PT.pathExtent(segs, 0);
    if (T - Bt < 1) { throw new Error(PT.t("m.too_flat")); }
    k = PT.segmentHaut(segs, T, Bt);
    if (k < 0) { throw new Error(PT.t("m.panse_joint")); }
    if (segs[k][0][0] > segs[k][3][0]) {          // the outer face (on the left) must come first
        segs = PT.reversePath(segs);
        k = n - 1 - k;
    }
    O = segs.slice(0, k);                          // outer face : bottom end -> top tip
    I = segs.slice(k + 1);                         // inner face : top tip -> bottom end
    if (O.length === 0 || I.length === 0) { throw new Error(PT.t("m.panse_faces")); }
    tipO = segs[k][0];
    tipI = segs[k][3];
    To = tipO[1];
    Ti = tipI[1];
    E = O[0][0];                                   // bottom end of the outer face
    Ei = I[I.length - 1][3];                       // bottom end of the inner face

    xa = (o.ancreX === null || o.ancreX === undefined) ? PT.xGaucheAuNiveau(O, (To + E[1]) / 2) : o.ancreX;
    if (xa === null) { xa = X.min; }
    r = o.rayon;
    xc = xa + r;                // axis of the vessel
    xr = xc + r;
    if (xc < X.max + 0.05) { throw new Error(PT.t("m.diameter_small")); }
    W = X.max - X.min;
    Om = PT.reflectX(O, xc);    // outer face, mirrored (right of the axis)
    Em = Om[0][0];
    if (o.interieur) {
        sI = PT.echelleTraitement(o.offInt, W, xc - Ei[0], PT.ECH_MIN_INT_PANSE);
        Is = PT.scaleX(I, xc, sI);
    }
    if (o.exterieur) { sE = PT.echelleTraitement(o.offExt, W, xc - X.min, PT.ECH_MIN_EXT_PANSE); }

    // INNER zone, CLOSED, left of the axis : shortened inner face -> line at the height of its end, to the axis ->
    // axis upwards -> (automatic closing) line at the height of the inner tip. Never lower than the inner face.
    if (Is) {
        out = [];
        for (i = 0; i < Is.length; i++) { out.push(Is[i]); }
        e = Is[Is.length - 1][3];
        PT.addLine(out, e, [xc, e[1]]);
        PT.addLine(out, [xc, e[1]], [xc, Ti]);
        elements.push({nom: PT.t("n.ts_inner"), segs: out, ferme: true});
    }
    // OUTER zone, CLOSED, right of the axis : axis down to the height of the end of the outer face -> line to the
    // shortened mirrored face -> that face up to the tip -> (automatic closing) line at the height of the outer tip.
    if (o.exterieur) {
        Oext = PT.scaleX(Om, xc, sE);
        f = Oext[0][0];
        out = [];
        PT.addLine(out, [xc, To], [xc, f[1]]);
        PT.addLine(out, [xc, f[1]], f);
        for (i = 0; i < Oext.length; i++) { out.push(Oext[i]); }
        elements.push({nom: PT.t("n.ts_outer"), segs: out, ferme: true});
    }
    // Outer profile mirrored : ONE open path, no top line, no bottom line
    elements.push({nom: PT.t("n.panse_outline"), segs: Om, ferme: false});
    // Axis : always generated, the full height of the sherd
    elements.push({nom: PT.t("n.axis"), segs: [PT.line([xc, T], [xc, Bt])], ferme: false});

    return {elements: elements, T: T, Bt: Bt, xa: xa, xc: xc, xr: xr, xt: Om[Om.length - 1][3][0], xl: X.max, xDebutInt: X.max, X: X, W: W,
            sE: sE, sI: sI, To: To, Ti: Ti, panse: true, O: O, Om: Om, E: E, Em: Em, tipO: tipO, tipM: Om[Om.length - 1][3]};
};

// x of the LEFTMOST point of the path at height y (the outer face is on the left), or null if the path does not reach y
PT.xGaucheAuNiveau = function (segs, y) {
    var N = 64, best = null, i, j, prev, cur, t, x;
    for (i = 0; i < segs.length; i++) {
        prev = PT.bezAt(segs[i], 0);
        if (Math.abs(prev[1] - y) < 1e-6 && (best === null || prev[0] < best)) { best = prev[0]; }
        for (j = 1; j <= N; j++) {
            cur = PT.bezAt(segs[i], j / N);
            x = null;
            if (Math.abs(cur[1] - y) < 1e-6) {
                x = cur[0];
            } else if ((prev[1] - y) * (cur[1] - y) < 0) {
                t = (y - prev[1]) / (cur[1] - prev[1]);
                x = prev[0] + t * (cur[0] - prev[0]);
            }
            if (x !== null && (best === null || x < best)) { best = x; }
            prev = cur;
        }
    }
    return best;
};

// OUTER face of a body sherd (the path before the joining line, outer face on the left), as {O, yHaut, yBas} : the
// height range of the outer face, from its top tip to its bottom end. null if the joining line cannot be found.
PT.faceExternePanse = function (segs) {
    var T = PT.pathExtent(segs, 1).max, Bt = PT.pathExtent(segs, 1).min, k = PT.segmentHaut(segs, T, Bt), n = segs.length;
    if (k < 0) { return null; }
    if (segs[k][0][0] > segs[k][3][0]) {
        segs = PT.reversePath(segs);
        k = n - 1 - k;
    }
    if (k === 0) { return null; }
    return {O: segs.slice(0, k), yHaut: segs[k][0][1], yBas: segs[0][0][1]};
};

// x of the point where the diameter starts, from the choice made in the dialog (rep.depart) :
//   "point"  : the anchor point selected in the document (info.anchorX)
//   "niveau" : the outer face at a height given in % of the height of the sherd (0 = top, 100 = bottom)
//   "auto"   : null (rim, complete : highest point ; base : lowest point) ; body sherd : mid-height
PT.ancreDepart = function (segs, rep, info) {
    var p = null;
    if (rep.depart.mode === "point") { return info.anchorX; }
    if (rep.depart.mode === "niveau") {
        p = PT.pointNiveau(segs, rep.panse === true, rep.depart.niveau);
    } else if (rep.panse === true) {                // body sherd, automatic : mid-height of the outer face
        p = PT.pointNiveau(segs, true, 50);
    }
    return (p === null) ? null : p[0];
};

// contiguous segments -> anchor points {a, l, r}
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
/*  Illustrator read / write                                           */
/* ------------------------------------------------------------------ */

PT.trim = function (s) { return String(s).replace(/^\s+|\s+$/g, ""); };

PT.parseNombre = function (txt) {
    var s = PT.trim(txt).replace(",", ".");
    if (s === "" || !/^[0-9]*\.?[0-9]+$/.test(s)) { return NaN; }
    return parseFloat(s);
};
// "4" or "1/4" -> 4; NaN if invalid
PT.parseEchelle = function (txt) {
    return PT.parseNombre(PT.trim(txt).replace(/^1\s*\/\s*/, ""));
};

// "939598" or "#939598" -> [r, g, b] ; "" -> "" (no color) ; null if invalid
PT.parseHex = function (txt) {
    var s = PT.trim(txt).replace(/^#/, "");
    if (s === "") { return ""; }
    if (!/^[0-9a-fA-F]{6}$/.test(s)) { return null; }
    return [parseInt(s.substr(0, 2), 16), parseInt(s.substr(2, 2), 16), parseInt(s.substr(4, 2), 16)];
};

// Rectangle position (canonical coordinate frame, before reduction): a little wide, on the inside (between the sherd and
// the axis), over the full height of the drawing ; n = divisor of the output scale (measurements are in FINAL pt).
PT.geomRect = function (calc, n, avecSymbole) {
    var xd = calc.xDebutInt, xc = calc.xc, dispo = xc - xd, w, cx, left, right, lim;
    w = Math.min(PT.INTERRUPTION_LARGEUR * n, 0.45 * dispo);
    cx = xd + dispo / 3;
    left = cx - w / 2;
    if (left < calc.X.max + n) { left = calc.X.max + n; }
    right = left + w;
    lim = xc - (avecSymbole ? 9 : 1) * n;   // with a finish symbol (8.2 pt wide, placed against the axis): it is left free
    if (lim - left < 0.5) { lim = xc - n; }
    if (right > lim) { right = lim; }
    if (right - left < 0.5) {
        throw new Error(PT.t("m.no_room"));
    }
    return {x0: left, x1: right, yHaut: calc.T, yBas: calc.Bt};      // exactly the height of the drawing: nothing extends above it
};

// Finish symbols (SVG assets, original units, y downward): FT = finished on the wheel (asset 1), NT = non-wheel-thrown (asset 2)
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

// Symbol (SVG asset converted to a closed path): right edge on the axis, vertical center at yCentre, original size.
// asset: segments [x0,y0, c1x,c1y, c2x,c2y, x1,y1] in SVG units (y downward) ; dirBas = +1 if the document has
// its y axis pointing down, -1 otherwise.
PT.assetSegs = function (a) {
    var out = [], i, v;
    for (i = 0; i < a.length; i++) {
        v = a[i];
        out.push([[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]]);
    }
    return out;
};

PT.cle = function (s) { return PT.trim(String(s)).toLowerCase(); };

PT.cles = function (a) {
    var out = [], i;
    for (i = 0; i < a.length; i++) { out.push(PT.cle(a[i])); }
    return out;
};

// All the spellings of a name that the script itself writes (layer / artboard names exist in both languages: a layer
// created while the language was English must be found again when it is French, and the other way round)
PT.alias = function (nom) {
    var keys = ["n.nostruct", "n.section", "n.elevation", "n.undetermined"], i;
    for (i = 0; i < keys.length; i++) {
        if (PT.estNom(nom, keys[i])) { return PT.toutes(keys[i]); }
    }
    return [nom];
};

PT.estAuto = function (nom) { return String(nom).indexOf(PT.AUTO) === 0; };

// SU layer name: "1" becomes "736.1" (structure 736) ; "736.1" stays "736.1" ; empty if no SU
PT.nomUS = function (structure, us) {
    var s = PT.trim(structure), u = PT.trim(us);
    if (u === "" || u === s) { return ""; }
    if (s !== "" && u.indexOf(".") < 0 && /^[0-9]+[A-Za-z]*$/.test(u)) { return s + "." + u; }
    return u;
};

// Label = structure.ID: structure 736 + sherd 20 -> "736.20" ; with no structure, the ID as is
PT.etiquetteId = function (structure, id) {
    var s = PT.trim(structure), n = PT.trim(id);
    if (s === "" || n === "") { return n; }
    if (n.indexOf(s + ".") === 0) { return n; }
    return s + "." + n;
};

// Names of the destination layers, from top to bottom: [structure, SU] (without the empty ones)
PT.nomsCalques = function (structure, us) {
    var out = [], s = PT.trim(structure), u = PT.nomUS(structure, us);
    if (s !== "") { out.push(s); }
    if (u !== "") { out.push(u); }
    return out;
};

// "Natural" order, case-insensitive: 736 < 1200 ; 736.2 < 736.10 ; "No structure" always last,
// groups with no SU (directly in the structure layer) first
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
    var ia = PT.estNom(a, "n.nostruct"), ib = PT.estNom(b, "n.nostruct");
    if (ia !== ib) { return ia ? 1 : -1; }
    return PT.compareNaturel(a, b);
};

// Plate types: DI.2 before DI.10 ; "Undetermined" always last
PT.compareTypes = function (a, b) {
    var ia = PT.estNom(a, "n.undetermined"), ib = PT.estNom(b, "n.undetermined");
    if (ia !== ib) { return ia ? 1 : -1; }
    return PT.compareNaturel(a, b);
};

// Typologies (a, b, c...): the unnamed ones first
PT.compareTypologies = function (a, b) {
    var ia = (a === ""), ib = (b === "");
    if (ia !== ib) { return ia ? -1 : 1; }
    return PT.compareNaturel(a, b);
};

// Splits a row into lines: wraps to a new line when the available width is exceeded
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
  types: [{rangees: [{nom, items: [{w, up, down}]}]}]  (in creation order)
    w    = group width ; up / down = what extends above / below the ALIGNMENT LINE
  rectPlan(i): rectangle {L, R, T, B} (y upward) of artboard number i
  Returns the positions (left x and alignment-line y of each group) and the decorations (type titles,
  typology names, alignment lines). A type title is repeated on each artboard where the type continues.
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
                // the first line of a named typology keeps room for its name (on the left, below the alignment line)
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

// Content of the note (Attributes panel) of a plate group:
//   "Vectomato:section|TYPE|TYPOLOGY|TIMESTAMP"   or   "Vectomato:elevation:bas|TYPE|TYPOLOGY|TIMESTAMP"
// kind "section" / "elevation" / "" (CAD drawing, other group) ; bas = elevation of a base ; type and typology are used
// for sorting on the plate (the layer, for its part, is the structure / SU one) ; timestamp = creation order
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
    if (p.length > 1 && PT.trim(p[1]) !== "") { out.type = PT.estNom(p[1], "n.undetermined") ? PT.NOM_INDETERMINE : PT.trim(p[1]); }
    if (p.length > 2) { out.typo = PT.trim(p[2]); }
    if (p.length > 3) {
        n = parseFloat(p[3]);
        if (!isNaN(n)) { out.stamp = n; }
    }
    return out;
};

PT.genre = function (g) { return PT.infoNote(g).genre; };

PT.compteur = 0;

// Completes the note of a plate group with its type, typology and timestamp (creation order)
PT.marquer = function (g, type, typo) {
    var t = String(type).replace(/\|/g, "/"), y = String(typo).replace(/\|/g, "/");
    PT.compteur = (PT.compteur + 1) % 1000;
    try { g.note = String(g.note) + "|" + t + "|" + y + "|" + (new Date().getTime() * 1000 + PT.compteur); } catch (e) {}
};

PT.nomPlan = function (base, k) { return (k === 0) ? base : (base + " " + (k + 1)); };

// Number (0, 1, 2...) of an artboard of the "base" plate from its name ("Section" = 0, "Section 2" = 1...), or -1
PT.numeroPlan = function (nom, base) {
    var n = String(nom), alias = PT.alias(base), i, b;
    for (i = 0; i < alias.length; i++) {
        b = alias[i];
        if (n === b) { return 0; }
        if (n.indexOf(b + " ") === 0 && /^[0-9]+$/.test(n.substr(b.length + 1))) { return parseInt(n.substr(b.length + 1), 10) - 1; }
    }
    return -1;
};

PT.estPlan = function (nom) {
    return PT.numeroPlan(nom, PT.NOM_SECTION) >= 0 || PT.numeroPlan(nom, PT.NOM_ELEVATION) >= 0;
};

// Rectangle of artboard number k, given that artboard number k0 occupies rect0: grid of PT.PLANS_PAR_RANGEE artboards per row,
// the following rows below
PT.rectNumero = function (rect0, k0, k) {
    var w = rect0.R - rect0.L, h = rect0.T - rect0.B, c0 = k0 % PT.PLANS_PAR_RANGEE, r0 = Math.floor(k0 / PT.PLANS_PAR_RANGEE);
    var c = k % PT.PLANS_PAR_RANGEE, r = Math.floor(k / PT.PLANS_PAR_RANGEE), dx = (c - c0) * (w + PT.PLAN_ECART), dy = (r - r0) * (h + PT.PLAN_ECART);
    return {L: rect0.L + dx, R: rect0.R + dx, T: rect0.T - dy, B: rect0.B - dy};
};

// Copy of the segments: scaled by s then translated, the point (x0, y0) going to (X0, Y0)
PT.placer = function (segs, s, x0, y0, X0, Y0) {
    var out = [], i, j, q, g;
    for (i = 0; i < segs.length; i++) {
        q = [];
        for (j = 0; j < 4; j++) { g = segs[i][j]; q.push([X0 + (g[0] - x0) * s, Y0 + (g[1] - y0) * s]); }
        out.push(q);
    }
    return out;
};

// ELEVATION silhouette of the vessel (without the section): outer profile on the left (original sherd) and its mirror image
// on the right, joined into ONE single open path.
//   rim: outer face from the foot to the lip, top line, mirrored outer face coming back down to the foot
//   base: outer face from the tip to the foot, STRAIGHT base line from one foot to the other, mirrored outer face
PT.segsElevation = function (calc) {
    var out = [], i, E, Em, Bt = calc.Bt;
    if (calc.panse) {
        // body sherd : outer face (bottom -> top), top line, mirrored face (top -> bottom) ; the closing line is the bottom
        out = calc.O.slice(0);
        out.push(PT.line(calc.tipO, calc.tipM));
        return out.concat(PT.reversePath(calc.Om));
    }
    if (calc.complet) {
        // complete profile: CLOSED silhouette (the automatic closing segment is the top line, from the right tip to the left tip)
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
        E = calc.F;                      // foot of the outer face (the underside of the base and its grooves are not visible)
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

// Point of the sherd where the diameter starts for a level in % : the OUTER face (leftmost point) at that height.
// A body sherd uses the height range of its outer face (see PT.faceExternePanse), the other sherds the whole height.
PT.pointNiveau = function (segs, panse, pct) {
    var hi = PT.pathExtent(segs, 1).max, lo = PT.pathExtent(segs, 1).min, ligne = segs, f, y, x;
    if (panse) {
        f = PT.faceExternePanse(segs);
        if (f !== null) { ligne = f.O; hi = f.yHaut; lo = f.yBas; }
    }
    y = hi - (pct / 100) * (hi - lo);
    x = PT.xGaucheAuNiveau(ligne, y);
    return (x === null) ? null : [x, y];
};

/* ===================== END OF SHARED CORE ===================== */


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 1: access to the Affinity scripting API    */
/* ===================================================================== */

var AF = {};

/* ---- texts that only exist in the Affinity version (merged into the shared language tables) ---- */
AF.addTexts = function (en, fr) {
    var k;
    for (k in en) { if (en.hasOwnProperty(k)) { PT.TX.en[k] = en[k]; } }
    for (k in fr) { if (fr.hasOwnProperty(k)) { PT.TX.fr[k] = fr[k]; } }
};
AF.addTexts({
    "a.no_doc": "Open an Affinity document containing the sherd, then run the script again.",
    "a.select_first": "First select the sherd (a single open curve), then run the script again.",
    "a.one_node": "The selection must contain a single curve object: the sherd (not a group, not text, not several objects).\n\nIf the sherd is made of several strokes, join them into ONE open curve first.",
    "a.one_curve": "The sherd must be ONE curve (a single path). Join its pieces into one open curve first.",
    "a.missing_api": "This version of Affinity does not give scripts access to \"{0}\". Update Affinity, or report this message on GitHub.",
    "a.step": "Step \"{0}\" failed: {1}",
    "a.label_style": "The label could not be fully formatted (Myriad Pro Regular, 8 pt, grey #58595b): it uses a default style where this failed. Adjust it by hand if needed.",
    "a.text_fail": "The text \"{0}\" could not be created: {1}",
    "a.tilt_fail": "The label of a black section could not be tilted by 45 degrees: it is left horizontal. ({0})",
    "a.plates_fail": "The drawing was created, but arranging the plate failed: {0}",
    "a.stack_note": "Check the stacking order inside the group if the coloured base hides lines: the base must be at the very back.",
    "a.lang_title": "Language:",
    "a.lang_hint": "Change the language then press OK: the window reopens in that language (nothing is created yet).",
    "a.start_auto": "Automatic",
    "a.start_level": "Position on the sherd:",
    "a.level_unit": "% from the top",
    "a.level_hint": "0 % = top of the sherd, 100 % = bottom (measured on the outer face)",
    "a.ids_note": "Hierarchy: structure > SU > sherd (as containers inside the sherd's parent).",
    "a.group_extras": "Extras: black section and elevation",
    "a.group_sherd": "Sherd",
    "a.group_id": "Identification",
    "a.group_cad": "CAD drawing",
    "a.plate_loc": "Black sections and elevations are placed on the \"Section\" / \"Elevation\" artboards, inside structure > SU containers.",
    "a.created_plates": "Artboards created: {0}.",
    "a.title": "Vectomato",
    "a.copyright_line": "{0}   -   newer version: {1}",
    "a.diag": "Details for the bug report: {0}",
    "a.read_fail": "The geometry of the sherd could not be read correctly.",
    "a.page": "Vectomato  {0}/3  -  {1}",
    "a.page1": "Sherd",
    "a.page2": "Identification and drawing",
    "a.page3": "Black section and elevation",
    "a.i1": "Select the sherd: ONE open curve, lip at the top,",
    "a.i2": "outer face on the left. Then fill in the 3 pages.",
    "a.c1": "\u00a9 Thomas Gagnaire, 2026 - newer version on GitHub:",
    "a.lang_switch": "English interface (off: Fran\u00e7ais)",
    "a.l_diam": "Diameter (cm):",
    "a.l_start": "Diameter start:",
    "a.mk_yes": "(marker found: it is used)",
    "a.mk_no": "(no marker: select sherd + marker together)",
    "a.l_structure": "Structure (e.g. 736):",
    "a.l_su": "SU (e.g. 736.1 or 1):",
    "a.l_id": "Sherd no. (ID, e.g. 20):",
    "a.l_scale": "Output scale 1/ (4 = 1/4):",
    "a.cad_create": "Create the CAD drawing",
    "a.l_color": "Fill colour (hex):",
    "a.l_type": "Type (e.g. DI.3):",
    "a.l_typo": "Typology (a, b, c):",
    "a.x1": "Placed on the A4 plates \"Section\" / \"Elevation\",",
    "a.x2": "sorted by type, then typology.",
    "a.l_cur": "Current scale 1/ (no CAD):",
    "a.finish": "Finish:"
}, {
    "a.no_doc": "Ouvrez un document Affinity contenant le tesson, puis relancez le script.",
    "a.select_first": "S\u00e9lectionnez d'abord le tesson (une seule courbe ouverte), puis relancez le script.",
    "a.one_node": "La s\u00e9lection doit contenir un seul objet courbe : le tesson (ni groupe, ni texte, ni plusieurs objets).\n\nSi le tesson est fait de plusieurs traits, joignez-les d'abord en UNE seule courbe ouverte.",
    "a.one_curve": "Le tesson doit \u00eatre UNE seule courbe (un seul trac\u00e9). Joignez ses morceaux en une courbe ouverte.",
    "a.missing_api": "Cette version d'Affinity ne donne pas aux scripts l'acc\u00e8s \u00e0 \"{0}\". Mettez Affinity \u00e0 jour, ou signalez ce message sur GitHub.",
    "a.step": "L'\u00e9tape \"{0}\" a \u00e9chou\u00e9 : {1}",
    "a.label_style": "L'\u00e9tiquette n'a pas pu \u00eatre enti\u00e8rement mise en forme (Myriad Pro Regular, 8 pt, gris #58595b) : un style par d\u00e9faut est utilis\u00e9 l\u00e0 o\u00f9 cela a \u00e9chou\u00e9. Ajustez-la \u00e0 la main si besoin.",
    "a.text_fail": "Le texte \"{0}\" n'a pas pu \u00eatre cr\u00e9\u00e9 : {1}",
    "a.tilt_fail": "L'\u00e9tiquette d'une section noire n'a pas pu \u00eatre inclin\u00e9e \u00e0 45 degr\u00e9s : elle reste horizontale. ({0})",
    "a.plates_fail": "Le dessin est cr\u00e9\u00e9, mais la mise en page de la planche a \u00e9chou\u00e9 : {0}",
    "a.stack_note": "V\u00e9rifiez l'ordre d'empilement dans le groupe si le fond de couleur cache des traits : le fond doit \u00eatre tout au fond.",
    "a.lang_title": "Langue :",
    "a.lang_hint": "Changez la langue puis validez avec OK : la fen\u00eatre se rouvre dans cette langue (rien n'est cr\u00e9\u00e9 pour l'instant).",
    "a.start_auto": "Automatique",
    "a.start_level": "Position sur le tesson :",
    "a.level_unit": "% depuis le haut",
    "a.level_hint": "0 % = haut du tesson, 100 % = bas (mesur\u00e9 sur la face externe)",
    "a.ids_note": "Hi\u00e9rarchie : structure > US > tesson (conteneurs, dans le parent du tesson).",
    "a.group_extras": "Compl\u00e9ments : section noire et \u00e9l\u00e9vation",
    "a.group_sherd": "Tesson",
    "a.group_id": "Identification",
    "a.group_cad": "Dessin DAO",
    "a.plate_loc": "Les sections noires et \u00e9l\u00e9vations sont plac\u00e9es sur les plans de travail \"Section\" / \"\u00c9l\u00e9vation\", dans des conteneurs structure > US.",
    "a.created_plates": "Plans de travail cr\u00e9\u00e9s : {0}.",
    "a.title": "Vectomato",
    "a.copyright_line": "{0}   -   version plus r\u00e9cente : {1}",
    "a.diag": "D\u00e9tails pour le signalement : {0}",
    "a.read_fail": "La g\u00e9om\u00e9trie du tesson n'a pas pu \u00eatre lue correctement.",
    "a.page": "Vectomato  {0}/3  -  {1}",
    "a.page1": "Tesson",
    "a.page2": "Identification et dessin",
    "a.page3": "Section noire et \u00e9l\u00e9vation",
    "a.i1": "S\u00e9lectionnez le tesson : UNE courbe ouverte, l\u00e8vre",
    "a.i2": "en haut, face externe \u00e0 gauche. Puis les 3 pages.",
    "a.c1": "\u00a9 Thomas Gagnaire, 2026 - version plus r\u00e9cente sur GitHub :",
    "a.lang_switch": "Interface en anglais (d\u00e9sactiv\u00e9 : Fran\u00e7ais)",
    "a.l_diam": "Diam\u00e8tre (cm) :",
    "a.l_start": "D\u00e9part du diam\u00e8tre :",
    "a.mk_yes": "(rep\u00e8re trouv\u00e9 : il est utilis\u00e9)",
    "a.mk_no": "(pas de rep\u00e8re : s\u00e9lectionnez tesson + rep\u00e8re)",
    "a.l_structure": "Structure (ex. 736) :",
    "a.l_su": "US (ex. 736.1 ou 1) :",
    "a.l_id": "N\u00b0 du tesson (ID, ex. 20) :",
    "a.l_scale": "\u00c9chelle de sortie 1/ (4 = 1/4) :",
    "a.cad_create": "Cr\u00e9er le dessin DAO",
    "a.l_color": "Couleur du fond (hex) :",
    "a.l_type": "Type (ex. DI.3) :",
    "a.l_typo": "Typologie (a, b, c) :",
    "a.x1": "Plac\u00e9s sur les planches A4 \"Section\" / \"\u00c9l\u00e9vation\",",
    "a.x2": "class\u00e9s par type, puis typologie.",
    "a.l_cur": "\u00c9chelle actuelle 1/ (sans DAO) :",
    "a.finish": "Finition :"
});

/* ---- finding the Affinity classes: by NAME, whatever the module that exports them ---- */
AF.MODS = ["/document.js", "/commands.js", "/dialog.js", "/geometry.js", "/nodes.js", "/fills.js", "/linestyle.js",
    "/units.js", "/selections.js", "/colours.js", "/shapes.js", "/storybuilder.js", "/storydelta.js", "/glyphatts.js",
    "/storybuilder", "/storydelta", "/glyphatts", "/nodes", "/fills", "/colours", "/fonts", "/story.js", "/text.js", "/fonts.js", "/application.js",
    "/application", "/transforms.js", "/enums.js", "affinity:common", "affinity:dom", "affinity:geometry", "affinity:story",
    "affinity:commands", "affinity:ui", "affinity:fills", "affinity:linestyles", "affinity:colours", "affinity:fonts",
    "affinity:application", "affinity:fs"];
AF._mods = {};
AF.mod = function (p) {
    if (!AF._mods.hasOwnProperty(p)) {
        try { AF._mods[p] = require(p); } catch (e) { AF._mods[p] = null; }
    }
    return AF._mods[p];
};
AF.cls = function (name) {
    var i, m;
    for (i = 0; i < AF.MODS.length; i++) {
        m = AF.mod(AF.MODS[i]);
        if (m !== null && m !== undefined && m[name] !== undefined && m[name] !== null) { return m[name]; }
    }
    return null;
};
AF.need = function (name) {
    var c = AF.cls(name);
    if (c === null) { throw new Error(PT.t("a.missing_api", name)); }
    return c;
};
AF.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

/* ---- reading / writing a property, whether the API exposes it as a property or as get/set methods ---- */
AF.get = function (o, n) {
    var v;
    if (o === null || o === undefined) { return undefined; }
    try { v = o[n]; } catch (e1) { v = undefined; }
    if (typeof v === "function") {
        try { return v.call(o); } catch (e2) { v = undefined; }
    } else if (v !== undefined) {
        return v;
    }
    try { v = o["get" + AF.cap(n)]; if (typeof v === "function") { return v.call(o); } } catch (e3) {}
    try { v = o["is" + AF.cap(n)]; if (typeof v === "function") { return v.call(o); } } catch (e4) {}
    return undefined;
};
AF.set = function (o, n, val) {
    var f;
    try { f = o["set" + AF.cap(n)]; if (typeof f === "function") { f.call(o, val); return true; } } catch (e1) {}
    try { o[n] = val; return true; } catch (e2) {}
    return false;
};
AF.arr = function (x) {
    var out = [], i, n;
    if (x === null || x === undefined) { return out; }
    if (Object.prototype.toString.call(x) === "[object Array]") { return x; }
    if (typeof x.toArray === "function") { try { return x.toArray(); } catch (e0) {} }
    try {
        if (typeof Symbol !== "undefined" && Symbol.iterator && typeof x[Symbol.iterator] === "function" && typeof Array.from === "function") {
            out = Array.from(x);
            if (out && typeof out.length === "number") { return out; }
            out = [];
        }
    } catch (e00) { out = []; }
    n = x.length;
    if (typeof n !== "number") { n = AF.get(x, "length"); if (typeof n !== "number") { n = AF.get(x, "count"); } }
    if (typeof n === "number") {
        for (i = 0; i < n; i++) {
            out.push((typeof x.at === "function") ? x.at(i) : x[i]);
        }
    }
    return out;
};
AF.step = function (label, fn) {
    try {
        return fn();
    } catch (e) {
        if (e && e.vecto) { throw e; }
        var err = new Error(PT.t("a.step", label, (e && e.message) ? e.message : String(e)));
        err.vecto = true;
        throw err;
    }
};

/* ---- application: alerts, language ---- */
AF.alert = function (msg) {
    var m = AF.mod("/application.js") || AF.mod("/application"), a = (m && (m.app || m.Application)) || null;
    try { if (a && typeof a.alert === "function") { a.alert(String(msg)); return; } } catch (e1) {}
    try { if (typeof app !== "undefined" && app && typeof app.alert === "function") { app.alert(String(msg)); return; } } catch (e2) {}
    try { console.log(String(msg)); } catch (e3) {}
};
AF.langueSysteme = function () {
    var loc = "";
    try { if (typeof navigator !== "undefined" && navigator.language) { loc = String(navigator.language); } } catch (e1) {}
    if (loc === "") { try { loc = String(Intl.DateTimeFormat().resolvedOptions().locale); } catch (e2) {} }
    return (loc.substr(0, 2).toLowerCase() === "fr") ? "fr" : "en";
};
AF.langueInitiale = function () {
    var l = (typeof VECTOMATO_LANGUAGE === "string") ? VECTOMATO_LANGUAGE.toLowerCase() : "auto";
    return (l === "fr" || l === "en") ? l : AF.langueSysteme();
};
AF.langue = null;       // language chosen in the window during this run

/* ---- units: all the shared calculations are in points (y upward); Affinity works in pixels at the document dpi (y downward) ---- */
AF.k = 1;                                   // pixels per point
AF.toPx = function (v) { return v * AF.k; };
AF.xy = function (p) { return {x: p[0] * AF.k, y: -p[1] * AF.k}; };     // canonical point (pt, y up) -> spread pixels (y down)
AF.fromPx = function (x, y) { return [x / AF.k, -y / AF.k]; };

/* ---- colours, fills, strokes ---- */
// RGBA8(r, g, b, a) is a plain function in Affinity (0-255 channels). The colour object is opaque: it is used as it is.
AF.rgb = function (r, g, b) {
    var C = AF.need("RGBA8"), c = null, tries = [
        function () { return C(r, g, b, 255); },
        function () { return new C(r, g, b, 255); },
        function () { return C.create(r, g, b, 255); }
    ], i, first = null;
    function lit(o, a, b2) { var v = o[a]; if (v === undefined) { v = o[b2]; } return v; }
    for (i = 0; i < tries.length; i++) {
        try { c = tries[i](); } catch (e1) { c = null; }
        if (c === null || c === undefined || (typeof c !== "object" && typeof c !== "function")) { c = null; continue; }
        if (first === null) { first = c; }
        // when the channels can be read back, they must be the ones asked for
        try {
            if (typeof lit(c, "r", "red") === "number" && (lit(c, "r", "red") !== r || lit(c, "g", "green") !== g || lit(c, "b", "blue") !== b)) { c = null; continue; }
        } catch (e2) {}
        return c;
    }
    if (first !== null) { return first; }
    throw new Error(PT.t("a.missing_api", "RGBA8"));
};
AF.fillSolid = function (rgb) {
    var FD = AF.need("FillDescriptor"), BM = AF.cls("BlendMode"), col = AF.rgb(rgb[0], rgb[1], rgb[2]), SF = AF.cls("SolidFill"), f = null, e;
    try { f = BM ? FD.createSolid(col, BM.Normal) : FD.createSolid(col); } catch (e1) { f = null; }
    if (f === null) { try { f = FD.createSolid(col); } catch (e2) { f = null; } }
    if (f === null && SF) { try { f = FD.createSolid(SF.create(col)); } catch (e3) { f = null; } }
    if (f === null) { throw new Error(PT.t("a.missing_api", "FillDescriptor.createSolid")); }
    return f;
};
AF.fillNone = function () { return AF.need("FillDescriptor").createNone(); };
AF.lineStyle = function (weightPx) { return AF.need("LineStyleDescriptor").createDefault(weightPx); };
AF.hexRgb = function (hex) {
    var h = String(hex), v;
    if (h.charAt(0) === "#") { h = h.substr(1); }
    v = parseInt(h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};
AF.NOIR = [0, 0, 0];
AF.NOIR_ASSET = [35, 31, 32];
AF.GRIS_ETIQ = [88, 89, 91];
AF.BLANC = [255, 255, 255];

/* ---- geometry objects ---- */
AF.rect = function (x, y, w, h) {
    var R = AF.need("Rectangle");
    return new R(x, y, w, h);
};
AF.translate = function (dx, dy) {
    var T = AF.need("Transform");
    if (typeof T.createTranslate === "function") { return T.createTranslate(dx, dy); }
    var t = new T();
    t.data = [1, 0, 0, 1, dx, dy];
    return t;
};
// 2x3 matrix of a Transform: x' = a*x + b*y + c ; y' = d*x + e*y + f  (read from its text form, else from decompose())
AF.matrice = function (t) {
    var s = "", m, d, cs, sn, sx, sy, sh, rot, tx, ty, r, k, ok;
    if (t === null || t === undefined) { return null; }
    try { s = String(t); } catch (e0) { s = ""; }
    m = s.match(/\[\[\s*([^,\]]+),([^,\]]+),([^\]]+)\]\s*\[\s*([^,\]]+),([^,\]]+),([^\]]+)\]\]/);
    if (m) { r = {a: Number(m[1]), b: Number(m[2]), c: Number(m[3]), d: Number(m[4]), e: Number(m[5]), f: Number(m[6])}; }
    if (!r && typeof t.decompose === "function") {
        try {
            d = t.decompose();
            sx = (d.scaleX === undefined || d.scaleX === null) ? 1 : d.scaleX;
            sy = (d.scaleY === undefined || d.scaleY === null) ? 1 : d.scaleY;
            sh = d.shear || 0; rot = d.rotation || 0; tx = d.translateX || 0; ty = d.translateY || 0;
            cs = Math.cos(rot); sn = Math.sin(rot);
            r = {a: sx * cs, b: sh * cs - sy * sn, c: tx, d: sx * sn, e: sh * sn + sy * cs, f: ty};
        } catch (e1) { r = null; }
    }
    if (!r) {
        d = t.data;
        if (d && d.length >= 6) { r = {a: d[0], b: d[2], c: d[4], d: d[1], e: d[3], f: d[5]}; }
    }
    if (!r) { return null; }
    ok = true;
    for (k in r) { if (r.hasOwnProperty(k) && !(typeof r[k] === "number" && isFinite(r[k]))) { ok = false; } }
    return ok ? r : null;
};
AF.mapPt = function (m, x, y) { return {x: m.a * x + m.b * y + m.c, y: m.d * x + m.e * y + m.f}; };
AF.IDENT = {a: 1, b: 0, c: 0, d: 1, e: 0, f: 0};


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 2: reading and writing the document        */
/*  (everything the shared core computes is in points, y upward; these   */
/*  functions convert to / from the pixels of the document)              */
/* ===================================================================== */

/* ---- document, selection ---- */
AF.docCourant = function () {
    var D = AF.need("Document"), d = AF.get(D, "current");
    if (!d) { throw new Error(PT.t("a.no_doc")); }
    return d;
};
AF.dpiDoc = function (doc) {
    var v = AF.get(doc, "dpi");
    return (typeof v === "number" && v > 0) ? v : 72;
};
AF.selection = function (doc) {
    var sel = AF.get(doc, "selection");
    return AF.arr(AF.get(sel, "nodes"));
};
AF.nom = function (node) {
    var v = AF.get(node, "description");
    if (v === undefined || v === null) { v = AF.get(node, "userDescription"); }
    return (v === undefined || v === null) ? "" : String(v);
};
AF.parent = function (node) { return AF.get(node, "parent"); };
AF.enfants = function (node) {
    var out = [], c, guard = 0, kids = AF.get(node, "children");
    if (kids !== undefined && kids !== null) { return AF.arr(kids); }
    c = AF.get(node, "firstChild");
    while (c !== undefined && c !== null && guard < 100000) {
        out.push(c);
        c = AF.get(c, "nextSibling");
        guard++;
    }
    return out;
};
AF.estCourbe = function (node) { return AF.get(node, "isPolyCurveNode") === true; };

/* ---- boxes ---- */
// raw box of a node in spread PIXELS (y down): {x0, y0, x1, y1}, or null
AF.boitePx = function (node, base) {
    var b = null, x, y, w, h;
    if (base) {
        b = AF.get(node, "exactSpreadBaseBox");
        if (b === undefined || b === null) { try { b = node.getSpreadBaseBox(false); } catch (e0) { b = null; } }
        if (b === undefined || b === null) { b = AF.get(node, "getSpreadBaseBox"); }
        if (b === undefined || b === null) { b = AF.get(node, "spreadBaseBox"); }
    } else {
        b = AF.get(node, "spreadVisibleBox");
        if (b === undefined || b === null) { b = AF.get(node, "getSpreadVisibleBox"); }
    }
    if (b === undefined || b === null) { return null; }
    x = AF.get(b, "x"); y = AF.get(b, "y"); w = AF.get(b, "width"); h = AF.get(b, "height");
    if (typeof x !== "number" || typeof y !== "number" || typeof w !== "number" || typeof h !== "number") { return null; }
    return {x0: x, y0: y, x1: x + w, y1: y + h};
};
// canonical frame: points, y upward
AF.boite = function (node, base) {
    var b = AF.boitePx(node, base);
    if (b === null && !base) { b = AF.boitePx(node, true); }
    if (b === null) { throw new Error(PT.t("a.missing_api", "getSpreadVisibleBox")); }
    return {L: b.x0 / AF.k, R: b.x1 / AF.k, T: -b.y0 / AF.k, B: -b.y1 / AF.k};
};

/* ---- reading the sherd: ONE open curve -> segments [P0, P1, P2, P3] in canonical points ---- */
AF.courbesDe = function (poly) {
    var c = AF.arr(AF.get(poly, "curves"));
    if (c.length === 0) { c = AF.arr(poly); }
    return c;
};
// exact extents of a list of raw cubic segments [{x,y} x4] mapped by the matrix m (null = identity)
AF.etendueBrute = function (raw, m) {
    var e = {x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity}, i, j, t, u, p, x, y, q;
    function add(px, py) {
        var r = m ? AF.mapPt(m, px, py) : {x: px, y: py};
        if (r.x < e.x0) { e.x0 = r.x; }
        if (r.x > e.x1) { e.x1 = r.x; }
        if (r.y < e.y0) { e.y0 = r.y; }
        if (r.y > e.y1) { e.y1 = r.y; }
    }
    for (i = 0; i < raw.length; i++) {
        p = raw[i];
        for (j = 0; j <= 8; j++) {
            t = j / 8; u = 1 - t;
            x = u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x;
            y = u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y;
            add(x, y);
        }
    }
    return e;
};
AF.proche = function (a, b) {
    var dim = Math.max(b.x1 - b.x0, b.y1 - b.y0), tol = 4 + 0.03 * dim;
    return Math.abs(a.x0 - b.x0) <= tol && Math.abs(a.x1 - b.x1) <= tol && Math.abs(a.y0 - b.y0) <= tol && Math.abs(a.y1 - b.y1) <= tol;
};
AF.fmt = function (v) { return (typeof v === "number" && isFinite(v)) ? String(Math.round(v * 100) / 100) : "?"; };
AF.fmtBox = function (b) { return b ? ("[" + AF.fmt(b.x0) + "," + AF.fmt(b.y0) + " " + AF.fmt(b.x1) + "," + AF.fmt(b.y1) + "]") : "none"; };
AF.diagLecture = "";
AF.lireCourbe = function (node) {
    var poly = AF.get(node, "polyCurve"), curves = AF.courbesDe(poly), bz, i, c, raw = [], P, spread, rawBox, ci, cands, m, best = null, nom, k, dx, dy, sx, sy, segs = [], q, diag;
    function lire(pt) {
        var x = Number(AF.get(pt, "x")), y = Number(AF.get(pt, "y"));
        if (!isFinite(x) || !isFinite(y)) { throw new Error(PT.t("a.read_fail")); }
        return {x: x, y: y};
    }
    if (curves.length !== 1) { throw new Error(PT.t("a.one_curve")); }
    c = curves[0];
    if (AF.get(c, "isClosed") === true) { throw new Error(PT.t("m.open_path")); }
    bz = AF.arr(AF.get(c, "beziers"));
    for (i = 0; i < bz.length; i++) {
        raw.push([lire(AF.get(bz[i], "start")), lire(AF.get(bz[i], "c1")), lire(AF.get(bz[i], "c2")), lire(AF.get(bz[i], "end"))]);
    }
    if (raw.length < 2) { throw new Error(PT.t("m.few_points")); }
    rawBox = AF.etendueBrute(raw, null);
    spread = AF.boitePx(node, true);
    ci = AF.get(node, "curvesInterface");
    cands = [
        {nom: "baseToSpread", m: AF.matrice(AF.get(node, "baseToSpreadTransform"))},
        {nom: "domain", m: AF.matrice(AF.get(ci, "domainTransform"))},
        {nom: "identity", m: AF.IDENT}
    ];
    // the right matrix is the one that puts the curve exactly where Affinity says the object is
    if (spread !== null) {
        for (k = 0; k < cands.length && best === null; k++) {
            if (cands[k].m && AF.proche(AF.etendueBrute(raw, cands[k].m), spread)) { best = cands[k]; }
        }
        if (best === null && rawBox.x1 - rawBox.x0 > 1e-9 && rawBox.y1 - rawBox.y0 > 1e-9 && spread.x1 - spread.x0 > 1e-9 && spread.y1 - spread.y0 > 1e-9) {
            sx = (spread.x1 - spread.x0) / (rawBox.x1 - rawBox.x0);
            sy = (spread.y1 - spread.y0) / (rawBox.y1 - rawBox.y0);
            best = {nom: "box", m: {a: sx, b: 0, c: spread.x0 - rawBox.x0 * sx, d: 0, e: sy, f: spread.y0 - rawBox.y0 * sy}};
        }
    }
    if (best === null) {
        for (k = 0; k < cands.length && best === null; k++) { if (cands[k].m) { best = cands[k]; } }
    }
    m = best.m;
    diag = "mat=" + best.nom + " raw=" + AF.fmtBox(rawBox) + " spread=" + AF.fmtBox(spread) + " out=" + AF.fmtBox(AF.etendueBrute(raw, m)) + " segs=" + raw.length + " k=" + AF.fmt(AF.k);
    AF.diagLecture = diag;
    for (i = 0; i < raw.length; i++) {
        segs.push([0, 1, 2, 3].map(function (j) {
            q = AF.mapPt(m, raw[i][j].x, raw[i][j].y);
            return AF.fromPx(q.x, q.y);
        }));
    }
    return segs;
};

/* ---- building curves ---- */
// pts: [{a, l, r}] (anchor, left handle, right handle), canonical points. mode: "open" | "straight" (closed by a line) | "curve" (closed with handles)
AF.courbePoints = function (pts, mode) {
    var CB = AF.need("CurveBuilder"), b = CB.create(), i, a, c1, c2, e, n = pts.length;
    a = AF.xy(pts[0].a);
    b.beginXY(a.x, a.y);
    for (i = 1; i < n; i++) {
        c1 = AF.xy(pts[i - 1].r); c2 = AF.xy(pts[i].l); e = AF.xy(pts[i].a);
        b.addBezierXY(c1.x, c1.y, c2.x, c2.y, e.x, e.y);
    }
    if (mode === "curve") {
        c1 = AF.xy(pts[n - 1].r); c2 = AF.xy(pts[0].l); e = AF.xy(pts[0].a);
        b.addBezierXY(c1.x, c1.y, c2.x, c2.y, e.x, e.y);
    }
    if (mode !== "open") { b.close(); }
    return b.createCurve();
};
AF.defCourbe = function (curve, brushRgb, penRgb, largeurPt, nom) {
    var PC = AF.need("PolyCurve"), PD = AF.need("PolyCurveNodeDefinition"), poly = PC.create(), brush, pen, ls, def = null, errs = [];
    var variantes, i;
    poly.addCurve(curve);
    brush = (brushRgb === null) ? AF.fillNone() : AF.fillSolid(brushRgb);
    pen = (penRgb === null) ? AF.fillNone() : AF.fillSolid(penRgb);
    ls = AF.lineStyle(AF.toPx(largeurPt));
    variantes = [
        function () { return PD.create(poly, brush, pen, ls, AF.fillNone()); },      // Affinity 3.3 and later: (curve, brush, line fill, line style, transparency)
        function () { return PD.create(poly, brush, pen, ls); },
        function () { return PD.create(poly, brush, ls, pen, AF.fillNone()); },      // Affinity 3.2: (curve, brush, line style, line fill, transparency)
        function () { return PD.create(poly, brush, ls, pen); }
    ];
    for (i = 0; i < variantes.length && def === null; i++) {
        try { def = variantes[i](); } catch (e) { errs.push(e.message); def = null; }
    }
    if (def === null) { throw new Error(errs.join(" / ")); }
    AF.set(def, "userDescription", nom);
    return def;
};

/* ---- inserting nodes ---- */
AF.inserer = function (doc, parent, defs) {
    var B = AF.need("AddChildNodesCommandBuilder"), b = B.create(), cmd, i, nn;
    b.setInsertionTarget(parent);
    for (i = 0; i < defs.length; i++) { b.addNode(defs[i]); }
    cmd = b.createCommand(false);
    doc.executeCommand(cmd);
    nn = AF.arr(AF.get(cmd, "newNodes"));
    if (nn.length !== defs.length) { throw new Error(PT.t("a.missing_api", "newNodes")); }
    return nn;
};
AF.conteneur = function (doc, parent, nom) {
    var CD = AF.need("ContainerNodeDefinition"), d = CD.create(nom);
    return AF.inserer(doc, parent, [d])[0];
};
// finds the child container called nom (any spelling the script itself writes, case-insensitive), or creates it
AF.enfantNomme = function (parent, nom) {
    var kids = AF.enfants(parent), cles = PT.cles(PT.alias(nom)), i, j;
    for (i = 0; i < kids.length; i++) {
        for (j = 0; j < cles.length; j++) {
            if (PT.cle(AF.nom(kids[i])) === cles[j]) { return kids[i]; }
        }
    }
    return null;
};
AF.conteneurOuCree = function (doc, parent, nom, journal) {
    var n = AF.enfantNomme(parent, nom);
    if (n !== null) { return n; }
    n = AF.conteneur(doc, parent, nom);
    if (journal) { journal.push(n); }
    return n;
};
// structure > SU containers inside `parent`; returns the innermost one (or parent if there is no name)
AF.chaine = function (doc, parent, noms, journal) {
    var cur = parent, i;
    for (i = 0; i < noms.length; i++) { cur = AF.conteneurOuCree(doc, cur, noms[i], journal); }
    return cur;
};

/* ---- commands on existing nodes ---- */
AF.selNode = function (doc, node) { return AF.need("Selection").create(doc, node); };
AF.cmdDoc = function () { return AF.need("DocumentCommand"); };
AF.renommer = function (doc, node, nom) {
    doc.executeCommand(AF.cmdDoc().createSetDescription(AF.selNode(doc, node), nom));
};
AF.supprimer = function (doc, node) {
    var DC = AF.cmdDoc(), sel = AF.selNode(doc, node);
    if (typeof DC.createDeleteSelection === "function") { doc.executeCommand(DC.createDeleteSelection(sel)); }
    else { doc.executeCommand(DC.createDeleteNodes(sel)); }
};
// translation of dx, dy POINTS (canonical frame, y upward)
AF.deplacerPt = function (doc, node, dx, dy) {
    if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) { return; }
    AF.transformer(doc, node, AF.translate(dx * AF.k, -dy * AF.k));
};
AF.transformer = function (doc, node, t) {
    var DC = AF.cmdDoc(), sel = AF.selNode(doc, node), cmd;
    try {
        cmd = DC.createTransform(sel, t);                                   // the form used by Affinity's own examples
    } catch (e1) {
        cmd = DC.createTransform(sel, t, false, false, true, false);
    }
    doc.executeCommand(cmd);
};
// turns a node by `deg` degrees, counter-clockwise on screen, about the PIXEL point (px, py): translate, rotate, translate back.
// The rotation sign convention is checked on the node's own matrix and corrected if it came out the other way.
AF.pivoter = function (doc, node, deg, px, py) {
    var T = AF.need("Transform"), a = -deg * Math.PI / 180, m, want = (deg > 0) ? -1 : 1;
    if (typeof T.createRotate !== "function") { throw new Error(PT.t("a.missing_api", "Transform.createRotate")); }
    AF.transformer(doc, node, AF.translate(-px, -py));
    AF.transformer(doc, node, T.createRotate(a));
    m = AF.matrice(AF.get(node, "baseToSpreadTransform"));
    if (m !== null && Math.abs(m.d) > 1e-6 && m.d * want < 0) {
        AF.transformer(doc, node, T.createRotate(-2 * a));                // wrong way round: turn back, then the other way
    }
    AF.transformer(doc, node, AF.translate(px, py));
};
// moves a node under another parent (returns true if it worked)
AF.reparenter = function (doc, node, cible) {
    var DC = AF.cmdDoc(), NM = AF.cls("NodeMoveType"), NC = AF.cls("NodeChildType"), mt, ct;
    try {
        mt = NM ? (NM.Inside !== undefined ? NM.Inside : NM.Last) : undefined;
        ct = NC ? NC.Main : undefined;
        doc.executeCommand(DC.createMoveNodes(AF.selNode(doc, node), cible, mt, ct));
        return true;
    } catch (e) { return false; }
};

/* ---- text ---- */
AF.pointPx = function (x, y) { return {x: x, y: y}; };      // Affinity takes a plain {x, y} here
// builds a glyph delta whichever way the API names it (createFamilyName / createFamilyNameDelta ...); null if none works
AF.mkDelta = function (SD, noms, arg) {
    var i, d;
    if (!SD) { return null; }
    for (i = 0; i < noms.length; i++) {
        if (typeof SD[noms[i]] === "function") {
            try { d = SD[noms[i]](arg); if (d !== undefined && d !== null) { return d; } } catch (e) {}
        }
    }
    return null;
};
// style: {taille (pt), rgb, centre (bool), famille, gras, italique}. Returns {node, styleOk}
AF.creerTexte = function (doc, parent, texte, ptCanon, style, nom) {
    var SB = AF.need("StoryBuilder"), SD = AF.cls("StoryDelta"), GA = AF.cls("GlyphAttDoubleType"), PA = AF.cls("ParagraphAlignXType");
    var AT = AF.need("ArtTextNodeDefinition"), RF = AF.cls("RasterFormat"), sb = SB.create(), ok = true, ga = null, p = AF.xy(ptCanon);
    var fmt, px = AF.toPx(style.taille), fill, hOk = false, fOk = false, d, def, node;
    // default style: dpi and raster format of the document
    fmt = AF.get(doc, "rasterFormat");
    if (fmt === undefined || fmt === null) { fmt = AF.get(doc, "format"); }
    if ((fmt === undefined || fmt === null) && RF) { fmt = RF.RGBA8; }
    try { sb.setToArtisticTextDefaultStyle(AF.dpiDoc(doc), fmt); } catch (e0) { ok = false; }
    // size and colour of the glyphs (properties in the real API, set/get methods as a fallback)
    try { ga = sb.glyphAtts; } catch (e1) { ga = null; }
    if (ga === undefined || ga === null) { try { ga = sb.getGlyphAtts(); } catch (e1b) { ga = null; } }
    if (ga !== null) {
        try { ga.height = px; hOk = (typeof ga.height !== "number") || Math.abs(ga.height - px) < 1e-6; } catch (e2) { hOk = false; }
        if (!hOk && GA) { try { ga.setDoubleValue(GA.Height, px); hOk = true; } catch (e3) { hOk = false; } }
        try { fill = AF.fillSolid(style.rgb); } catch (e4) { fill = null; }
        if (fill !== null) {
            try { ga.brushFill = fill; fOk = true; } catch (e5) { fOk = false; }
            if (!fOk) { try { ga.setBrushFill(fill); fOk = true; } catch (e6) { fOk = false; } }
        }
        try { sb.setGlyphAtts(ga); } catch (e7) { ok = false; }
    }
    if (!hOk || !fOk) { ok = false; }
    // font, weight, italic: deltas applied BEFORE the text is added
    d = AF.mkDelta(SD, ["createFamilyName", "createFamilyNameDelta"], style.famille);
    if (d === null) { ok = false; } else { try { sb.applyGlyphDelta(d); } catch (e8) { ok = false; } }
    if (style.gras) {
        d = AF.mkDelta(SD, ["createWeight", "createWeightDelta"], 700);
        if (d === null) { ok = false; } else { try { sb.applyGlyphDelta(d); } catch (e9) { ok = false; } }
    }
    if (style.italique) {
        d = AF.mkDelta(SD, ["createItalic", "createItalicDelta"], true);
        if (d === null) { ok = false; } else { try { sb.applyGlyphDelta(d); } catch (e10) { ok = false; } }
    }
    // centring is done on the box afterwards; the paragraph alignment is only a bonus
    if (style.centre && PA) {
        d = AF.mkDelta(SD, ["createAlignX", "createAlignXDelta"], PA.Centre);
        if (d !== null) { try { sb.applyParagraphDelta(d); } catch (e11) {} }
    }
    sb.addText(texte);
    def = AT.createFromStoryBuilder(AF.pointPx(p.x, p.y), sb);
    AF.set(def, "userDescription", nom);
    node = AF.inserer(doc, parent, [def])[0];
    return {node: node, styleOk: ok};
};
// text whose VISIBLE box ends up with its bottom edge at yBas and its centre / left edge at x (canonical points)
AF.placerTexte = function (doc, parent, texte, x, yBas, style, nom, avert) {
    var r = AF.creerTexte(doc, parent, texte, [x, yBas], style, nom), b = AF.boite(r.node, false);
    if (!r.styleOk && AF.avertStyle !== true) { avert.push(PT.t("a.label_style")); AF.avertStyle = true; }
    AF.deplacerPt(doc, r.node, style.centre ? (x - (b.L + b.R) / 2) : (x - b.L), yBas - b.B);
    return r.node;
};

/* ---- artboards ---- */
AF.rectPlan = function (node) {
    var iface = AF.get(node, "artboardInterface"), b = AF.get(iface, "spreadBaseBox"), x, y, w, h;
    if (b === undefined || b === null) { b = AF.boite(node, true); return {L: b.L, R: b.R, T: b.T, B: b.B}; }
    x = AF.get(b, "x"); y = AF.get(b, "y"); w = AF.get(b, "width"); h = AF.get(b, "height");
    return {L: x / AF.k, R: (x + w) / AF.k, T: -y / AF.k, B: -(y + h) / AF.k};
};
AF.tousPlans = function (doc) {
    var spreads = AF.get(doc, "spreads"), spread = AF.get(spreads, "first"), abs = AF.arr(AF.get(spread, "artboards")), out = [], i, ab, node;
    for (i = 0; i < abs.length; i++) {
        ab = abs[i];
        node = AF.get(ab, "node");
        if (node === undefined || node === null) { node = ab; }
        out.push({node: node, nom: AF.nom(node), rect: AF.rectPlan(node)});
    }
    return out;
};
AF.plansDe = function (doc, base) {
    var all = AF.tousPlans(doc), out = [], i, k;
    for (i = 0; i < all.length; i++) {
        k = PT.numeroPlan(all[i].nom, base);
        if (k >= 0) { out.push({k: k, node: all[i].node, nom: all[i].nom, rect: all[i].rect}); }
    }
    out.sort(function (a, b) { return a.k - b.k; });
    return out;
};
AF.creerPlan = function (doc, rect, nom) {
    var SD = AF.need("ShapeNodeDefinition"), SR = AF.need("ShapeRectangle"), def = SD.createDefault(), cmd, nn, i, tous;
    def.shape = SR.create();
    def.setBoundingRectangle(AF.rect(rect.L * AF.k, -rect.T * AF.k, (rect.R - rect.L) * AF.k, (rect.T - rect.B) * AF.k));
    AF.set(def, "userDescription", nom);
    cmd = AF.cmdDoc().createAddArtboard(def);
    doc.executeCommand(cmd);
    nn = AF.arr(AF.get(cmd, "newNodes"));
    if (nn.length > 0) { return nn[0]; }
    tous = AF.tousPlans(doc);
    for (i = 0; i < tous.length; i++) { if (tous[i].nom === nom) { return tous[i].node; } }
    throw new Error(PT.t("a.missing_api", "createAddArtboard"));
};


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 3: the window                              */
/*  An Affinity dialog cannot scroll and cannot show pictures, so the    */
/*  window is split into 3 short pages (sherd / identification and       */
/*  drawing / extras); OK goes to the next page. The language is a       */
/*  switch on page 1: changing it and pressing OK reopens page 1 in the  */
/*  other language. A wrong entry shows its message, then the page that  */
/*  holds it comes back with everything that was entered.                */
/* ===================================================================== */

AF.addTexts({
    "a.marker_needed": "\"Marker\" is chosen but no marker was selected. Select the sherd AND one small object (a point, a line...) placed where the diameter must start, then run the script again, or choose \"Automatic\".",
    "a.start_marker": "Marker object"
}, {
    "a.marker_needed": "\u00ab Rep\u00e8re \u00bb est choisi mais aucun rep\u00e8re n'a \u00e9t\u00e9 s\u00e9lectionn\u00e9. S\u00e9lectionnez le tesson ET un petit objet (un point, un trait...) plac\u00e9 \u00e0 l'endroit o\u00f9 le diam\u00e8tre doit partir, puis relancez le script, ou choisissez \u00ab Automatique \u00bb.",
    "a.start_marker": "Objet rep\u00e8re"
});

/* ---- small helpers over the Dialog API ---- */
AF.statique = function (grp, texte) {
    var c = null;
    try { c = grp.addStaticText("", texte); } catch (e1) { c = null; }
    if (c === null) { try { c = grp.addStaticText(texte); } catch (e2) { c = null; } }
    if (c !== null) { try { c.isFullWidth = true; } catch (e3) {} }
    return c;
};
AF.champ = function (grp, titre, texte) {
    try { return grp.addTextBox(titre, texte); } catch (e1) {}
    return grp.addTextBox(titre);
};
AF.txt = function (c, defaut) {
    var v = AF.get(c, "text");
    if (v === undefined) { v = AF.get(c, "value"); }
    return (v === undefined || v === null) ? defaut : String(v);
};
AF.idx = function (c, defaut) {
    var v = AF.get(c, "selectedIndex");
    return (typeof v === "number") ? v : defaut;
};
AF.bool = function (c, defaut) {
    var v = AF.get(c, "value");
    if (v === undefined) { v = AF.get(c, "checked"); }
    return (typeof v === "boolean") ? v : defaut;
};
AF.estOk = function (r, DR) {
    try {
        if (DR !== null && DR !== undefined && DR.Ok !== undefined) {
            if (r === DR.Ok) { return true; }
            if (r !== null && r !== undefined && r.value !== undefined && DR.Ok !== null && r.value === DR.Ok.value) { return true; }
        }
    } catch (e1) {}
    return r === true || r === 1;
};
AF.nouvelleFenetre = function (page) {
    var D = AF.need("Dialog"), dlg = D.create(PT.t("a.page", page, PT.t("a.page" + page)));
    try { dlg.initialWidth = 440; } catch (e0) {}
    try { dlg.isResizable = false; } catch (e1) {}
    return dlg;
};
AF.copie = function (s) {
    var k, o = {};
    for (k in s) { if (s.hasOwnProperty(k)) { o[k] = s[k]; } }
    return o;
};

AF.saisieDefaut = function () {
    return {
        lang: AF.langue,
        sherd: 0, diam: "", depart: 0, structure: "", us: "", id: "", echelle: String(PT.ECHELLE_SORTIE_DEFAUT),
        dao: true, ext: false, inn: false, inc: false, finition: 0, couleur: PT.COULEUR_FOND_DEFAUT,
        sec: false, secType: "", secInd: false, secTypo: "", ele: false, eleType: "", eleInd: false, eleTypo: "", act: "1"
    };
};

// page 1: copyright, language, sherd type, diameter and where it starts
AF.page1 = function (ctx, s) {
    var DR = AF.cls("DialogResult"), dlg = AF.nouvelleFenetre(1), col, g, c = {}, r, n = AF.copie(s);
    col = dlg.addColumn();
    g = col.addGroup(PT.NOM_APPLI);
    AF.statique(g, PT.t("a.i1"));
    AF.statique(g, PT.t("a.i2"));
    AF.statique(g, PT.t("a.c1"));
    AF.statique(g, String(PT.URL_GITHUB).replace(/^https?:\/\//, ""));
    c.lang = g.addSwitch(PT.t("a.lang_switch"), s.lang === "en");
    g = col.addGroup(PT.t("a.group_sherd"));
    c.sherd = g.addRadioGroup(PT.t("d.sherd"), [PT.t("d.rim"), PT.t("d.base"), PT.t("d.complete"), PT.t("d.panse")], s.sherd);
    c.diam = AF.champ(g, PT.t("a.l_diam"), s.diam);
    c.depart = g.addRadioGroup(PT.t("a.l_start"), [PT.t("d.start.auto"), PT.t("a.start_marker")], s.depart);
    AF.statique(g, PT.t(ctx.anchorX !== null ? "a.mk_yes" : "a.mk_no"));
    r = dlg.runModal();
    if (!AF.estOk(r, DR)) { return null; }
    n.lang = AF.bool(c.lang, s.lang === "en") ? "en" : "fr";
    n.sherd = AF.idx(c.sherd, s.sherd);
    n.diam = AF.txt(c.diam, s.diam);
    n.depart = AF.idx(c.depart, s.depart);
    return n;
};

// page 2: identification (layers, label) and the CAD drawing options
AF.page2 = function (ctx, s) {
    var DR = AF.cls("DialogResult"), dlg = AF.nouvelleFenetre(2), col, g, c = {}, r, n = AF.copie(s);
    col = dlg.addColumn();
    g = col.addGroup(PT.t("a.group_id"));
    c.structure = AF.champ(g, PT.t("a.l_structure"), s.structure);
    c.us = AF.champ(g, PT.t("a.l_su"), s.us);
    c.id = AF.champ(g, PT.t("a.l_id"), s.id);
    c.echelle = AF.champ(g, PT.t("a.l_scale"), s.echelle);
    g = col.addGroup(PT.t("a.group_cad"));
    c.dao = g.addCheckBox(PT.t("a.cad_create"), s.dao);
    c.ext = g.addCheckBox(PT.t("d.ts_outer"), s.ext);
    c.inn = g.addCheckBox(PT.t("d.ts_inner"), s.inn);
    c.inc = g.addCheckBox(PT.t("d.uncertain"), s.inc);
    c.finition = g.addRadioGroup(PT.t("a.finish"), [PT.t("d.f_turned"), PT.t("d.f_non"), PT.t("d.f_fini")], s.finition);
    c.couleur = AF.champ(g, PT.t("a.l_color"), s.couleur);
    r = dlg.runModal();
    if (!AF.estOk(r, DR)) { return null; }
    n.structure = AF.txt(c.structure, ""); n.us = AF.txt(c.us, ""); n.id = AF.txt(c.id, ""); n.echelle = AF.txt(c.echelle, s.echelle);
    n.dao = AF.bool(c.dao, s.dao); n.ext = AF.bool(c.ext, false); n.inn = AF.bool(c.inn, false); n.inc = AF.bool(c.inc, false);
    n.finition = AF.idx(c.finition, 0); n.couleur = AF.txt(c.couleur, s.couleur);
    return n;
};

// page 3: black section and elevation
AF.page3 = function (ctx, s) {
    var DR = AF.cls("DialogResult"), dlg = AF.nouvelleFenetre(3), col, g, c = {}, r, n = AF.copie(s);
    col = dlg.addColumn();
    g = col.addGroup(PT.t("a.group_extras"));
    AF.statique(g, PT.t("a.x1"));
    AF.statique(g, PT.t("a.x2"));
    g = col.addGroup(PT.t("d.black_section").split(" +")[0]);
    c.sec = g.addCheckBox(PT.t("d.black_section").split(" +")[0], s.sec);
    c.secType = AF.champ(g, PT.t("a.l_type"), s.secType);
    c.secInd = g.addCheckBox(PT.t("d.undetermined"), s.secInd);
    c.secTypo = AF.champ(g, PT.t("a.l_typo"), s.secTypo);
    g = col.addGroup(PT.t("d.elevation").split(" (")[0]);
    c.ele = g.addCheckBox(PT.t("d.elevation").split(" (")[0], s.ele);
    c.eleType = AF.champ(g, PT.t("a.l_type"), s.eleType);
    c.eleInd = g.addCheckBox(PT.t("d.undetermined"), s.eleInd);
    c.eleTypo = AF.champ(g, PT.t("a.l_typo"), s.eleTypo);
    g = col.addGroup("");
    c.act = AF.champ(g, PT.t("a.l_cur"), s.act);
    r = dlg.runModal();
    if (!AF.estOk(r, DR)) { return null; }
    n.sec = AF.bool(c.sec, false); n.secType = AF.txt(c.secType, ""); n.secInd = AF.bool(c.secInd, false); n.secTypo = AF.txt(c.secTypo, "");
    n.ele = AF.bool(c.ele, false); n.eleType = AF.txt(c.eleType, ""); n.eleInd = AF.bool(c.eleInd, false); n.eleTypo = AF.txt(c.eleTypo, "");
    n.act = AF.txt(c.act, s.act);
    return n;
};

// checks the entries ; returns {erreur: message, page: n} or {rep: ...} (same structure as the Illustrator window)
AF.valider = function (n, ctx) {
    var dao = n.dao, sec = n.sec, ele = n.ele, d = PT.parseNombre(n.diam), e = PT.parseEchelle(n.echelle), rgb = PT.parseHex(n.couleur);
    var act = PT.parseEchelle(n.act), st = PT.trim(n.structure), id = PT.trim(n.id);
    var rF = (n.sherd === 1), rC = (n.sherd === 2), rP = (n.sherd === 3), couleurOk = (rF || rP);
    if (!dao && !sec && !ele) { return {erreur: PT.t("v.nothing"), page: 2}; }
    if ((dao || ele) && (isNaN(d) || d <= 0)) { return {erreur: PT.t("v.diameter"), page: 1}; }
    if ((dao || ele) && n.depart === 1 && ctx.anchorX === null) { return {erreur: PT.t("a.marker_needed"), page: 1}; }
    if (isNaN(e) || e < 1 || e > 100) { return {erreur: PT.t("v.scale"), page: 2}; }
    if (dao && couleurOk && rgb === null) { return {erreur: PT.t("v.color"), page: 2}; }
    if (sec && !n.secInd && PT.trim(n.secType) === "") { return {erreur: PT.t("v.sec_type"), page: 3}; }
    if (ele && !n.eleInd && PT.trim(n.eleType) === "") { return {erreur: PT.t("v.ele_type"), page: 3}; }
    if (st !== "" && id === "") { return {erreur: PT.t("v.struct_id", st), page: 2}; }
    if (!dao && (isNaN(act) || act < 1 || act > 100)) { return {erreur: PT.t("v.cur_scale"), page: 3}; }
    return {rep: {
        dao: dao, diametreCm: (isNaN(d) ? 0 : d), fond: rF, complet: rC, panse: rP,
        depart: {mode: (n.depart === 1) ? "point" : "auto", niveau: 50},
        exterieur: dao && n.ext, interieur: dao && n.inn, incertain: dao && n.inc,
        finition: (dao && n.finition === 1) ? "non" : ((dao && n.finition === 2) ? "fini" : "tournee"),
        offExt: rP ? PT.OFF_EXT_PANSE : (rF ? PT.OFF_EXT_FOND : PT.OFF_EXT_DEFAUT),
        offInt: rP ? PT.OFF_INT_PANSE : (rF ? PT.OFF_INT_FOND : PT.OFF_INT_DEFAUT),
        echelle: e, echelleActuelle: (dao ? 1 : act),
        structure: st, us: PT.nomUS(st, n.us), noms: PT.nomsCalques(st, n.us), etiquette: PT.etiquetteId(st, id),
        couleurFond: (dao && couleurOk && rgb !== null) ? rgb : "",
        section: {actif: sec, type: PT.trim(n.secType), indetermine: n.secInd, typologie: PT.trim(n.secTypo)},
        elevation: {actif: ele, type: PT.trim(n.eleType), indetermine: n.eleInd, typologie: PT.trim(n.eleTypo)}
    }};
};

// the three pages in a loop (OK = next page, wrong entry = back to its page, language change = page 1 again) ; returns rep or null
AF.demander = function (ctx) {
    var s = AF.saisieDefaut(), n, v, page = 1, retour = false;
    for (;;) {
        if (page === 1) {
            n = AF.page1(ctx, s);
            if (n === null) { return null; }
            if (n.lang !== AF.langue) {
                AF.langue = n.lang;
                PT.setLangue(n.lang);
                s = n;
                continue;
            }
            s = n;
            page = retour ? 4 : 2;
        } else if (page === 2) {
            n = AF.page2(ctx, s);
            if (n === null) { return null; }
            s = n;
            page = retour ? 4 : 3;
        } else if (page === 3) {
            n = AF.page3(ctx, s);
            if (n === null) { return null; }
            s = n;
            page = 4;
        }
        if (page === 4) {
            /* After an error, only the page that holds the wrong entry is shown again
               (the other pages keep their entries), then everything is checked again. */
            v = AF.valider(s, ctx);
            if (v.erreur) {
                AF.alert(v.erreur);
                page = v.page;
                retour = true;
                continue;
            }
            return v.rep;
        }
    }
};


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 4: the CAD drawing                         */
/*  Same order of operations as the Illustrator version. Everything is   */
/*  built directly at the final scale (the core computes at 1:1 in       */
/*  points; the group is reduced about the centre of its extents).       */
/* ===================================================================== */

/* ---- what is selected: the sherd (one open curve) and, optionally, a marker object ---- */
AF.lireContexte = function (ctx) {
    var doc = ctx.doc, nodes = AF.selection(doc), lus = [], i, b, marq = null, sherd = null, errs = [];
    if (nodes.length === 0) { throw new Error(PT.t("a.select_first")); }
    if (nodes.length > 2) { throw new Error(PT.t("a.one_node")); }
    for (i = 0; i < nodes.length; i++) {
        try {
            if (!AF.estCourbe(nodes[i])) { throw new Error(PT.t("a.one_node")); }
            lus.push({node: nodes[i], segs: AF.lireCourbe(nodes[i])});
        } catch (e) { errs.push(e); }
    }
    if (lus.length === 0) { throw errs[0]; }
    if (lus.length === 2) { lus.sort(function (a, b2) { return b2.segs.length - a.segs.length; }); }
    sherd = lus[0];
    if (nodes.length === 2) {
        marq = (nodes[0] === sherd.node) ? nodes[1] : nodes[0];
        if (marq === sherd.node) { marq = nodes[1]; }
    }
    ctx.node = sherd.node;
    ctx.segs = sherd.segs;
    ctx.boiteTesson = AF.boite(sherd.node, true);          // kept: the original sherd is deleted once the drawing exists
    ctx.parent = AF.parent(sherd.node);
    ctx.anchorX = null;
    if (marq !== null) {
        b = AF.boite(marq, true);
        ctx.anchorX = (b.L + b.R) / 2;
        ctx.marker = marq;
    }
    if (ctx.parent === undefined || ctx.parent === null) { throw new Error(PT.t("a.missing_api", "parent")); }
};

/* ---- scaling the whole drawing about the centre of its extents ---- */
AF.etendue = function (listeSegs, rects, points) {
    var e = {x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity}, i, ex, ey;
    function ajoute(x, y) {
        if (x < e.x0) { e.x0 = x; }
        if (x > e.x1) { e.x1 = x; }
        if (y < e.y0) { e.y0 = y; }
        if (y > e.y1) { e.y1 = y; }
    }
    for (i = 0; i < listeSegs.length; i++) {
        ex = PT.pathExtent(listeSegs[i], 0);
        ey = PT.pathExtent(listeSegs[i], 1);
        ajoute(ex.min, ey.min);
        ajoute(ex.max, ey.max);
    }
    for (i = 0; i < rects.length; i++) { ajoute(rects[i].x0, rects[i].y0); ajoute(rects[i].x1, rects[i].y1); }
    for (i = 0; i < points.length; i++) { ajoute(points[i][0], points[i][1]); }
    return e;
};
AF.reducteur = function (c, n) {
    var f = function (p) { return [c[0] + (p[0] - c[0]) / n, c[1] + (p[1] - c[1]) / n]; };
    f.segs = function (segs) {
        var out = [], i, j, q;
        for (i = 0; i < segs.length; i++) {
            q = [];
            for (j = 0; j < 4; j++) { q.push(f(segs[i][j])); }
            out.push(q);
        }
        return out;
    };
    return f;
};

/* ---- writing one element ---- */
// open or closed line (stroke only)
AF.trait = function (doc, parent, segs, ferme, nom, rgb, largeur) {
    var def = AF.defCourbe(AF.courbePoints(PT.segsToPoints(segs), ferme ? "straight" : "open"), null, rgb || AF.NOIR, (largeur === undefined) ? PT.EPAISSEUR_TRAIT : largeur, nom);
    return AF.inserer(doc, parent, [def])[0];
};
// closed filled shape without stroke
AF.rempli = function (doc, parent, segs, rgb, nom) {
    var def = AF.defCourbe(AF.courbePoints(PT.segsToPoints(segs), "straight"), rgb, null, PT.EPAISSEUR_TRAIT, nom);
    return AF.inserer(doc, parent, [def])[0];
};
AF.coins = function (x0, x1, yHaut, yBas) {
    return [{a: [x0, yHaut], l: [x0, yHaut], r: [x0, yHaut]}, {a: [x1, yHaut], l: [x1, yHaut], r: [x1, yHaut]},
            {a: [x1, yBas], l: [x1, yBas], r: [x1, yBas]}, {a: [x0, yBas], l: [x0, yBas], r: [x0, yBas]}];
};
AF.rectBlanc = function (doc, parent, x0, x1, yHaut, yBas, nom) {
    var def = AF.defCourbe(AF.courbePoints(AF.coins(x0, x1, yHaut, yBas), "straight"), AF.BLANC, AF.BLANC, PT.INTERRUPTION_CONTOUR, nom);
    return AF.inserer(doc, parent, [def])[0];
};
AF.assetPts = function (asset, xDroite, yCentre, dirBas) {
    var segs = PT.assetSegs(asset), n = segs.length, bx = PT.pathExtent(segs, 0), by = PT.pathExtent(segs, 1), cy = (by.min + by.max) / 2, pts = [], i, prev;
    function X(x) { return xDroite - (bx.max - x); }
    function Y(y) { return yCentre + dirBas * (y - cy); }
    for (i = 0; i < n; i++) {
        prev = segs[(i + n - 1) % n];
        pts.push({a: [X(segs[i][0][0]), Y(segs[i][0][1])], l: [X(prev[2][0]), Y(prev[2][1])], r: [X(segs[i][1][0]), Y(segs[i][1][1])]});
    }
    return pts;
};
AF.ecrireAsset = function (doc, parent, asset, xDroite, yCentre, dirBas, nom) {
    var def = AF.defCourbe(AF.courbePoints(AF.assetPts(asset, xDroite, yCentre, dirBas), "curve"), AF.NOIR_ASSET, null, PT.EPAISSEUR_TRAIT, nom);
    return AF.inserer(doc, parent, [def])[0];
};

/* ---- labels ---- */
AF.styleEtiquette = function () {
    return {taille: PT.ETIQUETTE_TAILLE, rgb: AF.GRIS_ETIQ, centre: true, famille: "Myriad Pro", gras: false, italique: false};
};
// ID label under a drawing: centred on the axis, 8 pt below the bottom of the axis
// (Illustrator: baseline shift of -8 pt, i.e. the BASELINE is 8 pt below the axis; here the box bottom is placed one descender
// - about 24 % of the text size - below that baseline)
AF.etiquette = function (doc, parent, texte, ax, ay, avert) {
    return AF.placerTexte(doc, parent, texte, ax, ay + PT.ETIQUETTE_DECALAGE - 0.24 * PT.ETIQUETTE_TAILLE, AF.styleEtiquette(), PT.t("n.label_id"), avert);
};
// label of a black section: left-aligned, bottom-left corner of its box at (bx, by), turned by 45 degrees about that corner
AF.etiquetteInclinee = function (doc, parent, texte, bx, by, avert) {
    var st = AF.styleEtiquette(), node, p;
    st.centre = false;
    node = AF.placerTexte(doc, parent, texte, bx, by, st, PT.t("n.label_tilted"), avert);
    p = AF.xy([bx, by]);
    try {
        AF.pivoter(doc, node, PT.ETIQ_INCL_ANGLE, p.x, p.y);
    } catch (e) {
        avert.push(PT.t("a.tilt_fail", e.message));
    }
    return node;
};

/* ---- the CAD drawing ---- */
AF.dessiner = function (ctx, rep, calc, geo, nomId, cible, avert, etat) {
    var doc = ctx.doc, segs = ctx.segs, n = (rep.echelle > 1) ? rep.echelle : 1, els = calc.elements, i, el, listeSegs = [segs], rects = [], c, f, groupe, ext;
    var sC, ys, axeX, hautY, basY, asset, ycentre, dirBas = -1, rgbFond;
    for (i = 0; i < els.length; i++) { listeSegs.push(els[i].segs); }
    if (geo) { rects.push({x0: geo.x0, x1: geo.x1, y0: geo.yBas, y1: geo.yHaut}); }
    ext = AF.etendue(listeSegs, rects, [[calc.xc, calc.T], [calc.xc, calc.Bt]]);
    c = [(ext.x0 + ext.x1) / 2, (ext.y0 + ext.y1) / 2];
    f = AF.reducteur(c, n);
    sC = f.segs(segs);

    groupe = AF.conteneur(doc, cible, nomId);
    etat.groupe = groupe;
    // back to front: surface treatment zones, coloured copy, lines and profiles, white rectangle, sherd, finish symbol, label
    for (i = 0; i < els.length; i++) {
        el = els[i];
        if (PT.estZone(el.nom)) { AF.step(el.nom, function () { AF.trait(doc, groupe, f.segs(el.segs), el.ferme === true, el.nom); }); }
    }
    if ((rep.fond || rep.panse) && rep.couleurFond) {
        AF.step(PT.t(rep.panse ? "n.fill_panse" : "n.fill_base"), function () {
            AF.rempli(doc, groupe, sC, rep.couleurFond, PT.t(rep.panse ? "n.fill_panse" : "n.fill_base"));
        });
    }
    for (i = 0; i < els.length; i++) {
        el = els[i];
        if (!PT.estZone(el.nom)) { AF.step(el.nom, function () { AF.trait(doc, groupe, f.segs(el.segs), el.ferme === true, el.nom); }); }
    }
    if (geo) {
        AF.step(PT.t("n.interruption"), function () {
            var a = f([geo.x0, geo.yHaut]), b = f([geo.x1, geo.yBas]);
            AF.rectBlanc(doc, groupe, a[0], b[0], a[1], b[1], PT.t("n.interruption"));
        });
    }
    AF.step(PT.t("n.sherd"), function () { AF.trait(doc, groupe, sC, false, PT.t("n.sherd")); });

    // position of the axis and of the top / bottom of the reduced drawing
    axeX = f([calc.xc, calc.T])[0];
    hautY = f([calc.xc, calc.T])[1];
    basY = f([calc.xc, calc.Bt])[1];
    if (rep.finition !== "tournee") {
        asset = (rep.finition === "non") ? PT.ASSET_NT : PT.ASSET_FT;
        ycentre = hautY + dirBas * Math.min(PT.SYMBOLE_CENTRE, Math.abs(hautY - basY) / 2);
        AF.step(PT.t(rep.finition === "non" ? "n.finish_non" : "n.finish_fini"), function () {
            AF.ecrireAsset(doc, groupe, asset, axeX, ycentre, dirBas, PT.t(rep.finition === "non" ? "n.finish_non" : "n.finish_fini"));
        });
    }
    if (rep.etiquette !== "") {
        AF.step(PT.t("n.label_id"), function () { AF.etiquette(doc, groupe, rep.etiquette, axeX, basY, avert); });
    }
    return groupe;
};

/* ---- undo what a failed run created ---- */
AF.annuler = function (doc, etat) {
    var i;
    for (i = etat.extras.length - 1; i >= 0; i--) { try { AF.supprimer(doc, etat.extras[i]); } catch (e1) {} }
    if (etat.groupe) { try { AF.supprimer(doc, etat.groupe); } catch (e2) {} }
    for (i = etat.journal.length - 1; i >= 0; i--) { try { AF.supprimer(doc, etat.journal[i]); } catch (e3) {} }
    for (i = etat.plans.length - 1; i >= 0; i--) { try { AF.supprimer(doc, etat.plans[i]); } catch (e4) {} }
};

AF.executer = function (ctx, rep) {
    var doc = ctx.doc, segs = ctx.segs, n = (rep.echelle > 1) ? rep.echelle : 1, sEx = rep.echelleActuelle / n, calc = null, geo = null, opts, rayon;
    var nomId, cible = null, avert = [], etat = {groupe: null, extras: [], journal: [], plans: []};
    if (rep.dao || rep.elevation.actif) {
        // (without a CAD drawing the sherd may already be reduced: the radius is then expressed at ITS scale)
        rayon = (rep.diametreCm / 2) * PT.PT_PAR_CM * PT.ECHELLE / rep.echelleActuelle;
        opts = {rayon: rayon, ancreX: PT.ancreDepart(segs, rep, {anchorX: ctx.anchorX}), exterieur: rep.exterieur, interieur: rep.interieur, offExt: rep.offExt, offInt: rep.offInt};
        calc = rep.complet ? PT.computeComplet(segs, opts) : (rep.panse ? PT.computePanse(segs, opts) : (rep.fond ? PT.computeFond(segs, opts) : PT.compute(segs, opts)));
    }
    if (rep.dao && rep.incertain) { geo = PT.geomRect(calc, n, rep.finition !== "tournee"); }
    nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.default_group", rep.diametreCm, rep.echelle);
    try {
        if (rep.noms.length > 0) {
            cible = AF.chaine(doc, ctx.parent, rep.noms, etat.journal);
        } else {
            cible = ctx.parent;
        }
        if (rep.dao) {
            AF.dessiner(ctx, rep, calc, geo, nomId, cible, avert, etat);
        }
        if (rep.section.actif || rep.elevation.actif) {
            AF.ajouterExtras(ctx, rep, calc, sEx, avert, etat);
        }
        // the drawn copy replaces the original sherd: deleted only now, so that an error above leaves the sherd untouched
        if (rep.dao) {
            AF.step(PT.t("n.sherd"), function () { AF.supprimer(doc, ctx.node); });
        }
    } catch (e) {
        AF.annuler(doc, etat);
        throw e;
    }
    if (avert.length > 0) { AF.alert(avert.join("\n")); }
};

AF.main = function () {
    var ctx = {}, rep, msg, lu = false;
    try {
        PT.setLangue(AF.langueInitiale());
        AF.langue = PT.langue;
        ctx.doc = AF.docCourant();
        AF.k = AF.dpiDoc(ctx.doc) / 72;
        AF.diagLecture = "";
        AF.lireContexte(ctx);
        lu = true;
        rep = AF.demander(ctx);
        if (rep === null) { return; }
        AF.executer(ctx, rep);
    } catch (e) {
        msg = (e && e.message) ? e.message : String(e);
        if (lu && AF.diagLecture !== "") { msg += "\n\n" + PT.t("a.diag", AF.diagLecture); }
        AF.alert(msg);
    }
};


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 5: black sections, elevations, plates       */
/*  A plate = artboards "Section" / "Section 2"... (A4). In Affinity a    */
/*  node has ONE parent: the items of a plate live INSIDE its artboard,   */
/*  in containers structure > SU. Sorting by TYPE > TYPOLOGY, titles,     */
/*  rules and alignment lines are the same as in the Illustrator version. */
/* ===================================================================== */

AF.addTexts({
    "a.move_fail": "Some items could not be moved into the artboard where they now belong (they are correctly placed on the sheet, but still inside their previous artboard).",
    "a.title_font": "The font Arial could not be applied to the titles of the plate; the default font was used."
}, {
    "a.move_fail": "Certains \u00e9l\u00e9ments n'ont pas pu \u00eatre d\u00e9plac\u00e9s dans le plan de travail o\u00f9 ils se trouvent d\u00e9sormais (ils sont bien plac\u00e9s sur la planche, mais restent dans leur ancien plan de travail).",
    "a.title_font": "La police Arial n'a pas pu \u00eatre appliqu\u00e9e aux titres de la planche ; la police par d\u00e9faut a \u00e9t\u00e9 utilis\u00e9e."
});

/* ---- tag of a plate item: an invisible child named like the note of the Illustrator version ---- */
AF.marquerItem = function (doc, g, tagBase, type, typo) {
    var pseudo = {note: tagBase}, b = AF.boite(g, true), pts;
    PT.marquer(pseudo, type, typo);
    pts = [{a: [b.L, b.T], l: [b.L, b.T], r: [b.L, b.T]}, {a: [b.L + 0.2, b.T], l: [b.L + 0.2, b.T], r: [b.L + 0.2, b.T]}];
    AF.inserer(doc, g, [AF.defCourbe(AF.courbePoints(pts, "open"), null, null, 0, pseudo.note)]);
};
AF.infoItem = function (node) {
    var kids = AF.enfants(node), i, nm;
    for (i = 0; i < kids.length; i++) {
        nm = AF.nom(kids[i]);
        if (nm.indexOf(PT.TAG_SECTION) === 0 || nm.indexOf(PT.TAG_ELEVATION) === 0) { return PT.infoNote({note: nm}); }
    }
    return PT.infoNote({note: ""});
};
// size of a plate item and position of its alignment line (same rule as PT.mesureGroupe)
AF.mesureItem = function (g, info) {
    var gb = AF.boite(g, true), kids = AF.enfants(g), ligne = null, sil = null, i, nm, pb, hS = gb.T, bS = gb.B;
    for (i = 0; i < kids.length; i++) {
        nm = AF.nom(kids[i]);
        if (PT.estNom(nm, "n.blackshape")) { ligne = AF.boite(kids[i], true).T; break; }
        if (PT.estNom(nm, "n.silhouette") && sil === null) { sil = kids[i]; }
    }
    if (ligne === null) {
        if (sil !== null) { pb = AF.boite(sil, true); hS = pb.T; bS = pb.B; }
        ligne = info.bas ? bS : hS;
    }
    return {w: gb.R - gb.L, up: gb.T - ligne, down: ligne - gb.B};
};

/* ---- black section and elevation (built directly at the plate scale s) ---- */
AF.sectionNoire = function (doc, parent, segs, s, texte, nomGroupe, xo, yo, avert) {
    var g = AF.conteneur(doc, parent, nomGroupe), ex = PT.pathExtent(segs, 0), ey = PT.pathExtent(segs, 1), placed, hx;
    try {
        placed = PT.placer(segs, s, ex.min, ey.max, xo, yo);
        AF.rempli(doc, g, placed, AF.NOIR_ASSET, PT.NOM_FORME);
        if (texte !== "") {
            hx = PT.pointHaut(segs)[0];
            AF.etiquetteInclinee(doc, g, texte, xo + (hx - ex.min) * s, yo + PT.ETIQ_INCL_ECART, avert);
        }
    } catch (e) {
        try { AF.supprimer(doc, g); } catch (e2) {}
        throw e;
    }
    return g;
};
AF.elevationGroupe = function (doc, parent, calc, s, xo, yo, nomGroupe, texte, avert) {
    var segs = PT.segsElevation(calc), g = AF.conteneur(doc, parent, nomGroupe), ex = PT.pathExtent(segs, 0), ey = PT.pathExtent(segs, 1), placed;
    try {
        placed = PT.placer(segs, s, ex.min, ey.max, xo, yo);
        AF.trait(doc, g, placed, calc.complet === true || calc.panse === true, PT.NOM_SILHOUETTE);
        if (texte !== "") {
            AF.etiquette(doc, g, texte, xo + (calc.xc - ex.min) * s, yo - (ey.max - ey.min) * s, avert);
        }
    } catch (e) {
        try { AF.supprimer(doc, g); } catch (e2) {}
        throw e;
    }
    return g;
};

/* ---- geometry of the plates (canonical points) ---- */
// origin (top-left corner of artboard 0) of the "Section" plate: the existing one, otherwise far to the right of everything
AF.origine = function (ctx) {
    var doc = ctx.doc, ex = AF.plansDe(doc, PT.NOM_SECTION), tous, i, r, maxR = -Infinity, t0 = null;
    if (ex.length > 0) {
        r = PT.rectNumero(ex[0].rect, ex[0].k, 0);
        return {L: r.L, T: r.T};
    }
    tous = AF.tousPlans(doc);
    for (i = 0; i < tous.length; i++) {
        if (PT.estPlan(tous[i].nom)) { continue; }
        if (tous[i].rect.R > maxR) { maxR = tous[i].rect.R; }
        if (t0 === null) { t0 = tous[i].rect.T; }
    }
    if (t0 === null) {
        maxR = ctx.boiteTesson.R;
        t0 = ctx.boiteTesson.T;
    }
    return {L: maxR + PT.PLAN_DISTANCE, T: t0};
};
AF.rectInitial = function (ctx, elevation) {
    var o = AF.origine(ctx), T = elevation ? o.T - (PT.PLAN_RANGEES_RESERVEES * (PT.PLAN_HAUTEUR + PT.PLAN_ECART) + PT.PLAN_ECART_BANDE) : o.T;
    return {L: o.L, R: o.L + PT.PLAN_LARGEUR, T: T, B: T - PT.PLAN_HAUTEUR};
};

/* ---- reading a plate ---- */
// every item of this kind found inside the artboards of the plate (containers structure > SU are crossed)
AF.collecter = function (doc, plans, genre) {
    var liste = [], ordre = 0, j;
    function parcours(node, jPlan, chemin) {
        var kids = AF.enfants(node), i, k, inf, nm;
        for (i = 0; i < kids.length; i++) {
            k = kids[i];
            nm = AF.nom(k);
            if (PT.estAuto(nm)) { continue; }
            inf = AF.infoItem(k);
            if (inf.genre === genre) {
                liste.push({node: k, type: inf.type, typo: inf.typo, stamp: inf.stamp, ordre: ordre++, plan: jPlan, chemin: chemin.slice(0), info: inf});
            } else if (inf.genre === "" && AF.enfants(k).length > 0) {
                chemin.push(nm);
                parcours(k, jPlan, chemin);
                chemin.pop();
            }
        }
    }
    for (j = 0; j < plans.length; j++) { parcours(plans[j].node, j, []); }
    return liste;
};
AF.lirePlan = function (doc, nomBase, plans) {
    var genre = (nomBase === PT.NOM_ELEVATION) ? "elevation" : "section", liste = AF.collecter(doc, plans, genre), types = [], k, t, r, i;
    function chercher(tab, nom) {
        var j;
        for (j = 0; j < tab.length; j++) { if (PT.cle(tab[j].nom) === PT.cle(nom)) { return tab[j]; } }
        return null;
    }
    liste.sort(function (a, b) { return (a.stamp !== b.stamp) ? ((a.stamp < b.stamp) ? -1 : 1) : (a.ordre - b.ordre); });
    for (k = 0; k < liste.length; k++) {
        t = chercher(types, liste[k].type);
        if (t === null) { t = {nom: liste[k].type, rangees: []}; types.push(t); }
        r = chercher(t.rangees, liste[k].typo);
        if (r === null) { r = {nom: liste[k].typo, groupes: [], items: [], plans: [], chemins: []}; t.rangees.push(r); }
        r.groupes.push(liste[k].node);
        r.items.push(AF.mesureItem(liste[k].node, liste[k].info));
        r.plans.push(liste[k].plan);
        r.chemins.push(liste[k].chemin);
    }
    for (i = 0; i < types.length; i++) { types[i].rangees.sort(function (a, b) { return PT.compareTypologies(a.nom, b.nom); }); }
    types.sort(function (a, b) { return PT.compareTypes(a.nom, b.nom); });
    return types;
};

/* ---- decorations (redrawn at each arrangement) ---- */
AF.nettoyerDecors = function (doc, nomBase, plans) {
    var pres = [], alias = PT.alias(nomBase), k, j, kids, i, nm, m;
    for (k = 0; k < alias.length; k++) { pres.push(PT.AUTO + alias[k] + " - "); }
    for (j = 0; j < plans.length; j++) {
        kids = AF.enfants(plans[j].node);
        for (i = 0; i < kids.length; i++) {
            nm = AF.nom(kids[i]);
            for (m = 0; m < pres.length; m++) {
                if (nm.indexOf(pres[m]) === 0) { try { AF.supprimer(doc, kids[i]); } catch (e) {} break; }
            }
        }
    }
};
AF.teinte = function (rgb, k) {
    return [Math.round(255 - (255 - rgb[0]) * k / 100), Math.round(255 - (255 - rgb[1]) * k / 100), Math.round(255 - (255 - rgb[2]) * k / 100)];
};
AF.dessinerDecors = function (doc, types, res, plans, avert, nomBase) {
    var pre = PT.AUTO + nomBase + " - ", conteneurs = {}, i, d, t, r, st;
    function cont(j) {
        if (conteneurs[j] === undefined) { conteneurs[j] = AF.conteneur(doc, plans[j].node, pre + plans[j].nom); }
        return conteneurs[j];
    }
    function filet(j, x0, x1, y, rgb, nom) {
        var segs = [[[x0, y], [x0, y], [x1, y], [x1, y]]];
        AF.trait(doc, cont(j), segs, false, nom, rgb, PT.EPAISSEUR_TRAIT);
    }
    function texte(j, txt, x, yBas, taille, rgb, gras, nom) {
        st = {taille: taille, rgb: rgb, centre: false, famille: "Arial", gras: gras, italique: gras};
        AF.placerTexte(doc, cont(j), txt, x, yBas, st, nom, avert);
    }
    for (i = 0; i < res.lignes.length; i++) {
        d = res.lignes[i];
        filet(d.plan, d.x0 - 2, d.x1 + 4, d.y, AF.teinte([167, 169, 172], 40), pre + PT.t("n.align_line"));
    }
    for (i = 0; i < res.titres.length; i++) {
        d = res.titres[i];
        t = types[d.ti];
        texte(d.plan, t.nom, d.x, d.yHaut - 0.72 * PT.TITRE_TYPE_TAILLE, PT.TITRE_TYPE_TAILLE, [35, 31, 32], true, pre + PT.t("n.type_title"));
        filet(d.plan, d.x, d.xFin, d.yHaut - PT.TITRE_TYPE_TAILLE - 6, AF.teinte([88, 89, 91], 80), pre + PT.t("n.type_rule"));
    }
    for (i = 0; i < res.libelles.length; i++) {
        d = res.libelles[i];
        texte(d.plan, d.nom, d.x, d.yHaut - 0.72 * PT.TITRE_TYPO_TAILLE, PT.TITRE_TYPO_TAILLE, AF.teinte([88, 89, 91], 80), false, pre + PT.t("n.typo_name"));
    }
};

/* ---- placing the items (and moving them to the artboard they now belong to) ---- */
AF.appliquerPlacements = function (doc, types, res, plans, avert) {
    var i, p, r, g, m, b, cible, ko = false;
    for (i = 0; i < res.items.length; i++) {
        p = res.items[i];
        r = types[p.ti].rangees[p.ri];
        g = r.groupes[p.ii];
        m = r.items[p.ii];
        if (r.plans[p.ii] !== p.plan) {
            try {
                cible = AF.chaine(doc, plans[p.plan].node, r.chemins[p.ii], null);
                if (!AF.reparenter(doc, g, cible)) { ko = true; }
            } catch (e) { ko = true; }
        }
        b = AF.boite(g, true);
        AF.deplacerPt(doc, g, p.x - b.L, (p.yLigne + m.up) - b.T);
    }
    if (ko) { avert.push(PT.t("a.move_fail")); }
};

/* ---- arranging a plate ---- */
AF.ranger = function (ctx, nomBase, avert, etat) {
    var doc = ctx.doc, elevation = (nomBase === PT.NOM_ELEVATION), exist = AF.plansDe(doc, nomBase), plans = exist.slice(0), types, r0, kRef, k0, rectPlan, res, i, nom, node, noms = [];
    types = AF.lirePlan(doc, nomBase, plans);
    r0 = (exist.length > 0) ? exist[0].rect : AF.rectInitial(ctx, elevation);
    kRef = (exist.length > 0) ? exist[0].k : 0;
    k0 = (exist.length > 0) ? exist[exist.length - 1].k + 1 : 0;
    rectPlan = function (j) {
        if (j < exist.length) { return exist[j].rect; }
        return PT.rectNumero(r0, kRef, k0 + (j - exist.length));
    };
    res = PT.planifier(types, rectPlan);
    if (!elevation && res.nbPlans > PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES) {
        throw new Error(PT.t("m.plate_full", PT.guil(nomBase), PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES, PT.guil(PT.NOM_ELEVATION)));
    }
    for (i = exist.length; i < res.nbPlans; i++) {
        nom = PT.nomPlan(nomBase, k0 + (i - exist.length));
        node = AF.step(PT.guil(nom), function () { return AF.creerPlan(doc, rectPlan(i), nom); });
        etat.plans.push(node);
        plans.push({k: k0 + (i - exist.length), node: node, nom: nom, rect: rectPlan(i)});
        noms.push(nom);
    }
    AF.nettoyerDecors(doc, nomBase, plans);
    AF.appliquerPlacements(doc, types, res, plans, avert);
    AF.dessinerDecors(doc, types, res, plans, avert, nomBase);
    if (noms.length > 0) { avert.push(PT.t("m.artboard_created", PT.guilListe(noms))); }
};

/* ---- the extras requested in the window ---- */
AF.ajouterExtras = function (ctx, rep, calc, s, avert, etat) {
    var doc = ctx.doc, jobs = [], k, job, plans, r0, xo, yo, g, nomId, noms, cible, tag, prem;
    if (rep.section.actif) { jobs.push({ele: false, base: PT.NOM_SECTION, opt: rep.section}); }
    if (rep.elevation.actif) { jobs.push({ele: true, base: PT.NOM_ELEVATION, opt: rep.elevation}); }
    for (k = 0; k < jobs.length; k++) {
        job = jobs[k];
        plans = AF.plansDe(doc, job.base);
        if (plans.length === 0) {
            r0 = AF.rectInitial(ctx, job.ele);
            prem = AF.creerPlan(doc, r0, PT.nomPlan(job.base, 0));
            etat.plans.push(prem);
            plans = AF.plansDe(doc, job.base);
            avert.push(PT.t("m.artboard_created", PT.guilListe([PT.nomPlan(job.base, 0)])));
        }
        r0 = PT.rectNumero(plans[0].rect, plans[0].k, 0);
        xo = r0.L + PT.PLAN_MARGE + PT.COL_LIBELLE;
        yo = r0.T - PT.PLAN_MARGE;
        noms = (rep.noms.length > 0) ? rep.noms : [PT.NOM_SANS_STRUCTURE];
        cible = AF.chaine(doc, plans[0].node, noms, etat.journal);
        if (job.ele) {
            nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.silhouette");
            g = AF.elevationGroupe(doc, cible, calc, s, xo, yo, nomId, rep.etiquette, avert);
            tag = PT.TAG_ELEVATION + (calc.fond ? ":bas" : ":haut");
        } else {
            nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.blackshape");
            g = AF.sectionNoire(doc, cible, ctx.segs, s, rep.etiquette, nomId, xo, yo, avert);
            tag = PT.TAG_SECTION;
        }
        etat.extras.push(g);
        AF.marquerItem(doc, g, tag, job.opt.indetermine ? PT.NOM_INDETERMINE : PT.trim(job.opt.type), PT.trim(job.opt.typologie));
        AF.ranger(ctx, job.base, avert, etat);
    }
};


/* ===================================================================== */
/*  AFFINITY ADAPTER  -  part 9: entry point                              */
/*  (a single top-level call; there is no top-level function named main)  */
/* ===================================================================== */
AF.main();

