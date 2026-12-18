import { expect, test } from '@playwright/test';

// The service worker can bypass Playwright's network interception.
test.use({ serviceWorkers: 'block' });

test('Clean keeps the expanded sidebar usable when an icon is blocked', async ({ page }) => {
  // Start away from the directory so the first icon loads from the menu.
  await page.addInitScript(() => localStorage.setItem('it-tools-theme', 'clean'));
  await page.route(/\/Bolt(?:-[\w-]+)?\.js(?:\?.*)?$/, (route) => route.abort('blockedbyclient'));
  let documents = 0;
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      documents++;
    }
  });

  await page.goto('/about');
  const menu = page.getByRole('button', { name: 'Toggle menu' });
  const fallback = page.locator('.menu-icon-item .tool-icon-fallback').first();
  await menu.click();
  await page.getByRole('button', { name: 'Expand All Tools' }).click();
  await expect(fallback).toBeVisible();

  // The expanded state survives a refresh, including the failing import.
  await page.reload();
  await menu.click();
  await expect(fallback).toBeVisible();
  await page.locator('.menu-link[href="/voltage-0-10v-converter"]').click();
  await expect(page.locator('.tool-header')).toBeVisible();
  expect(documents).toBe(2);
});
