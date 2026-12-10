import { test, expect } from '@playwright/test';

test('a signed-in visitor plays the demo and the session is saved to the profile', async ({ page }) => {
  await page.goto('/signup.html');
  await page.fill('#name', 'Demo Player');
  await page.fill('#email', `player${Date.now()}@example.com`);
  await page.fill('#pw', 'longenough1');
  await page.fill('#pw2', 'longenough1');
  await page.click('#go');
  await page.waitForURL('**/profile.html');

  await page.goto('/index.html');
  await expect(page.locator('#acct')).toHaveText('My profile');
  await page.click('#auto');
  // wait until at least one trial is decoded
  await expect.poll(async () => Number((await page.innerText('#tally')).split('/')[1]), { timeout: 45_000, intervals: [1000] }).toBeGreaterThan(0);
  await page.click('.utab[data-u="s2"]');          // switching person saves the session of the first one
  await page.goto('/profile.html');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await expect(page.locator('#s-count')).toHaveText('1');
});
