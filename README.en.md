<p align="center">
  <img src="assets/vectomato_logo_256.png" alt="Vectomato logo: a tomato-shaped pot drawn as an archaeological ceramic profile" width="140">
</p>

<h1 align="center">Vectomato</h1>

<p align="center">
  <b>From a sherd outline to a finished CAD drawing, in one click.</b><br>
  Archaeological pottery profiles for <b>Adobe Illustrator</b> and <b>Affinity</b>.
</p>

<p align="center">
  <a href="README.fr.md">🇫🇷 Lire en français</a> ·
  <a href="Vectomato_guide.pdf">📘 Full guide (PDF, FR + EN)</a> ·
  <a href="https://github.com/ThomasGagnaire/Vectomato/issues">🐞 Report a problem</a>
</p>

<p align="center">
  <a href="https://github.com/ThomasGagnaire/Vectomato/releases/latest/download/Vectomato-Illustrator.jsx"><img alt="Download for Illustrator" src="https://img.shields.io/badge/Download-Adobe%20Illustrator%20(.jsx)-FF9A00?logo=adobeillustrator&logoColor=white"></a>
  <a href="https://github.com/ThomasGagnaire/Vectomato/releases/latest/download/Vectomato-Affinity.js"><img alt="Download for Affinity" src="https://img.shields.io/badge/Download-Affinity%20(.js)-1B72BE"></a>
  <img alt="Languages" src="https://img.shields.io/badge/interface-FR%20%7C%20EN-4c9a6a">
  <img alt="Status" src="https://img.shields.io/badge/status-beta-orange">
</p>


<p align="center">
  <img src="docs/images/hero_before_after.png" alt="Before and after: rim, base, complete profile and body sherd, from the hand-drawn outline (1:1) to the finished CAD drawing (1/4)" width="860">
</p>

---

## What is it?

Drawing a pottery profile in CAD means repeating the same manoeuvre for every sherd: mirror the outer face, find the diameter, draw the axis, the top and bottom lines, the section, the surface treatments, the label, reduce everything to 1/4, set all strokes to 0.5 pt, and file the result in the right layers.

**Vectomato does that for you.** Select one open path (your sherd drawn at 1:1), run the script, fill in one window, and you get the finished drawing, grouped, labelled, reduced, in the right layers, with no rework afterwards.

## Features

- **Four kinds of sherd**: **rim**, **base**, **complete profile** and **body sherd**.
- **Exact diameter** from the highest point, the lowest point, the mid-height, or **a point you choose** (an anchor point selected before launching).
- **Mirrored outer profile**, axis, top line, bottom line (a single straight line at the foot for complete profiles), section and treatment zones.
- **Surface treatments** (outer / inner), **uncertain diameter** (white rectangle), and **finish** symbols: wheel-thrown, non-wheel-thrown, wheel-finished.
- **Bases and body sherds**: a closed **coloured copy** (grey `#939598` by default) behind the drawing, with no outline, to carry firing colours and the like.
- **Label `structure.ID`** (e.g. structure 736 + sherd 20 → **736.20**), in Myriad Pro 8 pt.
- **Layers by structure and SU**: the drawing is grouped in `736 ▸ 736.1`.
- **Black sections and elevations**, laid out automatically on **A4 plates**, sorted by **type and typology**.
- **Everything at 0.5 pt**, reduced to **1/4** by default (any scale is possible).
- **Bilingual interface** (French / English), switchable in the window.
- Same tool for **Illustrator** (`Vectomato.jsx`) and **Affinity** (`Vectomato_Affinity.js`).

## Install

### Adobe Illustrator

1. Quit Illustrator and copy `Vectomato.jsx` into Illustrator's **Scripts** folder (inside the application folder):
   - **Windows**: `C:\Program Files\Adobe\Adobe Illustrator 2026\Presets\en_US\Scripts`
   - **macOS**: `/Applications/Adobe Illustrator 2026/Presets/en_US/Scripts`
2. Restart Illustrator: **File ▸ Scripts ▸ Vectomato** is now in the menu.

