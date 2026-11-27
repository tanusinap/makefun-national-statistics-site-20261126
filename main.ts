// WorldStats — national statistics site, entry program (Node 22, standard library only).
//
// The site lives in this repository's app/ folder: plain static files a browser
// opens at app/index.html (a classic script for the data, a classic script for
// the app, one stylesheet, no build step, no network request). This program
// hands the site in: it copies app/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source), using the
// vendored make.fun library in vendor/makefun-frontend.ts. That vendored file
// is the kit's copy, unchanged: the scorer rebuilds the dossier with its own
// copy and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Notes on what app/ holds: only the files the site actually loads. The
// World Bank JSON downloads the data was prepared from live in a data/
// folder beside the site, but the site never loads them — data.js already
// embeds the 45-country dataset — so they are not copied into app/.
// The screenshots were taken as real renders of the site at a 1280x720
// desktop viewport (the earlier set was 1280x1400/1500 and failed the
// gate's 1280-pixel long-side cap).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the folder this file sits in; the output directory is
// /output inside the grader, or MAKEFUN_OUTPUT_DIR when set for a local run.
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy one directory tree into `to`, warning on stderr instead of crashing. */
function copyTree(from, to, label) {
  if (!existsSync(from)) {
    process.stderr.write('worldstats: ' + label + ' not found at ' + from + ', skipping\n');
    return false;
  }
  try {
    cpSync(from, to, { recursive: true });
    return true;
  } catch (err) {
    process.stderr.write('worldstats: could not copy ' + label + ': ' + err.message + '\n');
    return false;
  }
}

mkdirSync(out, { recursive: true });

// The site itself: app/ must reach /output whole, since every file it loads
// is a file under app/ (index.html, style.css, data.js, app.js).
copyTree(join(here, 'app'), join(out, 'app'), 'app/');

// The screenshots are the judge's view of the site; they are optional to the
// copy step only in the sense that a missing folder must not crash the run,
// but an entry without them is not a valid entry.
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'), 'screenshots/');
}

// The dossier is the graded artifact: build it with the vendored library and
// the scorer's own caps (reference/gate.json). Only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse: more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files. app/ counts beside /output's own 1000-entry
// cap, its screenshots/ and dossier.json.
let dossier;
try {
  dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
} catch (err) {
  process.stderr.write('worldstats: buildDossier refused the entry: ' + err.message + '\n');
  process.exit(1);
}

try {
  writeFileSync(join(out, 'dossier.json'), dossier);
} catch (err) {
  process.stderr.write('worldstats: could not write dossier.json: ' + err.message + '\n');
  process.exit(1);
}

process.stdout.write('worldstats: wrote ' + join(out, 'dossier.json') + ' (' + dossier.length + ' bytes)\n');
