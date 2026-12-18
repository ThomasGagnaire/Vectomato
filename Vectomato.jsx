//@target illustrator
//@targetengine "vectomato"
/*
  Vectomato.jsx  -  Adobe Illustrator (ExtendScript)          (c) Thomas Gagnaire, 2026
  Archaeological pottery drawing tool: sherd profile (RIM, BASE, COMPLETE PROFILE or BODY SHERD), and plates
  of black sections / elevations.
  Latest version: https://github.com/ThomasGagnaire/Vectomato
  Languages: English and French. The language follows the system the first time; the FR / EN buttons at the bottom
  right of the dialog change it at any time. Names created by the script (layers,
  artboards, paths) follow the language in use; names written in the other language are recognised.

  It automatically reproduces the manual procedure (PDF J.pdf for rims, screenshots for bases).
  The curves are computed directly (no Shape Builder, no manual copying): the Bezier segments of
  the sherd are kept identical.

  ============ 1. CAD DRAWING ("CAD drawing" tab of the dialog) ============
  The result is created in A SINGLE GROUP (like Ctrl+G) that also contains the original sherd (renamed
  "section"). The group is named after the label. It is placed in the STRUCTURE layer (e.g. 736) >
  SU sublayer (e.g. 736.1); with no structure, it stays in the sherd's layer. Inside, each shape remains
  a SEPARATE path (double-click the group to edit them one by one). The whole is then SCALED DOWN to
  1/4 scale (dialog field; 1 = no reduction), then ALL strokes are set to 0.5 pt (except the 1 pt white stroke
  of the "uncertain diameter" rectangle). The surface treatment zones are at the very BOTTOM of the group's
  stacking order. What is added AFTER the reduction (finish symbol, label) keeps its actual size.

  ---- RIM (sherd drawn "lip at top, outer face on the left", ONE open path) ----
    - Inner top line                     (open, from the inner tip + a small gap, to the axis: does not touch the sherd)
    - Inner surface treatment            (CLOSED, no fill)           if the checkbox is checked
    - Outer surface treatment            (CLOSED, no fill)           if the checkbox is checked
    - Outer profile + top line           (open, ONE single path: mirrored original curve + outer top
                                          line; NEVER a bottom line)
    - Axis                               (open, top -> bottom)       ALWAYS created (even with a surface treatment)
    The offset of the treatments toward the center is expressed in sherd widths, with a floor
    (PT.ECH_MIN_*): a small diameter no longer causes an error, and the treatment is never more central
    than on the PDF.
    CONVENTION: sherd drawn with the lip at the top, OUTER face on the LEFT, INNER face on the RIGHT. The script does not
    guess the shape of the vessel: it compares the position of the two faces at equal height below the lip and takes
    the LEFT one as the outer face. An inward-curving rim (bowl), flared, hooked or S-shaped profile therefore changes
    nothing; only the direction of the path (top to bottom or bottom to top) is irrelevant. Resulting drawing: INNER
    face (section) to the left of the axis, mirrored OUTER profile on the right, as on the published plates.
    Limitation: the lip must be the highest point of the sherd (lip not folded back beyond the horizontal).

  ---- BASE (sherd drawn UPRIGHT, as in the screenshots: ONE single OPEN path = inner face, straight
       line at the top, outer face, foot, base; the straight top line is recognized automatically: horizontal
       OR oblique, up to PT.PENTE_HAUT_MAX, provided it forms a corner with the two faces) ----
    - Sherd - colored base               (CLOSED copy of the sherd, filled, with NO stroke, UNDER the sherd;
                                          color = "Base color" field, hex, empty = no copy)
    - the original sherd stays OPEN: 0.5 pt stroke only, no fill, in the foreground
    - Base line (section)                (open: STRAIGHT line at the height of the lowest point, which starts UNDER the sherd
                                          (foot + 0.2 x sherd width, as in the teacher's example) and runs to the axis)
    - Base line + outer profile          (open, ONE single path: from the AXIS to the mirrored foot (straight line), then
                                          mirrored outer profile; it never extends to the left of the median axis;
                                          OUTER view: the underside of the base and its grooves are NOT reproduced.
                                          The foot = last local height minimum of the outer face, within
                                          PT.TOL_PIED x the height of the lowest point)
    - Inner / outer surface treatment    (CLOSED, no fill) if the checkboxes are checked
    - Axis                               ALWAYS created

  ---- COMPLETE PROFILE ("Complete" button: rim + base in ONE single open path, lip at top, foot at bottom) ----
    The top is computed like a rim (top line continuous to the edge of the lip, mirrored outer profile,
    treatment zones), the bottom like a base (OUTER view): the bottom line is ONE horizontal straight line, at the level
    of the foot, which starts under the sherd (foot + 0.2 x width), crosses the axis and joins the mirrored foot, as on
    the reference plates. Elements: "Bottom line (section)", "Bottom line + outer profile + top line"
    (ONE open path: from the axis at the bottom, along the bottom line, the mirrored outer profile, then the top line
    up to the axis), "Inner top line", "Axis", closed treatment zones. Elevation: CLOSED silhouette
    (outer profile, straight bottom line, mirrored profile, top line).

  ---- BODY SHERD ("Body" button: neither rim nor base) ----
    Sherd drawn UPRIGHT like a base: ONE open path = outer face (LEFT), a straight line at the top that JOINS the two
    faces (the person adds it, Object > Path > Join; it can be deleted once the drawing is done), inner face (RIGHT).
    - Sherd - coloured body              (CLOSED copy of the sherd, filled, NO stroke, UNDER the sherd: firing colour etc.;
                                          colour = "Base color" field, empty = no copy). It is a separate object: deleting
                                          the joining line of the sherd afterwards does not change it
    - Outer profile                      (open: the outer face mirrored to the right of the axis; NO top line and NO bottom line)
    - Inner / outer surface treatment    (CLOSED, no fill) if the checkboxes are checked
    - Axis                               (the whole height of the sherd) ALWAYS created
    The finishes, the uncertain diameter and the label work as for the other modes. Elevation: CLOSED silhouette
    (outer face, top line, mirrored face, bottom line). See PT.computePanse.

  ---- OPTIONS ----
    - Uncertain diameter: white rectangle (white fill + white STROKE of 1 pt that hides the top line of
      the section) on the INSIDE, exactly the height of the drawing (it never extends upward: alignments
      remain possible), in front of the lines and zones, behind the sherd; width
      PT.INTERRUPTION_LARGEUR (final pt) or 45% of the available space if that is narrower.
    - Finish: Wheel-thrown = simple bar (axis); Non-wheel-thrown = symbol "Asset 2"; Finished on the wheel = "Asset 1"
      (right edge on the axis, centered PT.SYMBOLE_CENTRE pt below the top line, original size).
    - Label = STRUCTURE.ID (structure 736 + sherd 20 -> "736.20"; no structure: the ID as is). Point text
      Myriad Pro Regular 8 pt, #58595b, ANCHOR POINT at the bottom of the axis, centered justification (paragraph),
      baseline shift -8 pt (character): you can change the size or the text, the label stays centered
      under the axis. Created AFTER the reduction, inside the group; empty = no label. Black sections (tilted
      label) and ELEVATIONS (label centered under the silhouette) carry the same label.
    - Layers: structure (layer) > SU (sublayer). The SU can be entered as "1" or "736.1" (-> layer "736.1").
    - Output scale: 4 = 1/4; 1 = no reduction.
    - Diameter starting point ("Diameter start" in the dialog, no need to run the script again): AUTOMATIC (the HIGHEST
      point for a rim or a complete profile, the LOWEST point for a base, mid-height of the outer face for a body sherd)
      or a point CHOSEN ON THE SHERD: click "Choose...", the window gives way to a small panel, click the anchor point
      with the Direct Selection tool (white arrow of the toolbar: the keyboard shortcut does not work while the panel is
      open), click "Validate": the window comes back with everything you entered. An
      anchor point selected BEFORE running the script is used the same way. The diameter is exact: distance between
      this point and its mirror image.

  ============ 2. PLATES ("Extras" tab) ============
  Black section (closed copy of the sherd, black, no stroke, + label tilted at 45 degrees above the highest
  point, all in ONE group named like the label) and ELEVATION view (outer profile on the left + its mirror image
  on the right, without the section: a single open path, 0.5 pt, + label centered below) are created in
  the SAME layers as the CAD drawing (structure > SU, see above) and arranged on SEPARATE ARTBOARDS.
  Two distinct things:
    - the LAYERS follow the STRUCTURE and the SU (each sherd is in the layer of its structure);
    - the SORTING on the plate follows the TYPE (DI.3, Jt.2...) and the TYPOLOGY (a, b, c...) entered in the dialog.
  Each group carries in its note (Attributes panel) "Vectomato:section" or "Vectomato:elevation", followed by its
  type, its typology and its timestamp: this is what distinguishes it from the CAD drawing (which shares the layer and is
  never moved) and what sorts it, whatever its layer.
    - The "Section" artboard (resp. "Elevation") is created on first use, FAR to the right of everything that exists
      (PT.PLAN_DISTANCE); "Elevation" is in a lower band (same columns). When an artboard is full, the
      next one ("Section 2", "Section 3"...) is created right next to it (PT.PLANS_PAR_RANGEE per row, then a row
      below). The artboards are A4 portrait (PT.PLAN_LARGEUR / PT.PLAN_HAUTEUR); the "Section" plate
      can hold 18 artboards (6 per row, 3 rows), beyond that the script stops with a clear message.
    - AUTOMATIC arrangement at each run: types in natural order (DI.2 before DI.10; "Undetermined" last);
      type title (bold italic + rule); typology name in the left column (the column widens for long names);
      the groups of the same typology aligned by the TOP (section) or by the TOP / the BOTTOM of the silhouette
      (elevation of a rim / of a base) on a thin gray line, in creation order, wrapping to a new line;
      empty typology first; title and name repeated at the top of a new artboard. The titles and lines are drawn
      in a separate layer, named after the plate ("Section" / "Elevation"), and named "[auto] <plate> - ...":
      they are redone at each arrangement. WARNING: moving the groups of these plates by hand is undone
      at the next run.
    - Structure is optional: empty = "No structure" layer for the sections / elevations (the CAD drawing then stays
      in the sherd's layer). If a structure is given, the sherd number (ID) is mandatory. The type is
      mandatory (or the "Undetermined" checkbox).
    - WITHOUT CAD drawing: uncheck "Create the CAD drawing" to generate only the section / elevation from an
      already drawn sherd (drawings made before the tool existed). The sherd is not modified. Enter the current
      scale of the sherd (1 = actual size, 4 = already at 1/4); the elevation requires the diameter.

  USAGE
    - Select the sherd (a single open path, 1:1 scale for the CAD drawing).
    - Optional: with the Direct Selection tool (A), click the anchor point from which the diameter line starts
      (or choose it in the dialog, see above).
    - File > Scripts > Other Script... (Ctrl+F12), choose this file.
    - Fill in the dialog; OK. On error, everything is undone (nothing is left half-created: created layers removed,
      sherd put back in its layer, at its size and with its original stroke).

  The drawing is assumed to be at 1:1 scale (1 cm in the document = 1 cm in reality). For another ratio, change
  PT.ECHELLE below (0.5 for 1:2, etc.).
  Values to adjust if needed: PT.OFF_* / PT.ECH_MIN_* (position of the treatments), PT.VIDE_HAUT / PT.VIDE_FOND
  (gaps), PT.INTERRUPTION_*, PT.SYMBOLE_CENTRE, PT.ETIQUETTE_*, PT.ETIQ_INCL_* (tilted label), PT.PLAN_* /
  PT.COL_LIBELLE / PT.ECART_* / PT.TITRE_* (plates), PT.COULEUR_FOND_DEFAUT.
*/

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
PT.langueSysteme = function () {
    var loc = "";
    try { loc = String($.locale || ""); } catch (e1) { loc = ""; }
    return (loc.substr(0, 2).toLowerCase() === "fr") ? "fr" : "en";
};
PT.lireLangue = function () {
    var l = "";
    if (PT.PREFS_ACTIVES) {
        try { l = String(app.preferences.getStringPreference(PT.LANG_PREF)); } catch (e1) { l = ""; }
    }
    return (l === "fr" || l === "en") ? l : PT.langueSysteme();
};
PT.sauverLangue = function (l) {
    if (!PT.PREFS_ACTIVES) { return; }
    try { app.preferences.setStringPreference(PT.LANG_PREF, l); } catch (e1) {}
};
PT.setLangue(PT.lireLangue());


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
    var consigne = PT.t("m.select_first");
    if (!sel || sel.length === 0 || typeof sel === "string") { throw new Error(consigne); }
    for (i = 0; i < sel.length; i++) { PT.collectPaths(sel[i], ctx); }
    if (ctx.paths.length !== 1 || ctx.autres > 0) {
        throw new Error(PT.t("m.one_path"));
    }
    path = ctx.paths[0];
    if (path.closed) {
        throw new Error(PT.t("m.open_path"));
    }
    if (path.pathPoints.length < 3) { throw new Error(PT.t("m.few_points")); }
    gb = path.geometricBounds;
    info = {path: path, anchorX: (ctx.pointX === undefined ? null : ctx.pointX), yUp: (gb[1] >= gb[3]), sig: PT.signature(path), nbPoints: path.pathPoints.length, gb: gb, tag: null, nomOrigine: null};
    try { info.segs = PT.lireSegments(path, info.yUp ? 1 : -1); } catch (e1) { info.segs = null; }       // (for the preview in the dialog)
    if (info.anchorX === null) { info.anchorX = PT.ancreChoisie(path); }
    return info;
};

