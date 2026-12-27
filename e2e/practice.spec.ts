import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'say-it-progress-v1';

function watchRuntimeErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function clearSavedProgress(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function recordCurrentStep(page: Page): Promise<void> {
  await page.getByRole('button', { name: '开始录音', exact: true }).click();
  await expect(page.getByRole('button', { name: '结束录音', exact: true })).toBeVisible();
  await page.waitForTimeout(650);
  await page.getByRole('button', { name: '结束录音', exact: true }).click();
  await expect(page.locator('audio.recorded-audio')).toBeVisible();
  await expect(page.locator('audio.recorded-audio')).toHaveAttribute('src', /^blob:/);
  await expect(page.locator('.record-card__flag')).toContainText('已开口');
}

async function completeWithRecordings(page: Page): Promise<void> {
  for (let index = 0; index < 4; index += 1) {
    await recordCurrentStep(page);
    await page.getByRole('button', { name: '下一句', exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: '换你开口说。', level: 2 })).toBeVisible();
  await expect(page.locator('.sample-card')).toHaveCount(0);
  await recordCurrentStep(page);
  await expect(page.locator('.sample-card')).toBeVisible();
  await expect(page.locator('.sample-card__adapt')).toBeVisible();
  await page.getByRole('button', { name: '完成本课', exact: true }).click();
}

test('visitors can open the emergency kit and close it with Escape', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await clearSavedProgress(page);

  await expect(page).toHaveTitle(/开口说 · Say It/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('先开口');
  await expect(page.locator('.level-tab')).toHaveCount(5);
  await expect(page.locator('.level-tab.is-active')).toContainText('机器人专业英语');
  await expect(page.locator('.unit-card')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /开始今天 10 分钟/ })).toBeVisible();

  await page.locator('.site-header .kit-button').click();
  const kit = page.getByRole('dialog');
  await expect(kit).toBeVisible();
  await expect(kit.locator('.kit-item')).toHaveCount(4);
  await expect(kit).toContainText("Sorry, I don't understand.");
  await expect(kit).toContainText('How do I say it in English?');

  await page.keyboard.press('Escape');
  await expect(kit).toBeHidden();
  expect(errors).toEqual([]);
});

