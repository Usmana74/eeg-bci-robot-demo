import { test, expect } from '@playwright/test';

test('the app can be installed and has its offline files', async ({ page, request }) => {
  await page.goto('/index.html');
  const href = await page.getAttribute('link[rel="manifest"]', 'href');
  expect(href).toBeTruthy();
  const manifest = await (await request.get('/' + href)).json();
  expect(manifest.name).toContain('Brain');
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  expect((await request.get('/sw.js')).ok()).toBeTruthy();
});