No admin rights? Keep the file wherever you like and run it with **File ▸ Scripts ▸ Other Script…** (<kbd>Ctrl</kbd>+<kbd>F12</kbd> / <kbd>Cmd</kbd>+<kbd>F12</kbd>).

**One-key launch (optional):** in the **Actions** panel, create an action, then use the panel menu ▸ **Insert Menu Item…** and pick **File ▸ Scripts ▸ Vectomato**. Give the action a function key. Details in the [guide](Vectomato_guide.pdf).

### Affinity

1. In Affinity, open **Settings ▸ Scripting** and turn scripting on (it is off by default).
2. Open **Window ▸ Scripting ▸ Script Editor** and create a **New Script**.
3. Paste the whole content of `Vectomato_Affinity.js`, then **Save as…** into your library (name: *Vectomato*).
4. Run it from the **Scripts Library** panel. The first time, Affinity asks to trust the script: **Trust & Run**.

Affinity cannot read a selected anchor point, so the diameter start uses a **marker object** instead (see below).

## Quick start

1. **Prepare your sherd**: **one open path** at **1:1**, **lip at the top**, **outer face on the left**, inner face on the right. For a base or a body sherd, join the two faces at the top with a straight line (see *Bases and body sherds*).
2. **Select it** and run **Vectomato**.
3. **Fill in the window**: sherd kind, diameter (cm), structure, SU, sherd number, output scale. Click **OK**.

<p align="center">
  <img src="docs/images/il_window_en.png" alt="The Vectomato window in Illustrator" width="420">
  &nbsp;&nbsp;
  <img src="docs/images/il_extras_en.png" alt="The Extras tab: black section and elevation" width="420">
</p>

> **Try it now:** the [`examples/`](examples) folder holds five ready-to-use sherds (SVG, open path, 1:1). Open one in Illustrator (it opens at true size: 1 unit = 1 pt) or in Affinity (check that the imported path keeps its true size), select the path, run Vectomato. Suggested diameters: rim **14 cm**, base **12 cm**, complete bowl **16 cm**, complete jar **16 cm**, body sherd **9 cm**.

## The four modes

| Sherd | What you draw (1:1) | Automatic diameter start | What the script builds |
|---|---|---|---|
| **Rim** | Lip at the top, outer face on the left, inner face on the right | Highest point | Continuous top line, section on the left, mirrored outer profile on the right, treatment zones |
| **Base** | One path standing up: inner face, a **straight line at the top** (the break, horizontal or tilted up to about 60°), outer face, foot and base | Lowest point | A **coloured closed copy** under the sherd, a **straight bottom line** (the underside is not visible from outside), **no top line** |
| **Complete** | The whole profile, from the lip to the foot | Highest point | One continuous top line, **one single straight bottom line** at the foot, treatment zones on both sides |
| **Body sherd** | One path: outer face, a **straight joining line at the top** (horizontal or tilted up to about 60°), inner face. No lip, no base | Mid-height | **No top line, no bottom line**: only the axis, the mirrored outer profile, the treatment zones and the coloured copy behind (no outline) |

### Where does the diameter start?

- **Automatic**: highest point (rim, complete), lowest point (base), mid-height (body sherd).
- **Illustrator**: with the **Direct Selection tool** (<kbd>A</kbd>), click **one anchor point** of the sherd *before* running the script, then pick *Anchor point selected before launch* in the window.
- **Affinity**: draw a small **marker object** (a dot or a short line) where the diameter was taken, select the sherd **and** the marker together, run the script and pick *Marker object*. The marker is never modified.

### Bases and body sherds: the joining line

For a **base** or a **body sherd**, Vectomato needs a closed shape to make the coloured copy, so the two faces must be **joined at the top by a straight line** (one single open path). Once the drawing is done:

1. Double-click the group, then with the **Direct Selection** tool click the joining line (named `section`) and delete it.
2. The coloured copy stays: it is **a separate object** placed behind, and its colour keeps filling the sherd, without an outline.

## What you get

A single group named after the label, stored in layers by structure and SU:

