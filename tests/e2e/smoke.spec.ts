import { expect, test } from '@playwright/test';

test('game loads, renders frames and logs no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForFunction(() => (window.__GAME__?.frames ?? 0) > 10, null, { timeout: 15_000 });
  expect(errors).toEqual([]);
});