// X coordinate of the anchor point chosen with the Direct Selection tool, or null (= automatic start) if the whole
// sherd is selected or if no specific point is.
// Only the points whose ANCHOR is selected count: a neighboring point of which only a handle is
// selected is not a chosen point (this is what made it look like a multiple selection).
// If several anchors are chosen, nothing is blocked: the leftmost one is taken (start of the stroke).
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

// "(anchor points on the sherd: N ; selected: K)": tells the person what the script sees
PT.compteSelection = function (path) {
    var pts, n = 0, k = 0, i, m;
    try {
        m = PathPointSelection.ANCHORPOINT;
        pts = path.pathPoints;
        n = pts.length;
        for (i = 0; i < n; i++) { try { if (pts[i].selected === m) { k++; } } catch (e1) {} }
    } catch (e0) {}
    return PT.t("m.pick_counts", n, k);
};

// Illustrator sherd -> segments in the canonical frame (sy = +1 or -1)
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

// Layer (topmost level) that contains the sherd: the result group is created directly in it,
// and not inside a possible existing group of the sherd.
PT.calqueDe = function (item, doc) {
    var p = item, garde = 0;
    while (p && p.typename !== "Layer" && garde < 100) { p = p.parent; garde++; }
    return (p && p.typename === "Layer") ? p : doc.activeLayer;
};

// Copy of the points (anchors and handles) of a path, to restore it EXACTLY as before in case of an error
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

// "4" or "1/4" -> 4; NaN if invalid
PT.parseEchelle = function (txt) {
    return PT.parseNombre(PT.trim(txt).replace(/^1\s*\/\s*/, ""));
};

// all paths (PathItem) of a group, including those in subgroups
PT.collecteTraits = function (item, liste) {
    var i, tn = item.typename;
    if (tn === "PathItem") {
        try { liste.push({p: item, s: item.stroked}); } catch (e) {}
    } else if (tn === "GroupItem") {
        for (i = 0; i < item.pageItems.length; i++) { PT.collecteTraits(item.pageItems[i], liste); }
    }
};

// Scales the group down to 1/n around its center (nothing if n = 1).
PT.reduire = function (groupe, n) {
    var pct;
    if (!(n > 1)) { return; }
    pct = 100 / n;
    groupe.resize(pct, pct);
};

// Final stroke of all the lines of the group, sherd included. Applied AFTER the reduction, in such a way
// explicit: the result therefore does not depend on Illustrator's "Scale Strokes & Effects" preference.
PT.epaisseur = function (groupe, largeur) {
    var liste = [], i;
    PT.collecteTraits(groupe, liste);
    for (i = 0; i < liste.length; i++) {
        if (liste[i].s) { try { liste[i].p.strokeWidth = largeur; } catch (e) {} }
    }
};

/* ------------------------------------------------------------------ */
/*  Colors, colored copy of the background, white rectangle, symbols, label */
/* ------------------------------------------------------------------ */

// Gray / black in the document color space: rgb = [r, g, b] (0-255), k = CMYK black (0-100)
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

