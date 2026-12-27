import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const demoBank = {
  version: 1,
  title: 'E2E 演示回答库',
  answers: [
    {
      id: 'demo-project',
      zhTitle: '示例问题一：讲一个小项目',
      question: 'Tell me about a small project.',
      targetSeconds: 40,
      keywords: ['goal', 'my role', 'result'],
      answer:
        'Last semester, I worked on a small line-following robot with two classmates. Our goal was to make it follow a line reliably.\n\nI was responsible for the control program and testing. This project taught me how to turn a simple idea into a working system.',
      notes: ['把项目名称、你的职责和结果换成真实经历。'],
      references: [
        { label: 'Example reference', url: 'https://example.com/reference' },
      ],
    },
    {
      id: 'demo-pid',
      zhTitle: '示例问题二：解释一个控制器',
      question: 'What is a simple feedback controller?',
      targetSeconds: 30,
      keywords: ['feedback', 'error', 'correction'],
      answer:
        'A feedback controller compares the measured output with a desired value. It uses the difference, or error, to decide how much correction to apply.\n\nSimple controllers are widely used, but they may not perform well for every system.',
      notes: ['如果被问到实际参数，只说真实做过的实验。'],
    },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('private answers can be imported, practiced, exported, and never need an account', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.getByRole('button', { name: '我的回答', exact: true }).click();
  await expect(page.getByRole('heading', { name: '把你的经历，说成自己的答案。' })).toBeVisible();
  await expect(page.locator('.empty-vault')).toBeVisible();
  await expect(page.locator('.answer-list-card')).toHaveCount(0);
  await expect(page.locator('.answers-lock')).toContainText('只保存在这台设备');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: '导入本机回答库', exact: true }).click(),
  ]);
  await chooser.setFiles({
    name: 'demo-answers.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(demoBank)),
  });

  await expect(page.locator('.answers-notice.is-success')).toContainText('已导入 2 题');
  await expect(page.locator('.answer-list-card')).toHaveCount(2);
  await expect(page.locator('.answers-list-head')).toContainText('E2E 演示回答库');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem('say-it-personal-answers-v1');
    return raw ? JSON.parse(raw) : null;
  });
  expect(stored.answers).toHaveLength(2);
  expect(stored.answers[0].id).toBe('demo-project');

  await page.reload();
  await page.getByRole('button', { name: '我的回答', exact: true }).click();
  await expect(page.locator('.answer-list-card')).toHaveCount(2);

  await page.getByRole('button', { name: '练这题：示例问题一：讲一个小项目' }).click();
  await expect(
    page.getByRole('heading', { name: 'Tell me about a small project.', level: 1 }),
  ).toBeVisible();
  await expect(page.locator('.answer-script-card')).toHaveCount(0);
  await expect(page.locator('.answer-keywords')).toContainText('my role');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: '开始录音', exact: true }).click();
  await page.waitForTimeout(650);
  await page.getByRole('button', { name: '结束录音', exact: true }).click();
  await expect(page.locator('audio.recorded-audio')).toBeVisible();
  await expect(page.locator('audio.recorded-audio')).toHaveAttribute('src', /^blob:/);
  await expect(page.locator('.answer-script-card')).toBeVisible();
  await expect(page.locator('.answer-script')).toContainText('line-following robot');
  await expect(page.locator('.record-card__flag')).toContainText('已开口');
  await page.getByRole('button', { name: '播放我的录音', exact: true }).click();
  await expect
    .poll(() =>
      page
        .locator('audio.recorded-audio')
        .evaluate((element) => (element as HTMLAudioElement).currentTime),
    )
    .toBeGreaterThan(0);

  await page.getByRole('button', { name: '下一题', exact: true }).click();
  await expect(
    page.getByRole('heading', {
      name: 'What is a simple feedback controller?',
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.locator('.answer-script-card')).toHaveCount(0);
  await page.getByRole('button', { name: /先自己说一遍，再看我的答案/ }).click();
  await expect(page.locator('.answer-script')).toContainText('desired value');
  await page.getByRole('button', { name: /完成，回到题目列表/ }).click();
  await expect(page.locator('.answer-list-card')).toHaveCount(2);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /导出备份/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('my-interview-answers.json');
  const exported = JSON.parse(readFileSync(await download.path(), 'utf8'));
  expect(exported.answers).toHaveLength(2);
  expect(exported.answers[1].id).toBe('demo-pid');

  const [brokenChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: '更新本机回答库', exact: true }).click(),
  ]);
  await brokenChooser.setFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{broken'),
  });
  await expect(page.locator('.answers-notice.is-error')).toContainText('不是有效的 JSON');
  await expect(page.locator('.answer-list-card')).toHaveCount(2);

  expect(errors).toEqual([]);
});
