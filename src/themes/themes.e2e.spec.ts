import { expect, test } from '@playwright/test';

test('theme and color mode persist independently without resetting the open tool', async ({ page }) => {
  await page.goto('/color-contrast-checker');
  const root = page.locator('html');
  const foreground = page.locator('#label-forecolor');
  await expect(root).toHaveAttribute('data-theme', 'original');
  await foreground.fill('#445566');

  await page.getByRole('button', { name: 'Theme', exact: true }).click();
  await page.getByText('Clean', { exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'clean');
  await expect(foreground).toHaveValue('#445566');

  await page.getByRole('button', { name: 'Toggle dark/light mode' }).click();
  await page.getByText('Dark', { exact: true }).click();
  await expect(root).toHaveClass(/dark/);
  await page.reload();
  await expect(foreground).toBeVisible();
  await expect(root).toHaveAttribute('data-theme', 'clean');
  await expect(root).toHaveClass(/dark/);

  await page.getByRole('button', { name: 'Theme', exact: true }).click();
  await page.getByText('Original', { exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'original');
  await expect(root).toHaveClass(/dark/);
});

test('the mobile menu can switch themes and filter the directory', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('button', { name: 'Theme', exact: true }).click();
  await page.getByText('Clean', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Web');
  await expect(page.locator('.directory-tile a[href="/color-contrast-checker"]')).toBeVisible();
});
