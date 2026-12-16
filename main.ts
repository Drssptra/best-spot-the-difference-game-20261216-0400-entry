// Twin Lanterns — Spot the Difference (Node 22, standard library only).
// The game is this directory's game/ folder: one static index.html with four
// hand-drawn canvas scenes (Kyoto lantern street, coral reef temple, orbital
// greenhouse, desert caravan oasis), ten differences per scene, no network
// requests and no external assets. This program hands the entry in: it copies
// game/ and screenshots/ from beside this file to /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json there with
// the vendored make.fun library. It runs as an unprivileged user and never
// chmods the output directory itself.
//
// Play locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: at most 4 screenshots of at most 256 KiB each, bounded
// game/ file count, total size and path length, and a text budget for the
// dossier the judge reads.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Twin Lanterns handed in: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
