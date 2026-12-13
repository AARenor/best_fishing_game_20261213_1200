// Fishing game submission builder for make.fun best-fishing-game-20261213-1200
// Builds the game dossier from game files and screenshots

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create output directory structure
mkdirSync(outputDirectory, { recursive: true });

// Copy game files to output
const gameSourcePath = join(repositoryRoot, 'game');
const gameOutputPath = join(outputDirectory, 'game');
cpSync(gameSourcePath, gameOutputPath, { recursive: true });

// Copy screenshots to output
mkdirSync(join(outputDirectory, 'screenshots'), { recursive: true });
const screenshotsSourcePath = join(repositoryRoot, 'screenshots');
if (existsSync(screenshotsSourcePath)) {
  cpSync(screenshotsSourcePath, join(outputDirectory, 'screenshots'), { recursive: true });
}

// Dossier configuration - same caps as the scorer uses
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Build the dossier using the make.fun library
try {
  const dossierJson = buildDossier(outputDirectory, dossierCaps);
  writeFileSync(
    join(outputDirectory, 'dossier.json'),
    dossierJson,
  );
  console.log('Dossier built successfully');
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Dossier build failed:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
