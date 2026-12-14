// Fishing Day Entry Builder
// Builds and packages the Fishing Day game for the make.fun bounty
//
// This script:
// 1. Copies the game/ folder with all static files and ES modules
// 2. Copies screenshot files from real browser renders
// 3. Builds the dossier.json with game metadata for the judge
//
// Usage: MAKEFUN_OUTPUT_DIR=out node main.ts (or /output in the grader)
// Local: node serve.ts --port 8080, then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create output directory and copy game files
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

// Copy screenshots
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Game size constraints from the kit
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Build the dossier
try {
  const dossierContent = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossierContent);
  console.log('✓ Entry built successfully');
  console.log(`  Game files: game/`);
  console.log(`  Screenshots: screenshots/ (3 images)`);
  console.log(`  Dossier: dossier.json`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  
  // Report any dossier build errors
  console.error('✗ Dossier build failed:');
  console.error(err.message);
  process.exitCode = 1;
}
