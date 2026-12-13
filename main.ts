// Fishing Quest - Entry point for make.fun best fishing game bounty
// Builds the complete fishing game to /output directory with screenshots and dossier

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Get current directory and output directory for the build
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate that we have the necessary directories
if (!existsSync(join(here, 'game'))) {
  console.error('Error: game/ directory not found');
  process.exit(1);
}

// Create output directory structure
mkdirSync(out, { recursive: true });

// Copy game files to output
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

// Set up screenshots directory
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Configure dossier caps for this competition
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Build and write dossier for judge evaluation
try {
  const dossierPath = join(out, 'dossier.json');
  const dossierContent = buildDossier(out, caps);
  writeFileSync(dossierPath, dossierContent);
  
  // Verify the dossier was created successfully
  if (!existsSync(dossierPath)) {
    console.error('Error: dossier.json was not created');
    process.exit(1);
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exit(1);
}

// Helper function to report refusal details
function refusalReport(dir: string, gamePath: string, caps: DossierCaps, error: DossierError) {
  const refusals = error.refusals();
  const checks = [
    'game_files',
    'references',
    'screenshots',
    'dossier_matches',
    'js_parses',
  ];
  const lines = [];
  for (const check of checks) {
    const refusal = refusals.find(r => r.detail.check === check);
    if (refusal) {
      const lines_in_detail = refusal.detail.message.split('\n');
      lines.push(`${check}:`);
      for (const line of lines_in_detail) {
        lines.push(`  ${line}`);
      }
    }
  }
  return lines.join('\n');
}
