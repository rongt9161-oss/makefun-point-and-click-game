// The Last Light of Marrow Bay — the hand-in program (Node 22, standard
// library only). It gathers the playable game (game/) and its screenshots
// (screenshots/) into the output directory and writes the dossier the judge
// reads, using the kit's vendored library. It writes the same bytes every
// time it runs: nothing here reads the clock or rolls dice.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for this bounty: text capped at 160 KiB, at most four
// screenshots of at most 256 KiB each, the game tree under 993 entries and
// 48 MiB, and no game path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function copyTree(from: string, to: string): void {
  if (!existsSync(from)) fail(`missing ${from} — the entry needs game/ and screenshots/ beside main.ts`);
  // A fresh copy each run: clear any previous output tree first, so a stale
  // file from an earlier run can never ride along into the dossier.
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

/** A short report of what is wrong with the tree, for the refusal message. */
function treeReport(dir: string): string[] {
  const lines: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir)) lines.push('game/ is missing');
  else {
    let entries = 0;
    let bytes = 0;
    const walk = (d: string): void => {
      for (const name of readdirSync(d)) {
        const p = join(d, name);
        const st = statSync(p);
        entries += 1;
        if (st.isDirectory()) walk(p);
        else if (st.isFile()) bytes += st.size;
      }
    };
    walk(gameDir);
    if (entries > caps.game_max_files!) lines.push(`game/ holds ${entries} entries (max ${caps.game_max_files})`);
    if (bytes > caps.game_max_bytes!) lines.push(`game/ holds ${bytes} bytes (max ${caps.game_max_bytes})`);
    if (!existsSync(join(gameDir, 'index.html'))) lines.push('game/index.html is missing');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) lines.push('screenshots/ is missing');
  else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length === 0) lines.push('screenshots/ holds no image');
    if (shots.length > 4) lines.push(`screenshots/ holds ${shots.length} images (max 4)`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) lines.push(`screenshots/${name} is ${size} bytes (max 262144)`);
    }
  }
  return lines;
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'game'), join(out, 'game'));
copyTree(join(here, 'screenshots'), join(out, 'screenshots'));

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const report = treeReport(out);
  const detail = report.length > 0 ? report.map((l) => `  ${l}`).join('\n') : '  (no further detail — see the refusal below)';
  fail(`no dossier.json written: buildDossier refuses this entry:\n${detail}\n(buildDossier stopped at: ${err.message})`);
}

console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
