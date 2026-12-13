import { expect, test } from '@playwright/test';

test('starts the Three.js bootstrap scene', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#slice-objective')).toHaveText(/Find and read the neighborhood notice/);
  await expect(page.locator('#game-canvas canvas')).toBeVisible();
  await expect(page.getByLabel('Graphics quality')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A short walk through the neighborhood' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin the walk' }).click();
  await expect(page.locator('#game-canvas')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
});

test('saves the selected graphics quality', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the walk' }).click();
  await page.getByLabel('Graphics quality').selectOption('high');
  await expect(page.getByLabel('Graphics quality')).toHaveValue('high');
  await page.reload();
  await expect(page.getByLabel('Graphics quality')).toHaveValue('high');
});

test('walks to the neighborhood notice and completes the slice', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the walk' }).click();
  await expect(page.locator('#game-canvas')).toBeFocused();
  await page.keyboard.down('d');
  await expect(page.locator('#slice-controls')).toHaveText(/Follow the storefront/);
  await expect(page.getByRole('button', { name: /Read the notice/ })).toBeVisible({ timeout: 5000 });
  await page.keyboard.up('d');
  await page.keyboard.press('e');
  await expect(page.getByRole('heading', { name: 'Notice read' })).toBeVisible();
  await expect(page.getByText(/Everyone is welcome/)).toBeVisible();
});

test('shows a clear road failure and supports retry and pause', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Begin the walk' }).click();
  await expect(page.locator('#game-canvas')).toBeFocused();
  await page.keyboard.down('s');
  await expect(page.getByRole('heading', { name: 'You reached the road' })).toBeVisible({ timeout: 5000 });
  await page.keyboard.up('s');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'You reached the road' })).toBeHidden();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible();
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeHidden();
  await expect(page.locator('#game-canvas')).toBeFocused();
});

test('lets experienced players skip tips without skipping the game', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip tips' }).click();
  await expect(page.getByRole('heading', { name: 'A short walk through the neighborhood' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.locator('#slice-objective')).toHaveText(/Find and read the neighborhood notice/);
});
