/**
 * Regenerate the bundled demonstration audio with Microsoft Edge neural voices.
 *
 * Requirements:
 *   python -m pip install edge-tts
 *
 * Usage:
 *   npm run audio
 *
 * Set EDGE_TTS_PYTHON to a Python executable if `python` is not on your PATH.
 * Use `npm run audio -- --force` to overwrite existing clips.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const curriculum = JSON.parse(
  await readFile(path.join(root, 'src/data/curriculum.json'), 'utf8'),
);
const outputDir = path.join(root, 'public/audio');
await mkdir(outputDir, { recursive: true });

const jobs = [];
for (const unit of curriculum.units) {
  for (const phrase of unit.phrases) {
    jobs.push({ id: `${phrase.id}-normal`, text: phrase.text, rate: '-8%' });
    jobs.push({ id: `${phrase.id}-slow`, text: phrase.text, rate: '-24%' });
  }
  jobs.push({
    id: `${unit.id}-challenge`,
    text: unit.challenge.sample,
    rate: '-8%',
  });
  jobs.push({
    id: `${unit.id}-challenge-slow`,
    text: unit.challenge.sample,
    rate: '-24%',
  });
}
for (const phrase of curriculum.firstAid) {
  jobs.push({ id: `${phrase.id}-normal`, text: phrase.text, rate: '-8%' });
  jobs.push({ id: `${phrase.id}-slow`, text: phrase.text, rate: '-24%' });
}

const force = process.argv.includes('--force');
const python = process.env.EDGE_TTS_PYTHON || 'python';
let generated = 0;
let skipped = 0;

for (const [index, job] of jobs.entries()) {
  const file = path.join(outputDir, `${job.id}.mp3`);
  if (!force && existsSync(file)) {
    skipped += 1;
    continue;
  }
  console.log(`[${index + 1}/${jobs.length}] ${job.id}`);
  const result = spawnSync(
    python,
    [
      '-m',
      'edge_tts',
      `--voice=${curriculum.voice}`,
      `--rate=${job.rate}`,
      `--text=${job.text}`,
      `--write-media=${file}`,
    ],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) {
    throw new Error(
      `Could not generate ${job.id}. Install edge-tts (python -m pip install edge-tts) and check your connection.`,
    );
  }
  generated += 1;
}

console.log(`Done: ${generated} generated, ${skipped} already existed (${jobs.length} total).`);
