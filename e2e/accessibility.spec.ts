import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('home and emergency kit have no detectable WCAG A/AA violations', async ({ page }) => {
  const home = await new AxeBuilder({ page }).analyze();
  expect(home.violations).toEqual([]);

  await page.locator('.site-header .kit-button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const kit = await new AxeBuilder({ page }).analyze();
  expect(kit.violations).toEqual([]);
});

test('the practice screen has no detectable WCAG A/AA violations', async ({ page }) => {
  await page.getByRole('button', { name: /开始今天 10 分钟/ }).click();
  await expect(
    page.getByRole('heading', {
      name: "A control system adjusts a device's behavior to reach a desired goal.",
      level: 2,
    }),
  ).toBeVisible();
  const practice = await new AxeBuilder({ page }).analyze();
  expect(practice.violations).toEqual([]);
});

test('completion and progress views have no detectable WCAG A/AA violations', async ({ page }) => {
  await page.getByRole('button', { name: /开始今天 10 分钟/ }).click();
  for (let index = 0; index < 4; index += 1) {
    await page.getByRole('button', { name: /先跳过，下一句/ }).click();
  }
  await page.getByRole('button', { name: /没法录音？直接完成/ }).click();
  await expect(
    page.getByRole('heading', { name: '先收藏，下次再开口。', level: 1 }),
  ).toBeVisible();
  const completion = await new AxeBuilder({ page }).analyze();
  expect(completion.violations).toEqual([]);

  await page.getByRole('button', { name: '看看我的进步', exact: true }).click();
  await expect(page.getByRole('heading', { name: /每一次开口/ })).toBeVisible();
  const progress = await new AxeBuilder({ page }).analyze();
  expect(progress.violations).toEqual([]);
});