test('learners can switch between the five levels and the choice is remembered', async ({
  page,
}) => {
  const errors = watchRuntimeErrors(page);
  await clearSavedProgress(page);

  await expect(page.locator('.level-tab')).toHaveCount(5);
  await expect(page.locator('.level-tab.is-active')).toContainText('机器人专业英语');
  await expect(page.locator('.unit-card')).toHaveCount(6);
  await expect(page.locator('.unit-card').first().locator('h3')).toHaveText('自动控制原理');
  await expect(page.locator('.hero__level')).toContainText('L5');

  await page.locator('.level-tab').filter({ hasText: '复试冲刺' }).click();
  await expect(page.locator('.level-tab.is-active')).toContainText('复试冲刺');
  await expect(page.locator('.unit-card')).toHaveCount(4);
  await expect(page.locator('.unit-card').first().locator('h3')).toHaveText('观点题：两面来看');
  await expect(page.locator('.hero__level')).toContainText('L4');

  await page.reload();
  await expect(page.locator('.level-tab.is-active')).toContainText('复试冲刺');
  await expect(page.locator('.unit-card').first().locator('h3')).toHaveText('观点题：两面来看');

  await page.locator('.level-tab').filter({ hasText: '基础开口' }).click();
  await expect(page.locator('.unit-card')).toHaveCount(6);
  await expect(page.locator('.unit-card').first().locator('h3')).toHaveText('第一次见面');
  await expect(page.locator('.hero__level')).toContainText('L1');

  await page.getByRole('button', { name: '我的进步', exact: true }).click();
  await expect(page.locator('.progress-level-summary')).toContainText('L1 · 基础开口');
  await expect(page.locator('.progress-unit')).toHaveCount(6);
  await page.locator('.progress-unit').first().getByRole('button', { name: /开始练习/ }).click();
  await expect(page.getByRole('heading', { name: '第一次见面', level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a beginner can listen, record every sentence, finish a lesson, and keep progress', async ({
  page,
  baseURL,
}) => {
  const errors = watchRuntimeErrors(page);
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await clearSavedProgress(page);

  await page.getByRole('button', { name: /开始今天 10 分钟/ }).click();
  await expect(page).toHaveTitle(/自动控制原理 · 开口说/);
  await expect(page.getByRole('heading', { name: '自动控制原理', level: 1 })).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: "A control system adjusts a device's behavior to reach a desired goal.",
      level: 2,
    }),
  ).toBeVisible();

  // Bundled audio plays in the page and toggles its pressed state.
  const normalAudio = page.getByRole('button', { name: /正常示范/ });
  await normalAudio.click();
  await expect(normalAudio).toHaveAttribute('aria-pressed', 'true');
  await normalAudio.click();
  await expect(normalAudio).toHaveAttribute('aria-pressed', 'false');

  await completeWithRecordings(page);
  await expect(
    page.getByRole('heading', { name: '这一课，说下来了。', level: 1 }),
  ).toBeVisible();
  await expect(page.locator('.completion-stats')).toContainText('5');

  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), STORAGE_KEY);
  expect(saved.recordingCount).toBe(5);
  expect(saved.completedUnits['robot-control'].reviews).toBe(0);
  expect(saved.activityDays).toHaveLength(1);

  await page.getByRole('button', { name: '回到今天', exact: true }).click();
  await expect(page.locator('.hero__stats > div').nth(0).locator('strong')).toHaveText('1');
  await expect(page.locator('.hero__stats > div').nth(1).locator('strong')).toHaveText('4');
  await expect(page.locator('.hero__stats > div').nth(2).locator('strong')).toHaveText('5');
  await expect(page.locator('.unit-card').first().locator('.unit-card__status')).toContainText(
    '已学完',
  );
  await expect(page.getByRole('button', { name: /继续第 02 课/ })).toBeVisible();

  await page.reload();
  await expect(page.locator('.hero__stats > div').nth(1).locator('strong')).toHaveText('4');
  await expect(page.locator('.unit-card').first()).toHaveClass(/is-completed/);

  await page.getByRole('button', { name: '我的进步', exact: true }).click();
  await expect(page.getByRole('heading', { name: /每一次开口/ })).toBeVisible();
  await expect(
    page.locator('.badge-card').filter({ hasText: '复试起步' }),
  ).toHaveClass(/is-unlocked/);
  await expect(
    page.locator('.badge-card').filter({ hasText: '复试通关' }),
  ).toHaveClass(/is-locked/);

  const externalRequests = requests.filter(
    (url) =>
      !url.startsWith(baseURL ?? 'http://127.0.0.1:4174') &&
      !url.startsWith('blob:') &&
      !url.startsWith('data:'),
  );
  expect(externalRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('due reviews advance the review date, and resetting progress requires confirmation', async ({
  page,
}) => {
  const errors = watchRuntimeErrors(page);
  await page.goto('/');
  await page.evaluate((key) => {
    const now = new Date();
    const dayKey = (offset: number) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    const iso = (offset: number, hour = 10) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour).toISOString();
    const yesterday = iso(-1, 0);
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        completedUnits: {
          'robot-control': {
            completedAt: iso(-3),
            lastPracticedAt: iso(-3),
            nextReviewAt: yesterday,
            reviews: 0,
          },
        },
        activityDays: [dayKey(-2), dayKey(-1), dayKey(0)],
        recordingCount: 4,
        totalRecordingMs: 8400,
        dailyRecordings: { [dayKey(-2)]: 2, [dayKey(-1)]: 1, [dayKey(0)]: 1 },
      }),
    );
  }, STORAGE_KEY);
  await page.reload();

  await expect(page.locator('.review-banner')).toBeVisible();
  await expect(page.locator('.review-banner')).toContainText('该复习了');
  await expect(page.getByRole('button', { name: /复习第 01 课/ }).first()).toBeVisible();
  await page.locator('.review-banner').getByRole('button').click();

  await expect(page.locator('.practice-progress__meta')).toContainText('复习 · L5 机器人专业英语');
  await expect(page.locator('.practice-progress__meta')).toContainText('短句 1 / 4');

  await completeWithRecordings(page);
  await expect(page.getByRole('heading', { name: '又开口一次，记得更牢了。', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: '看看我的进步', exact: true }).click();

  const reviewed = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), STORAGE_KEY);
  expect(reviewed.completedUnits['robot-control'].reviews).toBe(1);
  expect(new Date(reviewed.completedUnits['robot-control'].nextReviewAt).getTime()).toBeGreaterThan(Date.now());
  const firstUnit = page.locator('.progress-unit').first();
  await expect(firstUnit).toHaveClass(/is-done/);
  await expect(firstUnit.locator('.progress-unit__review')).toContainText('下次复习：');
  await expect(firstUnit.locator('.progress-unit__review')).not.toContainText('今天该复习');

  await page.getByRole('button', { name: '重置学习进度', exact: true }).click();
  const resetDialog = page.getByRole('dialog');
  await expect(resetDialog).toContainText('要重置学习进度吗？');
  await resetDialog.getByRole('button', { name: '先不重置', exact: true }).click();
  await expect(resetDialog).toBeHidden();
  await expect(page.locator('.progress-unit.is-done')).toHaveCount(1);

  await page.getByRole('button', { name: '重置学习进度', exact: true }).click();
  await resetDialog.getByRole('button', { name: '确认重置', exact: true }).click();
  await expect(resetDialog).toBeHidden();
  await expect(page.locator('.progress-unit.is-done')).toHaveCount(0);
  await expect(page.locator('.data-panel__notice')).toHaveText('学习记录已重置。');
  await expect
    .poll(() =>
      page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').completedUnits, STORAGE_KEY),
    )
    .toEqual({});
  await page.reload();
  await expect(page.locator('.progress-unit.is-done')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('on a phone, learners can skip without a microphone and still keep the lesson', async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await clearSavedProgress(page);
  const noOverflow = async () => {
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.viewport);
  };
  await noOverflow();

  await page.getByRole('button', { name: /开始今天 10 分钟/ }).click();
  await expect(
    page.getByRole('heading', {
      name: "A control system adjusts a device's behavior to reach a desired goal.",
      level: 2,
    }),
  ).toBeVisible();
  await noOverflow();

  for (let index = 0; index < 4; index += 1) {
    await page.getByRole('button', { name: /先跳过，下一句/ }).click();
  }
  await expect(page.getByRole('heading', { name: '换你开口说。', level: 2 })).toBeVisible();
  await expect(page.getByRole('button', { name: '完成本课', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: /没法录音？直接完成/ }).click();
  await expect(
    page.getByRole('heading', { name: '先收藏，下次再开口。', level: 1 }),
  ).toBeVisible();
  await noOverflow();

  await page.getByRole('button', { name: '回到今天', exact: true }).click();
  await expect(page.locator('.hero__stats > div').nth(0).locator('strong')).toHaveText('0');
  await expect(page.locator('.hero__stats > div').nth(1).locator('strong')).toHaveText('4');
  await noOverflow();

  await page.getByRole('button', { name: '我的进步', exact: true }).click();
  await expect(page.locator('.badge-card').filter({ hasText: '复试起步' })).toHaveClass(/is-unlocked/);
  await expect(page.locator('.badge-card').filter({ hasText: '第一声' })).toHaveClass(/is-locked/);
  await noOverflow();
  expect(errors).toEqual([]);
});

