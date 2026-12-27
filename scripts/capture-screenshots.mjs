/**
 * Refresh the screenshots used in README.md.
 *
 * 1. Start the local site: `npm run dev`
 * 2. In another terminal: `node scripts/capture-screenshots.mjs`
 *
 * On Windows the script uses the installed Microsoft Edge; elsewhere it uses
 * Playwright's Chromium. Set SAY_IT_URL to screenshot a different URL.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(here, '../docs/screenshots');
const baseURL = process.env.SAY_IT_URL || 'http://127.0.0.1:5173';
const channel =
  process.env.PLAYWRIGHT_CHANNEL ||
  (process.platform === 'win32' ? 'msedge' : undefined);

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ channel, headless: true });

async function preparePage(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.clear();
    return document.fonts.ready;
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

// 1. Home — desktop, clean slate. The extra height shows the level tabs and intro.
{
  const { context, page } = await preparePage({ width: 1440, height: 1220 });
  await page.screenshot({
    path: path.join(outputDir, 'home-desktop.png'),
    animations: 'disabled',
  });
  await context.close();
}

// 2. Immersive emergency kit over the home page.
{
  const { context, page } = await preparePage({ width: 1440, height: 1000 });
  await page.locator('.site-header .kit-button').click();
  await page.getByRole('dialog').waitFor();
  await page.screenshot({
    path: path.join(outputDir, 'emergency-kit.png'),
    animations: 'disabled',
  });
  await context.close();
}

// 3. Practice — first phrase, before recording.
{
  const { context, page } = await preparePage({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: /开始今天 10 分钟/ }).click();
  await page.locator('.practice-card').waitFor();
  await page.screenshot({
    path: path.join(outputDir, 'practice-desktop.png'),
    animations: 'disabled',
  });
  await context.close();
}

// 4. Progress — a believable week of practice, then the progress view.
{
  const { context, page } = await preparePage({ width: 1440, height: 1000 });
  await page.evaluate(() => {
    const now = new Date();
    const key = (offset) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    const iso = (offset, hour = 10) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour).toISOString();
    const dailyRecordings = {
      [key(-6)]: 3,
      [key(-5)]: 2,
      [key(-4)]: 4,
      [key(-2)]: 2,
      [key(-1)]: 3,
      [key(0)]: 1,
    };
    localStorage.setItem(
      'say-it-progress-v1',
      JSON.stringify({
        version: 1,
        completedUnits: {
          'robot-control': {
            completedAt: iso(-7),
            lastPracticedAt: iso(-7),
            nextReviewAt: iso(-1, 0),
            reviews: 1,
          },
          'robot-embedded': {
            completedAt: iso(-3),
            lastPracticedAt: iso(-3),
            nextReviewAt: iso(1, 0),
            reviews: 0,
          },
        },
        activityDays: Object.keys(dailyRecordings),
        recordingCount: 15,
        totalRecordingMs: 60_000,
        dailyRecordings,
      }),
    );
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '我的进步', exact: true }).click();
  await page.locator('.progress-page').waitFor();
  await page.screenshot({
    path: path.join(outputDir, 'progress-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
  await context.close();
}

// 5. Home — mobile, including the whole hero and today's sentence card.
{
  const { context, page } = await preparePage({ width: 390, height: 844 });
  const height = await page.locator('.hero').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return Math.ceil(rect.bottom + window.scrollY + 16);
  });
  await page.screenshot({
    path: path.join(outputDir, 'home-mobile.png'),
    fullPage: true,
    clip: { x: 0, y: 0, width: 390, height },
    animations: 'disabled',
  });
  await context.close();
}

// 6. My Answers — armed only with the generic example bank from the repo.
{
  const { context, page } = await preparePage({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: '我的回答', exact: true }).click();
  await page
    .locator('.answers-file-input')
    .setInputFiles(path.join(outputDir, '../answer-bank.example.json'));
  await page.locator('.answer-list-card').first().waitFor();
  await page.screenshot({
    path: path.join(outputDir, 'answers-demo.png'),
    animations: 'disabled',
  });
  await context.close();
}

await browser.close();
console.log(`Screenshots refreshed in ${outputDir}`);
