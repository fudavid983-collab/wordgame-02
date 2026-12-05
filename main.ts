import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const projectDir = import.meta.dirname;
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const caps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(projectDir, directory), join(outputDir, directory), { recursive: true });
}

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`Wrote dossier.json to ${outputDir} (${dossier.byteLength} bytes).`);
