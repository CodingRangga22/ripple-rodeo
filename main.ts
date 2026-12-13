// RIPPLE RODEO — hand-in program for make.fun's "Make the best fishing game" bounty (Node 22, standard library only).
// The game is game/: plain static files (index.html + ES modules, art drawn on canvas, sound synthesized with
// WebAudio, no network). This program copies game/ and screenshots/ to the output folder and writes dossier.json
// with the kit's unchanged vendor/makefun-game.ts. Deterministic: it only copies files and calls buildDossier.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 160 KiB of judge source text, 4 screenshots of at most 256 KiB, the game/ tree limits.
const scorerCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryFiles(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

function writeDossier(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, scorerCaps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

copyEntryFiles();
writeDossier();