// "939598" or "#939598" -> [r, g, b] ; "" -> "" (no color) ; null if invalid
PT.parseHex = function (txt) {
    var s = PT.trim(txt).replace(/^#/, "");
    if (s === "") { return ""; }
    if (!/^[0-9a-fA-F]{6}$/.test(s)) { return null; }
    return [parseInt(s.substr(0, 2), 16), parseInt(s.substr(2, 2), 16), parseInt(s.substr(4, 2), 16)];
};

// Any color [r, g, b] in the document space (simple conversion to CMYK ; the default gray
// becomes exactly a K50 gray)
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

// CLOSED copy of the sherd, with fill and NO stroke (placed under the open sherd, which has only the stroke)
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

// White rectangle (section break): x0 < x1 ; yHaut / yBas in document coordinates. Filled with white AND
// a white 1 pt stroke (the stroke hides the top line) ; its GEOMETRY does not extend beyond the drawing.
PT.ecrireRect = function (parent, x0, x1, yHaut, yBas, couleur, nom) {
    var p = parent.pathItems.add();
    try {
        p.setEntirePath([[x0, yHaut], [x1, yHaut], [x1, yBas], [x0, yBas]]);
        p.closed = true;
        p.filled = true;
        p.fillColor = couleur;
        p.stroked = true;                       // white stroke (same color): it hides the top line of the section
        p.strokeColor = couleur;
        p.strokeWidth = PT.INTERRUPTION_CONTOUR;
        p.name = nom;
    } catch (e) {
        try { p.remove(); } catch (e2) {}
        throw e;
    }
    return p;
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

// Invisible path (no stroke, no fill) from the top to the bottom of the axis: it undergoes the reduction like
// everything else, which afterwards gives the EXACT position of the axis, of the top and of the bottom of the drawing.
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

// Label font (Myriad Pro Regular), or null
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

// Label style: Myriad Pro Regular 8 pt, gray #58595b (CMYK: K80), no stroke
PT.styleEtiquette = function (tf, doc, avert) {
    var ca = tf.textRange.characterAttributes, police = PT.trouverPolice();
    if (police) {
        ca.textFont = police;
    } else {
        avert.push(PT.t("m.font_myriad"));
    }
    ca.size = PT.ETIQUETTE_TAILLE;
    ca.fillColor = PT.couleurGris(doc, [88, 89, 91], 80);
    try { ca.strokeColor = new NoColor(); } catch (e1) {}
};

// ID label under the drawing ("point" text): ANCHOR POINT on the bottom of the axis (ax, ay), centered justification
// (paragraph) and a baseline shift of -8 pt (character). The placement therefore does not depend on any measurement of the
// text: changing the font size or the content keeps the label centered under the axis.
PT.etiquette = function (parent, texte, doc, ax, ay, avert) {
    var tf = parent.textFrames.pointText([ax, ay]);
    try {
        tf.contents = texte;
        PT.styleEtiquette(tf, doc, avert);
        tf.textRange.paragraphAttributes.justification = Justification.CENTER;
        tf.textRange.characterAttributes.baselineShift = PT.ETIQUETTE_DECALAGE;
        tf.name = PT.t("n.label_id");
    } catch (e) {
        try { tf.remove(); } catch (e2) {}
        throw e;
    }
    return tf;
};

// TILTED label of the black section: same style, left-justified, bottom-left corner of its box at (bx, by),
// rotated 45 degrees around this corner (it rises to the right, as on the plates).
PT.etiquetteInclinee = function (parent, texte, doc, bx, by, avert) {
    var tf = parent.textFrames.pointText([bx, by]), gb, pos, hauteur, rad, gb2, pos2;
    try {
        tf.contents = texte;
        PT.styleEtiquette(tf, doc, avert);
        gb = tf.geometricBounds;                // [left, top, right, bottom] ; "bottom" = visual bottom
        pos = tf.position;
        tf.position = [pos[0] + (bx - gb[0]), pos[1] + (by - gb[3])];
        gb = tf.geometricBounds;
        hauteur = Math.abs(gb[1] - gb[3]);
        try {
            // rotate(angle, changePositions, changeFillPatterns, changeFillGradients, changeStrokePattern, rotateAbout):
            // FOUR booleans, THEN the pivot (a Transformation.* value) ; a fifth boolean in this place causes
            // the error "Illegal argument - argument 6 - Enumerated value expected".
            tf.rotate(PT.ETIQ_INCL_ANGLE, true, true, true, true, Transformation.BOTTOMLEFT);
        } catch (eR) {
            // fallback: rotation around the center, then realignment using the visual box (independent of the pivot):
            // after a rotation by angle a around the bottom-left corner, the visual box has its left edge at
            // bx - height x sin(a) and its bottom edge at by.
            tf.rotate(PT.ETIQ_INCL_ANGLE);
            rad = PT.ETIQ_INCL_ANGLE * Math.PI / 180;
            gb2 = tf.geometricBounds;
            pos2 = tf.position;
            tf.position = [pos2[0] + (bx - hauteur * Math.sin(rad) - gb2[0]), pos2[1] + (by - gb2[3])];
        }
        tf.name = PT.t("n.label_tilted");
    } catch (e) {
        try { tf.remove(); } catch (e2) {}
        throw e;
    }
    return tf;
};

/* ------------------------------------------------------------------ */
/*  Layers and plates: "Section" and "Elevation" artboards                       */
/*                                                                      */
/*  Everything the script creates is in the STRUCTURE layer (e.g.       */
/*  736) > SU sublayer (e.g. 736.1) > one group per sherd.              */
/*  The black sections and elevations are additionally ARRANGED on their*/
/*  own separate artboards (top alignment,                              */
/*  line wrapping, new artboard when the previous one is full).         */
/* ------------------------------------------------------------------ */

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

// Sublayer (or layer, if parent = document) with this name (case-insensitive), or null
PT.calqueEnfant = function (parent, nom) {
    var i, j, cles = PT.cles(PT.alias(nom));
    for (i = 0; i < parent.layers.length; i++) {
        for (j = 0; j < cles.length; j++) {
            if (PT.cle(parent.layers[i].name) === cles[j]) { return parent.layers[i]; }
        }
    }
    return null;
};

// Layer (or sublayer) with this name: the existing one, otherwise a new one (recorded in journal.layers so it can be undone)
PT.calqueOuCree = function (parent, nom, journal) {
    var l = PT.calqueEnfant(parent, nom);
    if (l === null) {
        l = parent.layers.add();
        l.name = nom;
        if (journal) { journal.layers.push(l); }
    }
    return l;
};

// Destination layer: structure layer then SU sublayer (created if they do not exist, recorded in
// journal.layers), made visible and unlocked (etats receives the states needed to restore everything as before)
PT.calqueCible = function (doc, noms, journal, etats) {
    var parent = doc, l = null, i;
    for (i = 0; i < noms.length; i++) {
        l = PT.calqueOuCree(parent, noms[i], journal);
        PT.ouvrir(l, etats);
        parent = l;
    }
    return l;
};

// Makes a layer and its sublayers visible and unlocked (impossible to create or move anything in them
// otherwise) ; etats receives what is needed to restore everything as before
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

/* ---- layout (pure function, no Illustrator) ---- */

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

/* ---- reading / writing layers ---- */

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

// Dimensions of a plate group and position of its alignment line (canonical coordinate frame, y upward):
//   section: top of the black shape (the tilted label extends above) ; elevation: top of the silhouette,
//   or bottom of the silhouette if the note ends with "bas" (a base rests on its ground line) ; the label under
//   the silhouette therefore does not count in the alignment
PT.mesureGroupe = function (g, sy) {
    var gb = g.geometricBounds, haut = Math.max(gb[1] * sy, gb[3] * sy), bas = Math.min(gb[1] * sy, gb[3] * sy);
    var ligne = null, i, p, pb, sil = null, hS, bS;
    for (i = 0; i < g.pageItems.length; i++) {
        p = g.pageItems[i];
        if (PT.estNom(p.name, "n.blackshape")) {
            pb = p.geometricBounds;
            ligne = Math.max(pb[1] * sy, pb[3] * sy);
            break;
        }
        if (PT.estNom(p.name, "n.silhouette") && sil === null) { sil = p; }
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

// Is a group directly in its layer (and not inside another group)?
PT.estDirect = function (g) {
    var t;
    try { t = g.parent.typename; } catch (e) { return true; }
    return (t === undefined || t === "Layer");
};

// Structure of a plate (nomBase = "Section" or "Elevation"): one "type" per TYPE (DI.3, Jt.2... sorted: DI.2 before
// DI.10, "Undetermined" at the end), one "row" per TYPOLOGY (a, b, c... ; no typology first), then the groups
// of this kind in creation order. The groups are read from ALL layers (structure, SU...): it is their note
// (type, typology, timestamp) that sorts them, not their layer. The CAD drawings, which share these layers, are
// ignored. calqueDecors: layer that will receive the titles and lines of the plate.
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

// Does a layer (or one of its sublayers) contain a black section / an elevation?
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

// Deletes the automatic decorations of this plate (titles, rules, alignment lines): they are redrawn at each
// arrangement. They are named "[auto] <plate> - ...": those of the other plate, which may be in the same layers,
// are not touched.
PT.nettoyerDecors = function (doc, nomBase) {
    var pres = [], i, k, alias = PT.alias(nomBase);
    for (k = 0; k < alias.length; k++) { pres.push(PT.AUTO + alias[k] + " - "); }     // decors written in either language
    function purge(l) {
        var a = [], n, j, nm;
        for (n = 0; n < l.pageItems.length; n++) {
            nm = String(l.pageItems[n].name);
            for (j = 0; j < pres.length; j++) {
                if (nm.indexOf(pres[j]) === 0) { a.push(l.pageItems[n]); break; }
            }
        }
        for (n = 0; n < a.length; n++) { try { a[n].remove(); } catch (e) {} }
        for (n = 0; n < l.layers.length; n++) { purge(l.layers[n]); }
    }
    for (i = 0; i < doc.layers.length; i++) { purge(doc.layers[i]); }
};

// Places each group: left edge at x, alignment line at yLigne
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

// Type titles (bold italic + rule), typology names, alignment lines
PT.dessinerDecors = function (doc, types, res, sy, avert, nomBase) {
    var police = PT.policeTitre(), i, d, t, r, ln, pre = PT.AUTO + nomBase + " - ";
    if (police === null && (res.titres.length + res.libelles.length) > 0) {
        avert.push(PT.t("m.font_arial"));
    }
    for (i = 0; i < res.titres.length; i++) {
        d = res.titres[i];
        t = types[d.ti];
        PT.ecrireTitre(t.calque, t.nom, d.x, (d.yHaut - 0.72 * PT.TITRE_TYPE_TAILLE) * sy, PT.TITRE_TYPE_TAILLE, [35, 31, 32], 100, doc, police, pre + PT.t("n.type_title"));
        PT.ecrireFilet(t.calque, d.x, d.xFin, (d.yHaut - PT.TITRE_TYPE_TAILLE - 6) * sy, doc, [88, 89, 91], 80, pre + PT.t("n.type_rule"));
    }
    for (i = 0; i < res.libelles.length; i++) {
        d = res.libelles[i];
        r = types[d.ti].rangees[d.ri];
        PT.ecrireTitre(r.calque, d.nom, d.x, (d.yHaut - 0.72 * PT.TITRE_TYPO_TAILLE) * sy, PT.TITRE_TYPO_TAILLE, [88, 89, 91], 80, doc, police, pre + PT.t("n.typo_name"));
    }
    for (i = 0; i < res.lignes.length; i++) {
        d = res.lignes[i];
        r = types[d.ti].rangees[d.ri];
        ln = PT.ecrireFilet(r.calque, d.x0 - 2, d.x1 + 4, d.y * sy, doc, [167, 169, 172], 40, pre + PT.t("n.align_line"));
        try { ln.zOrder(ZOrderMethod.SENDTOBACK); } catch (e) {}
    }
};

/* ---- artboards ---- */

PT.nomPlan = function (base, k) { return (k === 0) ? base : (base + " " + (k + 1)); };

// Calibration: mapping between artboard coordinates (artboardRect) and those of objects, using a
// temporary artboard fitted to a known rectangle (so without assuming anything about the orientation or the origin).
PT.etalonner = function (doc, sy, hote) {
    var ab, probe, r, conv, XL = 100, XR = 300, yt = 300 * sy, yb = 100 * sy, a0 = doc.artboards[0].artboardRect;
    ab = doc.artboards.add([a0[0], a0[1], a0[2], a0[3]]);      // (rectangle valid whatever the convention: that of the 1st artboard)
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

// artboardRect -> rectangle {L, R, T, B} of the canonical coordinate frame (y upward)
PT.rectCanonique = function (conv, r, sy) {
    var yh = conv.ky * (r[1] - conv.oy) * sy, yb = conv.ky * (r[3] - conv.oy) * sy;
    return {L: r[0] - conv.ox, R: r[2] - conv.ox, T: Math.max(yh, yb), B: Math.min(yh, yb)};
};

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

// Artboards already created for this plate ("Section", "Section 2", ...), sorted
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

// Rectangle of artboard number k, given that artboard number k0 occupies rect0: grid of PT.PLANS_PAR_RANGEE artboards per row,
// the following rows below
PT.rectNumero = function (rect0, k0, k) {
    var w = rect0.R - rect0.L, h = rect0.T - rect0.B, c0 = k0 % PT.PLANS_PAR_RANGEE, r0 = Math.floor(k0 / PT.PLANS_PAR_RANGEE);
    var c = k % PT.PLANS_PAR_RANGEE, r = Math.floor(k / PT.PLANS_PAR_RANGEE), dx = (c - c0) * (w + PT.PLAN_ECART), dy = (r - r0) * (h + PT.PLAN_ECART);
    return {L: rect0.L + dx, R: rect0.R + dx, T: rect0.T - dy, B: rect0.B - dy};
};

// Origin (top-left corner of artboard number 0) of the "Section" plate: the existing one, otherwise far to the right of
// everything that exists (PT.PLAN_DISTANCE), level with the top of the first artboard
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

// Location of the FIRST artboard of a plate. "Elevation": same columns as "Section", but in a band
// further down, after the rows reserved for "Section": nothing ever overlaps.
PT.rectInitial = function (doc, conv, sy, elevation) {
    var o = PT.origineSection(doc, conv, sy), T = elevation ? o.T - (PT.PLAN_RANGEES_RESERVEES * (PT.PLAN_HAUTEUR + PT.PLAN_ECART) + PT.PLAN_ECART_BANDE) : o.T;
    return {L: o.L, R: o.L + PT.PLAN_LARGEUR, T: T, B: T - PT.PLAN_HAUTEUR};
};

PT.rectPlanZero = function (doc, base, conv, sy, elevation) {
    var ex = PT.plansExistants(doc, base, conv, sy);
    return (ex.length > 0) ? ex[0].rect : PT.rectInitial(doc, conv, sy, elevation);
};

// Creates an artboard EXACTLY on rect (canonical coordinate frame): a temporary rectangle is fitted using "Fit
// to Selected Art"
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
        throw new Error(PT.t("m.artboard_fail", PT.guil(nom), e.message));
    }
    try { probe.remove(); } catch (e4) {}
    return ab;
};

// Arranges a plate: reads its structure, computes the layout, creates the missing artboards, moves the
// groups and redraws the decorations.
PT.ranger = function (doc, nomBase, sy, conv, avert, journal, hote, etats) {
    var decors = PT.calqueOuCree(doc, nomBase, journal), types, exist, elevation;
    var r0, kRef, rectPlan, res, i, noms = [], k0, ab, nom;
    PT.ouvrir(decors, etats || []);
    types = PT.lirePlan(doc, nomBase, sy, decors);
    exist = PT.plansExistants(doc, nomBase, conv, sy);
    elevation = (nomBase === PT.NOM_ELEVATION);
    r0 = (exist.length > 0) ? exist[0].rect : PT.rectInitial(doc, conv, sy, elevation);
    kRef = (exist.length > 0) ? exist[0].k : 0;
    k0 = (exist.length > 0) ? exist[exist.length - 1].k + 1 : 0;       // number of the next artboard to create
    rectPlan = function (j) {
        if (j < exist.length) { return exist[j].rect; }
        return PT.rectNumero(r0, kRef, k0 + (j - exist.length));
    };
    res = PT.planifier(types, rectPlan);
    // the "Section" plate occupies PT.PLAN_RANGEES_RESERVEES rows: beyond that, it would overlap the "Elevation" band
    if (!elevation && res.nbPlans > PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES) {
        throw new Error(PT.t("m.plate_full", PT.guil(nomBase), PT.PLANS_PAR_RANGEE * PT.PLAN_RANGEES_RESERVEES, PT.guil(PT.NOM_ELEVATION)));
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
        avert.push(PT.t("m.artboard_created", PT.guilListe(noms)));
    }
};

/* ---- black section and elevation ---- */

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

// BLACK section (as on the plates): GROUP = CLOSED copy of the sherd (its two ends joined by a
// straight line), filled with black, no stroke, + the identifier diagonally above. Scale s ; top-left corner at (xo, yo).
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

// ELEVATION view: GROUP containing the silhouette (a single open path, 0.5 pt stroke) and the ID label (same style
// as under a CAD drawing: centered under the axis, at the bottom of the silhouette), scale s
PT.elevationGroupe = function (parent, calc, s, sy, st, xo, yo, nomGroupe, texte, doc, avert) {
    var g = parent.groupItems.add(), segs = PT.segsElevation(calc), placed, st2, ex = PT.pathExtent(segs, 0), ey = PT.pathExtent(segs, 1);
    try {
        placed = PT.placer(segs, s, ex.min, ey.max, xo, yo);
        st2 = {largeur: PT.EPAISSEUR_TRAIT, couleur: st.couleur, cap: st.cap, join: st.join, miter: st.miter};
        PT.ecrireChemin(g, placed, sy, st2, PT.NOM_SILHOUETTE, calc.complet === true || calc.panse === true);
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

// Adds the requested black sections / elevations in the target layer (structure > SU), on their own separate
// artboard, then arranges the plate (sorted by TYPE and TYPOLOGY, given in the group note). groupes: receives
// the groups created (so that everything can be undone in case of error).
PT.ajouterExtras = function (doc, rep, segs, calc, s, sy, st, avert, groupes, journal, cible) {
    var etats = [], conv = null, k, job, jobs = [], g, r0, xo, yo, nomId, i;
    if (rep.section.actif) { jobs.push({ele: false, base: PT.NOM_SECTION, opt: rep.section}); }
    if (rep.elevation.actif) { jobs.push({ele: true, base: PT.NOM_ELEVATION, opt: rep.elevation}); }
    try {
        // layers that already contain sections / elevations are made editable for the duration of the arranging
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
                nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.silhouette");
                g = PT.elevationGroupe(cible, calc, s, sy, st, xo, yo, nomId, rep.etiquette, doc, avert);
            } else {
                nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.blackshape");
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

// Undoes what ajouterExtras created in case of error: groups, then layers and artboards created during this run
PT.annulerExtras = function (groupes, journal) {
    var i;
    for (i = 0; i < groupes.length; i++) { try { groupes[i].remove(); } catch (e1) {} }
    for (i = journal.layers.length - 1; i >= 0; i--) { try { journal.layers[i].remove(); } catch (e2) {} }
    for (i = journal.artboards.length - 1; i >= 0; i--) { try { journal.artboards[i].remove(); } catch (e3) {} }
};

/* ------------------------------------------------------------------ */
/*  Dialog                                                             */
/* ------------------------------------------------------------------ */

// Logo (tomato drawn like a pottery profile: left half as a black SECTION, right half as an elevation,
// median axis). 56 x 56 PNG encoded as percentages ("ScriptUI Dialog Builder" format). If the image cannot be
// displayed, the dialog still opens, without a logo.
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

// Flags of the language buttons (PNG 30 x 20, encoded like the logo)
PT.FLAG_PNG = {
    fr: "%C2%89PNG%0D%0A%1A%0A%00%00%00%0DIHDR%00%00%00%1E%00%00%00%14%04%03%00%00%00h%C2%85%C2%90%C3%B7%00%00%00%2APLTE%C3%BF%C3%BF%C3%BF%C3%BF%C3%BE%C3%BE%C3%BE%C3%BE%C3%BF%C3%AE%C3%B4%C3%B9%C3%BE%C3%B2%C3%B1%11%60%C2%AAZZZ%01V%C2%A4%C3%B0NC%C3%AFB6%C3%AFA5%C3%AF%3E1%00U%C2%A4%00R%C2%A2%C2%94F%C2%8A%C3%BC%00%00%00%27IDATx%C3%9AcLc%40%01%2Cl%09%0C%C2%BF%C3%B9%C2%A2%3F%3C%60dn%C3%A7%17%60%C3%B8%C3%83%C2%84%2A%C3%8D0%C3%92%C3%B9%C2%8Ch%C3%A1%05%00%C2%B3%18%065%C3%93%C2%82N%C3%99%00%00%00%00IEND%C2%AEB%60%C2%82",
    en: "%C2%89PNG%0D%0A%1A%0A%00%00%00%0DIHDR%00%00%00%1E%00%00%00%14%04%03%00%00%00h%C2%85%C2%90%C3%B7%00%00%000PLTE%C3%BE%C3%BE%C3%BE%C3%B7%C3%AF%C3%B2%C3%98%C3%93%C3%9E%C3%80%C2%A1%C2%B5%C3%AC%C2%8B%C2%98%C2%85%7E%C2%A3ZZZQi%C2%9A%C3%8E%2FH%C3%87%131%C3%88%0F%2E%C3%87%0A%29%C3%81%02%2183n%02%1Df%00%0BY%40%1F%C3%8En%00%00%01%1DIDATx%C3%9A%5D%C2%901K%02a%00%40%C3%9Fw%7DfH%C2%90%C2%97%05%C3%91R6E%21%C2%846F%C2%9AJC%24%18899DV%109%C2%948%24TC8477D%144D5%C2%B4Et%C2%81%C3%83%11%15D%3F%40%C2%A8%21%C2%BA%3B%C2%87D%29%C3%BD%1A%C2%9C%C3%AA%2Dox%C3%9B%13K%C3%BCe%C3%B9%C3%88eYv%C3%8A%C2%8C%C2%B5%2C%2B9%C2%B7%27%C3%AB%27%5B%C3%A1%C2%A7%2A%C2%80%C2%A8%C2%94%C3%8F%C2%A2%C2%9A%C3%BB%C3%85%C3%A3%C3%8B%00P%0B%1E%26r%C3%92m%0C%5D%C2%A5%C3%BD%40c%C2%AAT%0A%C3%A44%06%1F2%17%07%40z%C2%AC%C3%B6y%C2%8B%C3%88z9%1D%C2%AD%1B%C3%A5%C2%8D%C2%BB%C2%9Db%1EE%06t%C3%B4%3EsFG%C2%87N%C2%B12%01%C2%80n%03%C3%90%C2%94%C3%9A%08%C2%80rz%C2%BD%00%C3%9FR%C2%B5%03m%C3%BFHe%C2%83P%C3%A86%5E%07%C2%9A%C2%B2%5E%00%C3%A8%C2%B8%C3%9E%7C%04pi2%C2%BE%C2%A8B%3D%0E%C2%AA%1A%C2%B2g%C3%A3%11%C3%96%C3%95%C3%B3%C2%80%C3%91%3Fi%C3%86%16%C3%A6w%03%C2%AA%C2%A6%C2%A9%C2%B7%C3%A0ybu%18%C2%8E%C3%AF%3D%C2%BE%C2%B0C%C3%96%C2%BF%1F%C2%99%C2%B6Sf%C2%ACU%C2%91e%3D%2F%1B%C3%A3%5F%C2%AF%C3%AFU%C2%80%C3%AE%C2%B5%C3%A4eTv%15%C3%82%1F%C2%8E%00P%C3%85%C2%9B%C3%92%C2%B6%C3%B8%C3%B7%C3%AB%178%2Bd%C3%B8%C3%9A%C3%B0%C2%8B6%00%00%00%00IEND%C2%AEB%60%C2%82"
};

PT.fenetre = function (info, saisie) {
    var w = new Window("dialog", PT.NOM_APPLI);
    var res = null, regs = [], gH, gHT, tNom, tSous, gT, rB, rF, rC, rP, gD, eD, gMain, gCol1, gCol2, tI1, tI1b, tI2, tI3;
    var gSt, eSt, gUs, eUs, gL, eL, tAp, gS, eS, tp, t1, t2, gF, rT, rN, rA, gC, eC, cDao, cE, cI, cU;
    var cSec, cEle, gA, eA, gB1, gB2, gBL, tCopy, tUpd, gSp, gSp2, gFl, fFR, fEN, bC, bO;
    var gSec, gSecT, eSecT, cSecInd, gSecY, eSecY, gEle, gEleT, eEleT, cEleInd, gEleY, eEleY;
    var gDep, tDep, rDa, rDp, gPick, bPick, tPick, r;

    // ---- texts : every text is registered with its key so that the language can be changed while the window is open
    function appliquer(r) { try { r.c[r.p] = (r.a === undefined) ? PT.t(r.k) : PT.t(r.k, r.a); } catch (e) {} }
    function tr(ctrl, key, prop, arg) {
        var r = {c: ctrl, k: key, p: prop || "text", a: arg};
        regs.push(r);
        appliquer(r);
        return ctrl;
    }
    function aide(ctrl, key) { tr(ctrl, key, "helpTip"); }
    function ligne(parent, key, largeurTitre) {
        var g = parent.add("group"), t;
        g.orientation = "row";
        g.alignChildren = ["left", "center"];
        t = g.add("statictext", undefined, "");
        tr(t, key);
        if (largeurTitre) { t.preferredSize.width = largeurTitre; }
        return g;
    }
    function montrer(g, oui) {
        g.visible = oui;
        try { g.maximumSize = oui ? [10000, 10000] : [10000, 0]; } catch (e1) {}
    }
    function relayout() {
        try { w.layout.layout(true); } catch (e2) {}
        try { w.layout.resize(); } catch (e3) {}
    }
    // live preview : label (structure.ID) and layers (structure > SU) that will be used
    function apercu() {
        var e = PT.etiquetteId(eSt.text, eL.text), n = PT.nomsCalques(eSt.text, eUs.text);
        tAp.text = PT.t("d.preview", (e === "" ? PT.t("d.none") : e), (n.length > 0 ? n.join("  >  ") : PT.t("d.sherd_layer")));
    }
    function maj() {
        var dao = cDao.value, ele = cEle.value, sec = cSec.value, diam = dao || ele;
        cE.enabled = dao;
        cI.enabled = dao;
        cU.enabled = dao;
        rT.enabled = dao;
        rN.enabled = dao;
        rA.enabled = dao;
        eC.enabled = dao && (rF.value || rP.value);
        eD.enabled = diam;
        rDa.enabled = diam;
        rDp.enabled = diam;
        bPick.enabled = diam;
        majPick();
        eA.enabled = !dao;
        eSecT.enabled = !cSecInd.value;
        eEleT.enabled = !cEleInd.value;
        montrer(gSec, sec);
        montrer(gEle, ele);
        relayout();
    }
    function majPick() {
        if (PT.CHOISIR_ACTIF === true) { tPick.text = PT.t(info.anchorX !== null ? "d.pick.done" : "d.pick.none"); }
        else { tPick.text = PT.t(info.anchorX !== null ? "d.pick.done2" : "d.pick.none2"); }
    }
    // everything typed in the window, so that it can be restored after the "choose the point" panel
    function lireSaisie() {
        return {
            sherd: rF.value ? "fond" : (rC.value ? "complet" : (rP.value ? "panse" : "bord")),
            diam: eD.text, structure: eSt.text, us: eUs.text, id: eL.text, echelle: eS.text,
            depart: rDp.value ? "point" : "auto",
            dao: cDao.value, ext: cE.value, inn: cI.value, inc: cU.value,
            finition: rN.value ? "non" : (rA.value ? "fini" : "tournee"),
            couleur: eC.text,
            sec: cSec.value, secType: eSecT.text, secInd: cSecInd.value, secTypo: eSecY.text,
            ele: cEle.value, eleType: eEleT.text, eleInd: cEleInd.value, eleTypo: eEleY.text,
            act: eA.text, tab: (tp.selection === t2) ? 1 : 0
        };
    }
    function appliquerSaisie(v) {
        rB.value = (v.sherd === "bord");
        rF.value = (v.sherd === "fond");
        rC.value = (v.sherd === "complet");
        rP.value = (v.sherd === "panse");
        eD.text = v.diam;
        eSt.text = v.structure;
        eUs.text = v.us;
        eL.text = v.id;
        eS.text = v.echelle;
        rDp.value = (v.depart === "point");
        rDa.value = !rDp.value;
        cDao.value = v.dao;
        cE.value = v.ext;
        cI.value = v.inn;
        cU.value = v.inc;
        rT.value = (v.finition === "tournee");
        rN.value = (v.finition === "non");
        rA.value = (v.finition === "fini");
        eC.text = v.couleur;
        cSec.value = v.sec;
        eSecT.text = v.secType;
        cSecInd.value = v.secInd;
        eSecY.text = v.secTypo;
        cEle.value = v.ele;
        eEleT.text = v.eleType;
        cEleInd.value = v.eleInd;
        eEleY.text = v.eleTypo;
        eA.text = v.act;
        try { tp.selection = (v.tab === 1) ? t2 : t1; } catch (e8) {}
    }
    // language : text of every registered control, then the dynamic texts
    function majDrapeaux() {
        try { fFR.value = (PT.langue === "fr"); } catch (e1) {}
        try { fEN.value = (PT.langue === "en"); } catch (e2) {}
    }
    function retraduire() {
        var i;
        for (i = 0; i < regs.length; i++) { appliquer(regs[i]); }
        apercu();
        majPick();
        majDrapeaux();
        relayout();
    }
    function choisirLangue(l) {
        PT.setLangue(l);
        PT.sauverLangue(l);
        retraduire();
    }
    function drapeau(parent, l) {
        var b = null;
        try {
            if (!PT.DRAPEAUX_IMAGES) { throw new Error("text buttons"); }
            b = parent.add("iconbutton", undefined, File.decode(PT.FLAG_PNG[l]), {style: "toolbutton", toggle: true, name: "flag" + l});
        } catch (e1) {
            b = null;
        }
        if (b === null) {
            b = parent.add("button", undefined, l.toUpperCase(), {name: "flag" + l});
            b.preferredSize.width = 40;
        }
        try { b.helpTip = PT.t("d.language") + " " + PT.LANG_NAMES[l]; } catch (e2) {}
        b.onClick = function () { choisirLangue(l); };
        return b;
    }

    w.orientation = "column";
    w.alignChildren = ["fill", "top"];
    w.spacing = 10;
    w.margins = 16;

    // ---- header : logo + name
    PT.trace("window: header");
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
    tSous = tr(gHT.add("statictext", undefined, "", {name: "sous-titre"}), "d.subtitle");

    tI1 = tr(w.add("statictext", undefined, ""), "d.info1");
    tI1b = tr(w.add("statictext", undefined, ""), "d.info1b");
    tI2 = tr(w.add("statictext", undefined, ""), "d.info2");
    tI3 = tr(w.add("statictext", undefined, ""), "d.info3");

    // ---- main part : two columns (identification on the left, diameter start with the picture on the right)
    PT.trace("window: main part");
    gMain = w.add("group");
    gMain.orientation = "row";
    gMain.alignChildren = ["left", "top"];
    gMain.spacing = 24;
    gCol1 = gMain.add("group");
    gCol1.orientation = "column";
    gCol1.alignChildren = ["left", "top"];
    gCol1.spacing = 8;
    gCol2 = gMain.add("group");
    gCol2.orientation = "column";
    gCol2.alignChildren = ["left", "top"];
    gCol2.spacing = 6;

    gT = ligne(gCol1, "d.sherd", 125);
    rB = gT.add("radiobutton", undefined, "", {name: "bord"});
    rF = gT.add("radiobutton", undefined, "", {name: "fond"});
    rC = gT.add("radiobutton", undefined, "", {name: "complet"});
    rP = gT.add("radiobutton", undefined, "", {name: "panse"});
    tr(rB, "d.rim");
    tr(rF, "d.base");
    tr(rC, "d.complete");
    tr(rP, "d.panse");
    rB.value = true;
    aide(rB, "d.rim.tip");
    aide(rF, "d.base.tip");
    aide(rC, "d.complete.tip");
    aide(rP, "d.panse.tip");

    gD = ligne(gCol1, "d.diameter", 125);
    eD = gD.add("edittext", undefined, "", {name: "diametre"});
    eD.preferredSize.width = 90;
    aide(eD, "d.diameter.tip");

    gSt = ligne(gCol1, "d.structure", 125);
    eSt = gSt.add("edittext", undefined, "", {name: "structure"});
    eSt.preferredSize.width = 100;
    tr(gSt.add("statictext", undefined, ""), "d.structure.hint");
    aide(eSt, "d.structure.tip");

    gUs = ligne(gCol1, "d.su", 125);
    eUs = gUs.add("edittext", undefined, "", {name: "us"});
    eUs.preferredSize.width = 100;
    tr(gUs.add("statictext", undefined, ""), "d.su.hint");
    aide(eUs, "d.su.tip");

    gL = ligne(gCol1, "d.id", 125);
    eL = gL.add("edittext", undefined, "", {name: "id"});
    eL.preferredSize.width = 100;
    tr(gL.add("statictext", undefined, ""), "d.id.hint");
    aide(eL, "d.id.tip");

    tAp = gCol1.add("statictext", undefined, "", {name: "apercu"});
    tAp.preferredSize.width = 470;

    gS = ligne(gCol1, "d.scale", 125);
    eS = gS.add("edittext", undefined, String(PT.ECHELLE_SORTIE_DEFAUT), {name: "echelle"});
    eS.preferredSize.width = 50;
    tr(gS.add("statictext", undefined, ""), "d.scale.hint");

    // ---- diameter start : automatic / point chosen on the sherd (button "Choose..." -> small panel, see PT.choisirPoint)
    PT.trace("window: diameter start");
    gDep = gCol2.add("group");
    gDep.orientation = "column";
    gDep.alignChildren = ["left", "top"];
    gDep.spacing = 6;
    tDep = tr(gDep.add("statictext", undefined, ""), "d.start");
    rDa = gDep.add("radiobutton", undefined, "", {name: "departAuto"});
    rDp = gDep.add("radiobutton", undefined, "", {name: "departPoint"});      // same parent as rDa: only then are they exclusive
    gPick = gDep.add("group");
    gPick.orientation = "row";
    gPick.alignChildren = ["left", "center"];
    gPick.spacing = 8;
    if (PT.CHOISIR_ACTIF === true) {
        bPick = gPick.add("button", undefined, "", {name: "pick"});
    } else {
        bPick = {enabled: false, text: "", helpTip: "", onClick: null};     // no button: the point is selected before launching
    }
    tPick = gPick.add("statictext", undefined, "", {name: "pickEtat", multiline: true});
    tPick.preferredSize = (PT.CHOISIR_ACTIF === true) ? [190, 18] : [440, 44];
    tr(rDa, "d.start.auto");
    tr(rDp, "d.start.point");
    tr(bPick, "d.pick");
    aide(rDa, "d.start.auto.tip");
    aide(rDp, "d.start.point.tip");
    aide(bPick, "d.pick.tip");
    if (info.anchorX !== null) { rDp.value = true; } else { rDa.value = true; }

    // ---- tabs
    PT.trace("window: tabs");
    tp = w.add("tabbedpanel");
    tp.alignChildren = ["fill", "top"];
    t1 = tr(tp.add("tab", undefined, ""), "d.tab_cad");
    t2 = tr(tp.add("tab", undefined, ""), "d.tab_extras");
    t1.orientation = "column";
    t1.alignChildren = ["left", "top"];
    t1.spacing = 8;
    t2.orientation = "column";
    t2.alignChildren = ["left", "top"];
    t2.spacing = 8;

    // ---- tab 1 : CAD drawing
    PT.trace("window: tab 1");
    cDao = tr(t1.add("checkbox", undefined, "", {name: "dao"}), "d.create_cad");
    cDao.value = true;
    aide(cDao, "d.create_cad.tip");
    cE = tr(t1.add("checkbox", undefined, "", {name: "ext"}), "d.ts_outer");
    cI = tr(t1.add("checkbox", undefined, "", {name: "int"}), "d.ts_inner");
    cU = tr(t1.add("checkbox", undefined, "", {name: "inc"}), "d.uncertain");
    cE.value = false;
    cI.value = false;
    cU.value = false;
    gF = ligne(t1, "d.finish", 80);
    rT = tr(gF.add("radiobutton", undefined, "", {name: "tournee"}), "d.f_turned");
    rN = tr(gF.add("radiobutton", undefined, "", {name: "non"}), "d.f_non");
    rA = tr(gF.add("radiobutton", undefined, "", {name: "fini"}), "d.f_fini");
    rT.value = true;
    gC = ligne(t1, "d.bgcolor", 150);
    eC = gC.add("edittext", undefined, PT.COULEUR_FOND_DEFAUT, {name: "couleur"});
    eC.preferredSize.width = 80;
    tr(gC.add("statictext", undefined, ""), "d.bgcolor.hint");

    // ---- tab 2 : extras
    PT.trace("window: tab 2");
    tr(t2.add("statictext", undefined, ""), "d.extras1");
    tr(t2.add("statictext", undefined, ""), "d.extras2");

    cSec = tr(t2.add("checkbox", undefined, "", {name: "sec"}), "d.black_section");
    cSec.value = false;
    gSec = t2.add("group");
    gSec.orientation = "column";
    gSec.alignChildren = ["left", "top"];
    gSec.margins = [20, 0, 0, 0];
    gSecT = ligne(gSec, "d.type_sec", 150);
    eSecT = gSecT.add("edittext", undefined, "", {name: "secType"});
    eSecT.preferredSize.width = 100;
    cSecInd = tr(gSecT.add("checkbox", undefined, "", {name: "secInd"}), "d.undetermined");
    cSecInd.value = false;
    gSecY = ligne(gSec, "d.typology", 150);
    eSecY = gSecY.add("edittext", undefined, "", {name: "secTypo"});
    eSecY.preferredSize.width = 100;
    tr(gSecY.add("statictext", undefined, ""), "d.typology.hint");

    cEle = tr(t2.add("checkbox", undefined, "", {name: "ele"}), "d.elevation");
    cEle.value = false;
    aide(cEle, "d.elevation.tip");
    gEle = t2.add("group");
    gEle.orientation = "column";
    gEle.alignChildren = ["left", "top"];
    gEle.margins = [20, 0, 0, 0];
    gEleT = ligne(gEle, "d.type_ele", 150);
    eEleT = gEleT.add("edittext", undefined, "", {name: "eleType"});
    eEleT.preferredSize.width = 100;
    cEleInd = tr(gEleT.add("checkbox", undefined, "", {name: "eleInd"}), "d.undetermined");
    cEleInd.value = false;
    gEleY = ligne(gEle, "d.typology", 150);
    eEleY = gEleY.add("edittext", undefined, "", {name: "eleTypo"});
    eEleY.preferredSize.width = 100;
    tr(gEleY.add("statictext", undefined, ""), "d.typology.hint");

    gA = ligne(t2, "d.cur_scale", 0);
    eA = gA.add("edittext", undefined, "1", {name: "echAct"});
    eA.preferredSize.width = 40;
    tr(gA.add("statictext", undefined, ""), "d.cur_scale.hint");

    // ---- bottom : buttons, then (left) copyright + newer version, (right) language flags
    PT.trace("window: bottom");
    gB1 = w.add("group");
    gB1.orientation = "row";
    gB1.alignment = ["fill", "top"];
    gB1.alignChildren = ["right", "center"];
    gSp = gB1.add("group");
    gSp.alignment = ["fill", "center"];
    bC = tr(gB1.add("button", undefined, "", {name: "cancel"}), "d.cancel");
    bO = tr(gB1.add("button", undefined, "", {name: "ok"}), "d.ok");

    gB2 = w.add("group");
    gB2.orientation = "row";
    gB2.alignment = ["fill", "top"];
    gB2.alignChildren = ["left", "bottom"];
    gBL = gB2.add("group");
    gBL.orientation = "column";
    gBL.alignChildren = ["left", "top"];
    gBL.spacing = 2;
    tCopy = gBL.add("statictext", undefined, PT.COPYRIGHT, {name: "copyright"});
    tUpd = gBL.add("statictext", undefined, "", {name: "miseAJour"});
    tUpd.preferredSize.width = 420;
    tr(tUpd, "d.update", "text", PT.URL_GITHUB);
    gSp2 = gB2.add("group");
    gSp2.alignment = ["fill", "center"];
    gFl = gB2.add("group");
    gFl.orientation = "row";
    gFl.alignChildren = ["right", "bottom"];
    gFl.spacing = 6;
    fFR = drapeau(gFl, "fr");
    fEN = drapeau(gFl, "en");

    cDao.onClick = maj;
    cSec.onClick = maj;
    cEle.onClick = maj;
    cSecInd.onClick = maj;
    cEleInd.onClick = maj;
    rB.onClick = maj;
    rF.onClick = maj;
    rC.onClick = maj;
    rP.onClick = function () {
        if (rDa.value && info.anchorX === null) {  // a body sherd has no natural start : the person chooses it on the sherd
            rDa.value = false;
            rDp.value = true;
        }
        maj();
    };
    rDa.onClick = maj;
    rDp.onClick = maj;
    bPick.onClick = function () {                  // the window gives way to the "choose the point" panel (PT.choisirPoint)
        res = {pick: true, saisie: lireSaisie()};
        w.close(2);
    };
    eSt.onChanging = apercu;
    eUs.onChanging = apercu;
    eL.onChanging = apercu;

    bO.onClick = function () {
        var dao = cDao.value, sec = cSec.value, ele = cEle.value, d = PT.parseNombre(eD.text), n = PT.parseEchelle(eS.text);
        var rgb = PT.parseHex(eC.text), act = PT.parseEchelle(eA.text), st = PT.trim(eSt.text), id = PT.trim(eL.text);
        var couleurOk = (rF.value || rP.value);
        if (!dao && !sec && !ele) {
            alert(PT.t("v.nothing"));
            return;
        }
        if ((dao || ele) && (isNaN(d) || d <= 0)) {
            alert(PT.t("v.diameter"));
            return;
        }
        if ((dao || ele) && rDp.value && info.anchorX === null) {
            alert(PT.t("v.pick_needed"));
            return;
        }
        if (isNaN(n) || n < 1 || n > 100) {
            alert(PT.t("v.scale"));
            return;
        }
        if (dao && couleurOk && rgb === null) {
            alert(PT.t("v.color"));
            return;
        }
        if (sec && !cSecInd.value && PT.trim(eSecT.text) === "") {
            alert(PT.t("v.sec_type"));
            return;
        }
        if (ele && !cEleInd.value && PT.trim(eEleT.text) === "") {
            alert(PT.t("v.ele_type"));
            return;
        }
        if (st !== "" && id === "") {
            alert(PT.t("v.struct_id", st));
            return;
        }
        if (!dao && (isNaN(act) || act < 1 || act > 100)) {
            alert(PT.t("v.cur_scale"));
            return;
        }
        res = {dao: dao, diametreCm: (isNaN(d) ? 0 : d), fond: rF.value, complet: rC.value, panse: rP.value,
               depart: {mode: rDp.value ? "point" : "auto", niveau: 50},
               exterieur: dao && cE.value, interieur: dao && cI.value, incertain: dao && cU.value,
               finition: (dao && rN.value) ? "non" : ((dao && rA.value) ? "fini" : "tournee"),
               offExt: rP.value ? PT.OFF_EXT_PANSE : (rF.value ? PT.OFF_EXT_FOND : PT.OFF_EXT_DEFAUT),
               offInt: rP.value ? PT.OFF_INT_PANSE : (rF.value ? PT.OFF_INT_FOND : PT.OFF_INT_DEFAUT),
               echelle: n, echelleActuelle: (dao ? 1 : act),
               structure: st, us: PT.nomUS(st, eUs.text), noms: PT.nomsCalques(st, eUs.text), etiquette: PT.etiquetteId(st, id),
               couleurFond: (dao && couleurOk && rgb !== null) ? rgb : "",
               section: {actif: sec, type: PT.trim(eSecT.text), indetermine: cSecInd.value, typologie: PT.trim(eSecY.text)},
               elevation: {actif: ele, type: PT.trim(eEleT.text), indetermine: cEleInd.value, typologie: PT.trim(eEleY.text)}};
        w.close(1);
    };
    w.defaultElement = bO;
    w.cancelElement = bC;
    eD.active = true;
    if (saisie) { appliquerSaisie(saisie); }
    apercu();
    majDrapeaux();
    // Reserved room : the window keeps, from the start, the height it will have when every option of the Extras
    // is visible (so it does not need to grow when a box is ticked)
    try {
        montrer(gSec, true);
        montrer(gEle, true);
        w.layout.layout(true);
        if (tp.preferredSize.height > 0 && tp.preferredSize.width > 0) { tp.minimumSize = [tp.preferredSize.width, tp.preferredSize.height]; }
    } catch (e5) {}
    maj();

    PT.trace("window: all controls created, showing it");
    r = w.show();
    if (res !== null && res.pick === true) { PT.trace("window: choose the point"); return res; }
    if (r !== 1) { PT.trace("window: cancelled"); return null; }
    PT.trace("window: validated");
    return res;
};

/* ------------------------------------------------------------------ */
/*  Main program                                                       */
/* ------------------------------------------------------------------ */

// Coordinates of the document (not of the artboard) for the duration of fn, then the previous setting is restored
PT.avecCS = function (fn) {
    var oldCS = null, change = false, r;
    try {
        oldCS = app.coordinateSystem;
        app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
        change = true;
    } catch (e0) {}
    try {
        r = fn();
    } finally {
        if (change) { try { app.coordinateSystem = oldCS; } catch (e1) {} }
    }
    return r;
};

// Geometric signature of a path (number of anchors + position of each, to 0.01 pt): identifies the sherd even if the object
// reference taken from the selection no longer works (the person changed the selection while the "choose the point" panel was open)
PT.signature = function (path) {
    var pts, n, i, a, parts = [];
    try {
        pts = path.pathPoints;
        n = pts.length;
        parts.push(String(n));
        for (i = 0; i < n; i++) {
            a = pts[i].anchor;
            parts.push(Math.round(a[0] * 100) + "," + Math.round(a[1] * 100));
        }
    } catch (e) { return null; }
    return parts.join(";");
};
// While the "choose the point" panel is open the sherd carries a TEMPORARY NAME: it is the only thing that survives everything
// the person may do in the document in the meantime (change the selection, add an anchor point with the Add Anchor Point
// tool, nudge a point). The original name is put back as soon as the panel flow ends.
PT.TAG_TESSON = "Vectomato_tmp_";
PT.marquerTesson = function (ctx) {
    var info = ctx.info, tag = PT.TAG_TESSON + String(new Date().getTime());
    if (info.tag) { return true; }
    try {
        info.nomOrigine = info.path.name;
        info.path.name = tag;
        if (info.path.name === tag) {
            info.tag = tag;
            return true;
        }
    } catch (e) {}
    info.tag = null;
    return false;
};
PT.demarquerTesson = function (ctx) {
    var info = ctx.info, p = null, f = null;
    if (!info || !info.tag) { return; }
    try { f = PT.trouverParNom(ctx, info.tag); } catch (e0) { f = null; }
    if (f !== null) { p = f.p; }
    try {
        if (p === null) { p = info.path; if (p.name !== info.tag) { p = null; } }
    } catch (e1) { p = null; }
    try { if (p !== null) { p.name = (info.nomOrigine === undefined || info.nomOrigine === null) ? "" : info.nomOrigine; } } catch (e2) {}
    info.tag = null;
};
// The documents the sherd may be in: the ACTIVE one first (a fresh reference), then every open document, then the stored one.
// (A reference to the document taken when the script was launched can become unusable while the panel is open.)
PT.documentsPossibles = function (ctx) {
    var out = [], i;
    try { out.push(app.activeDocument); } catch (e0) {}
    try { for (i = 0; i < app.documents.length; i++) { out.push(app.documents[i]); } } catch (e1) {}
    try { if (ctx.doc) { out.push(ctx.doc); } } catch (e2) {}
    return out;
};
// finds the sherd by its temporary name in any open document: {p: path, d: document} or null
PT.trouverParNom = function (ctx, nom) {
    var docs = PT.documentsPossibles(ctx), i, p;
    for (i = 0; i < docs.length; i++) {
        if (!docs[i]) { continue; }
        try { p = PT.pathParNom(docs[i], nom); } catch (e) { p = null; }
        if (p !== null) { return {p: p, d: docs[i]}; }
    }
    return null;
};
// A path of the document by its name (several ways: the collection of the document, then every layer / group)
PT.pathParNom = function (doc, nom) {
    var items, i, found = null, budget = 200000, tous = [];
    function lisible(x) { try { return x.pathPoints.length >= 3; } catch (e) { return false; } }
    try { found = doc.pathItems.getByName(nom); if (found && lisible(found)) { return found; } } catch (e0) {}
    try {
        items = doc.pathItems;
        for (i = 0; i < items.length; i++) {
            try { if (items[i].name === nom) { tous.push(items[i]); } } catch (e1) {}
        }
    } catch (e2) {}
    function marche(cont) {
        var k, it;
        try {
            for (k = 0; k < cont.pageItems.length && budget > 0; k++) {
                budget--;
                it = cont.pageItems[k];
                if (it.typename === "PathItem") { if (it.name === nom) { tous.push(it); } }
                else if (it.typename === "GroupItem") { marche(it); }
            }
        } catch (e3) {}
        try { for (k = 0; k < cont.layers.length; k++) { marche(cont.layers[k]); } } catch (e4) {}
    }
    if (tous.length === 0) { marche(doc); }
    for (i = 0; i < tous.length; i++) { if (lisible(tous[i])) { return tous[i]; } }
    return (found !== null) ? found : null;
};
// Refreshes what is known about the sherd once it has been found again (an anchor may have been added or moved)
PT.rafraichirTesson = function (info, p) {
    info.path = p;
    try { info.nbPoints = p.pathPoints.length; } catch (e0) {}
    info.sig = PT.signature(p);
    try { info.gb = p.geometricBounds; } catch (e1) {}
};
// Gives ctx.info.path back a VALID reference to the sherd. In this order: its temporary name (panel flow), the stored reference
// if it still has the same geometry, then the paths that look like it (same box within 5 %, at most 1 point fewer or 3 more:
// an anchor may have been added): first in the current selection, then in the whole document. Returns false only if the
// sherd really cannot be found; ctx.diag then says what was tried.
PT.retrouverTesson = function (ctx) {
    var info = ctx.info;
    ctx.diag = "";
    return PT.avecCS(function () {
        var diag = [], docs = PT.documentsPossibles(ctx), p, f, sel, items, i, j, d, n0 = info.nbPoints, cands = [], elu = null, eluDoc = null, nbSel, nbItems, k;
        function nbPts(x) { try { return x.pathPoints.length; } catch (e) { return -1; } }
        function adopter(x, doc) {
            if (doc) { ctx.doc = doc; }
            PT.rafraichirTesson(info, x);
            return true;
        }
        function plausible(x) {       // the number of anchors is close to the original one (an anchor may have been added or removed)
            var k2 = nbPts(x);
            return k2 >= 3 && (typeof n0 !== "number" || (k2 >= n0 - 1 && k2 <= n0 + 3));
        }
        function ressemble(x) {
            var k2 = nbPts(x), b2, tol, dd, g = info.gb;
            if (k2 < 3) { return false; }
            if (typeof n0 === "number" && (k2 < n0 - 1 || k2 > n0 + 3)) { return false; }
            try {
                if (x.closed) { return false; }
                if (!g) { return true; }
                b2 = x.geometricBounds;
                tol = Math.max(Math.abs(g[2] - g[0]), Math.abs(g[1] - g[3])) * 0.05 + 1;
                for (dd = 0; dd < 4; dd++) { if (Math.abs(b2[dd] - g[dd]) > tol) { return false; } }
            } catch (e) { return false; }
            return true;
        }
        function aDesPoints(x) {
            var pts, k2, m;
            try {
                m = PathPointSelection.ANCHORPOINT;
                pts = x.pathPoints;
                for (k2 = 0; k2 < pts.length; k2++) { if (pts[k2].selected === m) { return true; } }
            } catch (e) {}
            return false;
        }
        diag.push("docs:" + docs.length);
        if (info.tag) {
            // 1. by its temporary name, in any open document
            f = PT.trouverParNom(ctx, info.tag);
            if (f !== null && plausible(f.p)) { return adopter(f.p, f.d); }
            diag.push("name:" + (f === null ? "absent" : "illisible"));
            try { if (info.path.name === info.tag && plausible(info.path)) { return adopter(info.path, null); } } catch (e1) { diag.push("ref:perimee"); }
        } else {
            // 2. no temporary name: the stored reference, if it still is exactly the same geometry
            if (info.sig === null || info.sig === undefined) {
                if (PT.signature(info.path) !== null) { return true; }
            } else if (PT.signature(info.path) === info.sig) {
                return true;
            }
            diag.push("ref:differente");
        }
        // 3. paths that look like the sherd, in each document: its selection (a PathPoint stands for its path), then all its paths
        for (j = 0; j < docs.length; j++) {
            d = docs[j];
            if (!d) { continue; }
            nbSel = -1;
            nbItems = -1;
            try { sel = d.selection; } catch (e2) { sel = null; }
            if (sel && typeof sel !== "string") {
                nbSel = sel.length;
                for (i = 0; i < sel.length; i++) {
                    try {
                        p = (sel[i].typename === "PathPoint") ? sel[i].parent : sel[i];
                        if (ressemble(p)) { cands.push({p: p, d: d}); }
                    } catch (e3) {}
                }
            }
            try { items = d.pathItems; } catch (e4) { items = null; }
            if (items) {
                nbItems = items.length;
                for (i = 0; i < items.length; i++) {
                    try { if (ressemble(items[i])) { cands.push({p: items[i], d: d}); } } catch (e5) {}
                }
            }
            diag.push("d" + j + ":" + nbItems + "/" + nbSel);        // path items / selected objects ; -1 = the document cannot be read
        }
        diag.push("candidats:" + cands.length);
        for (k = 0; k < cands.length; k++) { if (aDesPoints(cands[k].p)) { elu = cands[k].p; eluDoc = cands[k].d; break; } }
        if (elu === null && cands.length > 0) { elu = cands[0].p; eluDoc = cands[0].d; }
        if (elu !== null) { return adopter(elu, eluDoc); }
        diag.push("pts:" + (typeof n0 === "number" ? n0 : "?"));
        ctx.diag = diag.join(" ");
        return false;
    });
};
// message "the sherd is no longer available" followed by the technical detail
PT.msgPerdu = function (ctx) {
    return PT.t("m.pick_lost") + ((ctx && ctx.diag) ? "\n\n" + PT.t("m.pick_diag", ctx.diag) : "");
};

// Small panel (palette) that lets the person click the anchor point on the sherd, in the document: a window that is
// open does not let the document be clicked, a palette does. The script itself ends here (the "vectomato" engine stays alive
// so that the panel keeps working); the buttons of the panel bring the main window back, with everything that was entered.
PT.choisirPoint = function (ctx, saisie) {
    var pal = new Window("palette", PT.NOM_APPLI), t, g, bBack, bOk, i, lignes = ["d.pick.l1", "d.pick.l2", "d.pick.l2b", "d.pick.l3"], fini = false;
    function reprendre() {
        fini = true;
        try { pal.close(); } catch (e0) {}
        PT.boucle(ctx, saisie);
    }
    PT.marquerTesson(ctx);                      // from now on the sherd is found by its temporary name
    pal.orientation = "column";
    pal.alignChildren = ["left", "top"];
    pal.margins = 14;
    pal.spacing = 8;
    t = pal.add("statictext", undefined, PT.t("d.pick.title"));
    try { t.graphics.font = ScriptUI.newFont("Arial", "BOLD", 14); } catch (e1) {}
    for (i = 0; i < lignes.length; i++) { pal.add("statictext", undefined, PT.t(lignes[i])); }
    g = pal.add("group");
    g.orientation = "row";
    g.alignment = ["right", "top"];
    bBack = g.add("button", undefined, PT.t("d.pick.back"), {name: "pickBack"});
    bOk = g.add("button", undefined, PT.t("d.pick.ok"), {name: "pickOk"});
    bOk.onClick = function () {
        var x = null;
        if (fini) { return; }
        if (!PT.retrouverTesson(ctx)) {
            fini = true;
            try { pal.close(); } catch (e2) {}
            alert(PT.msgPerdu(ctx));
            return;
        }
        try { x = PT.avecCS(function () { return PT.ancreChoisie(ctx.info.path); }); } catch (e3) { x = null; }
        if (x === null) {
            alert(PT.t("m.pick_none") + "\n\n" + PT.compteSelection(ctx.info.path));
            return;
        }
        ctx.info.anchorX = x;
        saisie.depart = "point";
        reprendre();
    };
    bBack.onClick = function () {
        if (fini) { return; }
        if (!PT.retrouverTesson(ctx)) {
            fini = true;
            try { pal.close(); } catch (e5) {}
            alert(PT.msgPerdu(ctx));
            return;
        }
        reprendre();
    };
    pal.onClose = function () { fini = true; PT.demarquerTesson(ctx); return true; };           // the cross of the panel = cancel
    try { pal.location = [60, 160]; } catch (e4) {}
    pal.show();
};

// Opens the main window (with the entries already made, if any); then either draws, or hands over to the panel
PT.boucle = function (ctx, saisie) {
    var rep;
    try {
        rep = PT.fenetre(ctx.info, saisie);
        if (rep !== null && rep.pick === true) {
            PT.choisirPoint(ctx, rep.saisie);
            return;
        }
        if (rep === null) { PT.demarquerTesson(ctx); }
        if (rep !== null) { PT.executer(ctx, rep); }
    } catch (e) {
        PT.trace("main: ERROR " + e.message);
        PT.demarquerTesson(ctx);
        alert(e.message);
    }
};

PT.main = function () {
    var ctx = {doc: null, info: null};
    PT.trace("main: start");
    PT.setLangue(PT.lireLangue());
    try {
        if (app.documents.length === 0) {
            alert(PT.t("m.no_doc"));
            return;
        }
        ctx.doc = app.activeDocument;
        PT.avecCS(function () { ctx.info = PT.lireSelection(ctx.doc); });
    } catch (e) {
        alert(e.message);
        return;
    }
    PT.boucle(ctx, null);
};

PT.executer = function (ctx, rep) {
    var oldCS = null, csChanged = false, doc = ctx.doc, info = ctx.info, sy, segs, calc = null, st, calque, crees, i, rayon, groupe = null, parentOrigine, deplace = false, el;
    var n, sEx, sonde, avert = [], gb, hautY, basY, axeX, dirBas, opts, geo = null, blanc, ycentre, couleurFond, asset, rect = null;
    var extras = [], ancienNom = "", nomId, calqueActif = null, sel, journal = {layers: [], artboards: []}, planActif = -1;
    var cible = null, etatsCalques = [], ptsOrig = null, largeurOrig = null;
    try {
        try {
            oldCS = app.coordinateSystem;
            app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
            csChanged = true;
        } catch (e0) {}
        if (!PT.retrouverTesson(ctx)) { throw new Error(PT.msgPerdu(ctx)); }
        doc = ctx.doc;                              // the document in which the sherd really is (found again just now)
        PT.demarquerTesson(ctx);                    // the sherd gets its own name back (before it is renamed "section")
        try { calqueActif = doc.activeLayer; } catch (e13) {}
        try { planActif = doc.artboards.getActiveArtboardIndex(); } catch (e15) { planActif = -1; }

        sy = info.yUp ? 1 : -1;                     // canonical coordinate frame: y upward ; a base is drawn upright, like a rim
        dirBas = info.yUp ? -1 : 1;                 // "downward" direction in the document coordinates
        segs = PT.lireSegments(info.path, sy);
        n = (rep.echelle > 1) ? rep.echelle : 1;
        sEx = rep.echelleActuelle / n;              // scale of the sections / elevations relative to the selected sherd
        if (rep.dao || rep.elevation.actif) {
            // (without a CAD drawing, the sherd may already be reduced: the radius is then expressed at ITS scale)
            rayon = (rep.diametreCm / 2) * PT.PT_PAR_CM * PT.ECHELLE / rep.echelleActuelle;
            opts = {
                rayon: rayon,
                ancreX: PT.ancreDepart(segs, rep, info),
                exterieur: rep.exterieur,
                interieur: rep.interieur,
                offExt: rep.offExt,
                offInt: rep.offInt
            };
            calc = rep.complet ? PT.computeComplet(segs, opts) : (rep.panse ? PT.computePanse(segs, opts) : (rep.fond ? PT.computeFond(segs, opts) : PT.compute(segs, opts)));
        }
        if (rep.dao && rep.incertain) {
            geo = PT.geomRect(calc, n, rep.finition !== "tournee");     // (before any creation: an error leaves nothing behind)
        }
        nomId = (rep.etiquette !== "") ? rep.etiquette : PT.t("n.default_group", rep.diametreCm, rep.echelle);

        st = PT.styleDe(info.path, doc);
        calque = PT.calqueDe(info.path, doc);
        parentOrigine = info.path.parent;
        try { ancienNom = info.path.name; } catch (e9) { ancienNom = ""; }
        try { ptsOrig = PT.copierPoints(info.path); } catch (e17) { ptsOrig = null; }
        try { largeurOrig = info.path.strokeWidth; } catch (e18) { largeurOrig = null; }
        crees = [];
        try {
            // Destination layers: structure > SU ; with no structure, the CAD drawing stays in the sherd's layer and
            // the sections / elevations go in the "No structure" layer
            if (rep.noms.length > 0) {
                cible = PT.calqueCible(doc, rep.noms, journal, etatsCalques);
            } else if (rep.section.actif || rep.elevation.actif) {
                cible = PT.calqueCible(doc, [PT.NOM_SANS_STRUCTURE], journal, etatsCalques);
            }
            if (rep.dao) {
                groupe = ((rep.noms.length > 0) ? cible : calque).groupItems.add();
                // Stack (from back to front): surface treatment zones, colored background copy, lines and
                // profiles, white rectangle, original sherd. The zones are created FIRST: they thus end up
                // at the very back of the group's stack.
                for (i = 0; i < calc.elements.length; i++) {
                    el = calc.elements[i];
                    if (PT.estZone(el.nom)) { crees.push(PT.ecrireChemin(groupe, el.segs, sy, st, el.nom, el.ferme)); }
                }
                if ((rep.fond || rep.panse) && rep.couleurFond) {
                    couleurFond = PT.couleurRVB(doc, rep.couleurFond);
                    crees.push(PT.ecrireRempli(groupe, segs, sy, couleurFond, PT.t(rep.panse ? "n.fill_panse" : "n.fill_base")));
                }
                for (i = 0; i < calc.elements.length; i++) {
                    el = calc.elements[i];
                    if (!PT.estZone(el.nom)) { crees.push(PT.ecrireChemin(groupe, el.segs, sy, st, el.nom, el.ferme)); }
                }
                sonde = PT.ecrireSonde(groupe, calc.xc, calc.T * sy, calc.Bt * sy);
                if (geo) {
                    blanc = PT.couleurGris(doc, [255, 255, 255], 0);
                    rect = PT.ecrireRect(groupe, geo.x0, geo.x1, geo.yHaut * sy, geo.yBas * sy, blanc, PT.t("n.interruption"));
                    crees.push(rect);
                }
                // the original sherd joins the group, in the foreground, and is named "section"
                info.path.move(groupe, ElementPlacement.PLACEATBEGINNING);
                deplace = true;
                try { info.path.name = PT.t("n.sherd"); } catch (e10) {}
                // belt and braces: surface treatment zones explicitly sent to the back of the group
                for (i = 0; i < crees.length; i++) {
                    if (PT.estZone(crees[i].name)) { try { crees[i].zOrder(ZOrderMethod.SENDTOBACK); } catch (e6) {} }
                }
                groupe.name = nomId;                    // the group is named after the ID label
                PT.trace("main: reducing the group");
                PT.reduire(groupe, rep.echelle);
                PT.epaisseur(groupe, PT.EPAISSEUR_TRAIT);
                if (rect) { rect.strokeWidth = PT.INTERRUPTION_CONTOUR; }     // the only stroke that is not 0.5: 1 pt white stroke

                // After the reduction: exact position of the axis, of the top and of the bottom of the drawing (read from the probe)
                gb = sonde.geometricBounds;
                axeX = gb[0];
                hautY = gb[1];
                basY = gb[3];
                try { sonde.remove(); } catch (e8) {}
                // Finish: wheel-thrown = plain bar (nothing) ; non-wheel-thrown / finished on the wheel = symbol left of the axis, original size
                if (rep.finition !== "tournee") {
                    asset = (rep.finition === "non") ? PT.ASSET_NT : PT.ASSET_FT;
                    ycentre = hautY + dirBas * Math.min(PT.SYMBOLE_CENTRE, Math.abs(hautY - basY) / 2);
                    PT.ecrireAsset(groupe, asset, axeX, ycentre, dirBas, PT.couleurGris(doc, [35, 31, 32], 100),
                        PT.t(rep.finition === "non" ? "n.finish_non" : "n.finish_fini"));
                }
                // Label: created AFTER the reduction, hence at its real size (Myriad Pro Regular 8 pt) ; anchored on the bottom of the axis
                if (rep.etiquette !== "") {
                    PT.trace("main: writing the label");
                    PT.etiquette(groupe, rep.etiquette, doc, axeX, basY, avert);
                }
            }

            // Black sections / elevations: arranged on their plates (separate artboards)
            if (rep.section.actif || rep.elevation.actif) {
                PT.trace("main: black section / elevation");
                PT.ajouterExtras(doc, rep, segs, calc, sEx, sy, st, avert, extras, journal, cible);
            }
        } catch (e2) {
            // first the sherd (it must get back to its place BEFORE the group and the created layers disappear)
            if (deplace) {
                try { info.path.name = ancienNom; } catch (e12) {}
                try { info.path.move(parentOrigine, ElementPlacement.PLACEATEND); } catch (e7) {}
                PT.restaurerPoints(info.path, ptsOrig, largeurOrig);      // (the reduction had modified it: original size and stroke)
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
        PT.trace("main: ERROR " + e.message);
        alert(e.message);
    } finally {
        PT.trace("main: end");
        PT.refermer(etatsCalques);
        if (csChanged) { try { app.coordinateSystem = oldCS; } catch (e4) {} }
    }
};

if (typeof PT_TEST === "undefined") { PT.main(); }
