#!/usr/bin/env node
// Builds every theme file in os-theme/ from the site's design tokens (astro/src/styles/tokens).
// The tokens are read, never written: change a colour there, then run `node os-theme/generate.mjs`.
// `--check` exits 1 when a generated file is out of date with the tokens.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPalette } from './gen/palette.mjs';
import { outputs } from './gen/outputs.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, '..', 'astro', 'src', 'styles', 'tokens');
const css = ['colors.css', 'paper.css', 'typography.css', 'spacing.css']
  .map((f) => readFileSync(join(tokensDir, f), 'utf8'))
  .join('\n');

const palette = buildPalette(css);
const check = process.argv.includes('--check');
let stale = 0;
for (const [rel, body] of Object.entries(outputs(palette))) {
  const file = join(here, rel);
  if (check) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== body) {
      console.error(`stale: ${rel}`);
      stale++;
    }
    continue;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}
for (const line of palette.report) console.log(line);
if (palette.failures.length) {
  for (const f of palette.failures) console.error(`contrast: ${f}`);
  process.exit(1);
}
if (check && stale) process.exit(1);
console.log(check ? 'os-theme: generated files match the tokens' : 'os-theme: written');
