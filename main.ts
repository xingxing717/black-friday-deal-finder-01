// Deal Sift — Black Friday 2026 entrypoint (Node 22, standard library only).
//
// What this does, and nothing else:
//   1. Copies this entry's app/ (the static deal-finder site) and screenshots/
//      (real renders of that site) into the output directory.
//   2. Writes dossier.json there with make.fun's vendored buildDossier, using
//      the competition's caps, so the scorer can check the hand-in.
//
// Run it from the entry root, or anywhere, with an optional output override:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Without the variable it writes to /output, the grader's directory.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The caps from the competition's gate: at most 4 screenshots of 256 KiB each,
// at most 993 entries / 16 MiB under app/, and 160 KiB of first-load text.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function entryRoot(): string {
  return fileURLToPath(new URL('.', import.meta.url));
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
}

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Refuse to hand in a half-built entry: the site and its renders must exist.
function checkInputs(root: string): void {
  const index = join(root, 'app', 'index.html');
  if (!statSync(index, { throwIfNoEntry: false })?.isFile()) {
    fail(`missing app/index.html at ${index}`);
  }
  const shots = join(root, 'screenshots');
  if (!existsSync(shots) || readdirSync(shots).length === 0) {
    fail(`no screenshots in ${shots}`);
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function main(): void {
  const root = entryRoot();
  const out = outputDir();
  checkInputs(root);

  mkdirSync(out, { recursive: true });
  copyTree(join(root, 'app'), join(out, 'app'));
  copyTree(join(root, 'screenshots'), join(out, 'screenshots'));

  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(out, 'screenshots')).length;
  console.log(`wrote ${join(out, 'dossier.json')} (${dossier.length} bytes, ${shotCount} screenshots)`);
}

main();
