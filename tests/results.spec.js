import { test, expect } from '@playwright/test';

test('results page draws both charts with the real numbers', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/results.html');
  await expect(page.locator('#c1 svg')).toBeVisible();
  await expect(page.locator('#c2 svg rect')).toHaveCount(9);
  await expect(page.locator('#stats')).toContainText('58.1%');
  expect(errors).toEqual([]);
});
