// Twin Harbor entry program (Node 22, no dependencies).
// Copies game/ and screenshots/ from beside this file into the output
// directory (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json with the kit's buildDossier, byte for byte as the
// gate rebuilds it. Running it twice writes identical bytes: it removes
// only the subfolders it owns inside the output, never the output itself.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
for (const name of ["game", "screenshots"]) {
  const dest = join(out, name);
  rmSync(dest, { recursive: true, force: true });
  const src = join(here, name);
  if (existsSync(src)) cpSync(src, dest, { recursive: true });
  else mkdirSync(dest, { recursive: true });
}

// The scorer's caps for this competition: only text_max_bytes shapes the
// dossier bytes; the rest refuse what the scorer would refuse anyway.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log("Twin Harbor: game/, screenshots/ and dossier.json written to " + out);
