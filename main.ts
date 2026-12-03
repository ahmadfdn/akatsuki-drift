// AKATSUKI DRIFT — Deterministic Node 22 entrypoint for best-racing-game-20261202-2000.
// Copies offline static game/ and 4 1280x720 screenshots/ into MAKEFUN_OUTPUT_DIR (default /output)
// with deterministic sorting and canonical permissions, then emits dossier.json via vendor/makefun-game.ts.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_ROOT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const AKATSUKI_DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeDeterministically(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true, mode: 0o755 });
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeDeterministically(srcPath, dstPath);
    } else if (entry.isFile()) {
      const content = readFileSync(srcPath);
      writeFileSync(dstPath, content, { mode: 0o644 });
    }
  }
}

function packageEntry(): void {
  if (!existsSync(OUTPUT_ROOT)) {
    mkdirSync(OUTPUT_ROOT, { recursive: true, mode: 0o755 });
  }

  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');

  copyTreeDeterministically(gameSrc, join(OUTPUT_ROOT, 'game'));
  if (existsSync(shotsSrc)) {
    copyTreeDeterministically(shotsSrc, join(OUTPUT_ROOT, 'screenshots'));
  } else {
    mkdirSync(join(OUTPUT_ROOT, 'screenshots'), { recursive: true, mode: 0o755 });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_ROOT, AKATSUKI_DOSSIER_CAPS);
    writeFileSync(join(OUTPUT_ROOT, 'dossier.json'), dossierBytes, { mode: 0o644 });
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`AKATSUKI DRIFT dossier rejected (${err.limit ?? 'validation'}): ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

packageEntry();
