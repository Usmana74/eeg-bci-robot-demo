import { test, expect } from '@playwright/test';

// These tests run in "local mode" (no Supabase keys), which uses the same pages and the same api.js.
const unique = () => `user${Date.now()}${Math.floor(Math.random() * 1e4)}@example.com`;

test('sign-up form checks the input before sending it', async ({ page }) => {
  await page.goto('/signup.html');
  await page.click('#go');
  await expect(page.locator('#msg')).toContainText('full name');
  await page.fill('#name', 'Test User');
  await page.fill('#email', 'not-an-email');
  await page.click('#go');
  await expect(page.locator('#msg')).toContainText('valid email');
  await page.fill('#email', unique());
  await page.fill('#pw', 'short');
  await page.fill('#pw2', 'short');
  await page.click('#go');
  await expect(page.locator('#msg')).toContainText('8 characters');
  await page.fill('#pw', 'longenough1');
  await page.fill('#pw2', 'different11');
  await page.click('#go');
  await expect(page.locator('#msg')).toContainText('not the same');
});

test('sign up, sign out, wrong password, sign in', async ({ page }) => {
  const email = unique();
  await page.goto('/signup.html');
  await page.fill('#name', 'Test User');
  await page.fill('#email', email);
  await page.fill('#pw', 'longenough1');
  await page.fill('#pw2', 'longenough1');
  await page.click('#go');
  await page.waitForURL('**/profile.html');
  await expect(page.locator('#who')).toHaveText('Test User');

  page.once('dialog', (d) => d.accept());
  await page.click('#out');
  await page.waitForURL('**/index.html');

  await page.goto('/login.html');
  await page.fill('#email', email);
  await page.fill('#pw', 'wrongpass99');
  await page.click('#go');
  await expect(page.locator('#msg')).toContainText('Wrong email or password');

  await page.fill('#pw', 'longenough1');
  await page.click('#go');
  await page.waitForURL('**/profile.html');
  await expect(page.locator('#mail')).toHaveText(email);
});

test('profile page needs a login', async ({ page }) => {
  await page.goto('/login.html');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/profile.html');
  await page.waitForURL('**/login.html');
});

test('duplicate email is refused', async ({ page }) => {
  const email = unique();
  const fill = async () => {
    await page.goto('/signup.html');
    await page.fill('#name', 'Twice');
    await page.fill('#email', email);
    await page.fill('#pw', 'longenough1');
    await page.fill('#pw2', 'longenough1');
    await page.click('#go');
  };
  await fill();
  await page.waitForURL('**/profile.html');
  await page.evaluate(() => { const db = JSON.parse(localStorage.getItem('bci_mock_db_v1')); db.current = null; localStorage.setItem('bci_mock_db_v1', JSON.stringify(db)); });
  await fill();
  await expect(page.locator('#msg')).toContainText('already registered');
});
