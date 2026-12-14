// Generates the concept scene images once, through Vercel AI Gateway.
// Runs before `next build` (see "prebuild" in package.json) and skips any
// image that already exists in /public/generated, so nothing regenerates on
// page load and committed images are never paid for twice.
//
// Needs AI_GATEWAY_API_KEY in the environment (or a Vercel OIDC token when
// building on Vercel). Without it the script logs a note and exits cleanly;
// the site then shows labeled placeholder panels.

import { existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { experimental_generateImage as generateImage } from 'ai';
import { SCENES } from '../lib/scenes.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'generated');
mkdirSync(outDir, { recursive: true });

const force = process.argv.includes('--force');
const todo = SCENES.filter((s) => force || !existsSync(join(outDir, s.file)));

if (!todo.length) {
  console.log('[images] All scene images already exist. Skipping.');
  process.exit(0);
}
if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
  console.warn(`[images] No AI_GATEWAY_API_KEY set. Skipping ${todo.length} scene(s); placeholders will show.`);
  process.exit(0);
}

async function crop(buf, [rw, rh]) {
  const img = sharp(buf);
  const { width, height } = await img.metadata();
  let w = width, h = Math.round((width * rh) / rw);
  if (h > height) { h = height; w = Math.round((height * rw) / rh); }
  return img
    .extract({ left: Math.round((width - w) / 2), top: Math.round((height - h) / 2), width: w, height: h })
    .webp({ quality: 82 })
    .toBuffer();
}

let failed = 0;
for (const s of todo) {
  try {
    console.log(`[images] Generating ${s.id} (${s.size})...`);
    const { image } = await generateImage({
      model: 'openai/gpt-image-1',
      prompt: s.prompt,
      size: s.size,
      providerOptions: { openai: { quality: 'high' } },
    });
    const out = await crop(Buffer.from(image.uint8Array), s.ratio);
    await sharp(out).toFile(join(outDir, s.file));
    console.log(`[images] Saved public/generated/${s.file}`);
  } catch (err) {
    failed++;
    console.error(`[images] ${s.id} failed: ${err?.message || err}`);
  }
}
// Never fail the deploy over a concept image.
if (failed) console.warn(`[images] ${failed} scene(s) failed; placeholders will show for those.`);
