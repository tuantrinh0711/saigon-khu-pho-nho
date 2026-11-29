import { expect, test } from '@playwright/test';

test('starts the Three.js bootstrap scene', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText(/The game scene is ready/);
  await expect(page.locator('#game-canvas canvas')).toBeVisible();
  await expect(page.getByLabel('Graphics quality')).toBeVisible();
});

test('saves the selected graphics quality', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Graphics quality').selectOption('high');
  await expect(page.getByLabel('Graphics quality')).toHaveValue('high');
  await page.reload();
  await expect(page.getByLabel('Graphics quality')).toHaveValue('high');
});