```
736            ← structure layer
 └─ 736.1      ← SU sublayer
     └─ 736.20 ← the group (name = label)
         ├─ ID label      Myriad Pro Regular 8 pt, #58595b, centred under the axis
         ├─ section       the original sherd, in front
         ├─ Section break white rectangle ("uncertain diameter")
         ├─ Outer profile + top line, inner top line, bottom line, axis
         ├─ Wheel-thrown / non-wheel-thrown finish symbol (if asked)
         ├─ Sherd - coloured base   closed copy, no outline, behind (bases, body sherds)
         └─ Inner / outer surface treatment   at the very bottom of the stack
```

Everything is reduced to the output scale (1/4 by default) and **every stroke is 0.5 pt**.

## Black sections, elevations and plates

In the **Extras** tab, tick *Black section* and/or *Elevation view*. Vectomato stores them in the **same structure ▸ SU layers**, and also lays them out on **A4 artboards** named **Section** and **Elevation**, created on first use, **far to the right** of your own artboards:

- sorted by **type**, then by **typology** (not by structure: only the layers follow the structure);
- one row per typology, sherds aligned at the top on a thin grey line, with their ID label tilted at 45°;
- six artboards per row; when one is full, a new one (“Section 2”, “Section 3”…) is created right beside it, up to 18 A4 artboards.

<p align="center">
  <img src="docs/images/plate_section_en.png" alt="A 'Section' plate: black sections sorted by type and typology" width="300">
  &nbsp;&nbsp;
  <img src="docs/images/plate_elevation_zoom_en.png" alt="An 'Elevation' plate" width="460">
</p>

## Default settings

At the top of `Vectomato.jsx` (commented constants `PT.…`):

| Constant | Default | Meaning |
|---|---|---|
| `PT.ECHELLE_SORTIE_DEFAUT` | `4` | output scale offered in the window (4 = 1/4) |
| `PT.EPAISSEUR_TRAIT` | `0.5` | final weight of every stroke (pt) |
| `PT.COULEUR_FOND_DEFAUT` | `939598` | colour of the copy behind bases and body sherds |
| `PT.PLAN_LARGEUR / PT.PLAN_HAUTEUR` | A4 portrait | size of the plates |
| `PT.PLANS_PAR_RANGEE` | `6` | artboards per row |

## Troubleshooting

| You see… | Do this |
|---|---|
| “No anchor point is selected…” | Either tick *Automatic*, or close the window, select **one** anchor point with the Direct Selection tool, and run the script again. |
| Two artboards overlap | This can happen if you add your own artboards to the right afterwards. Choose the **Artboard tool** (<kbd>Shift</kbd>+<kbd>O</kbd>) and drag the artboard onto free space. Nothing is damaged; the artwork follows the artboard as long as *Move/Copy Artwork with Artboard* is on (the default). |
| The sherd “is too flat / too small” | Check the diameter (in cm) and that the sherd is at **1:1**. |
| Affinity: nothing happens | Make sure scripting is on in **Settings ▸ Scripting**, and click **Trust & Run** the first time. |
| Affinity: switch to English | Turn on **English interface** at the top of page 1, then click **OK** (the change happens after OK). |

## Status and feedback

Vectomato is **young (beta)** and grows with the way archaeologists really draw. If a result does not match your practice, or a message appears, please [open an issue](https://github.com/ThomasGagnaire/Vectomato/issues/new/choose) with:

1. your software and version (Illustrator or Affinity);
2. what you selected and the options you ticked;
3. the exact text of the message, and in Affinity the line *“Details for the bug report”*;
4. if possible, the sherd (a `.ai`, `.afdesign` or `.svg` file).

## Files

| File | Purpose |
|---|---|
| `Vectomato.jsx` | the Illustrator script |
| `Vectomato_Affinity.js` | the Affinity script |
| `Vectomato_guide.pdf` | the full bilingual guide, with step-by-step examples |
| `examples/` | five sample sherds to try the tool |
| `assets/` | the logo (PNG, 1024 / 512 / 256 / 128 px, and a white version) |

## Author

© **Thomas Gagnaire**, 2026. The latest version is always here: <https://github.com/ThomasGagnaire/Vectomato>.
