import { expect, test } from '@playwright/test';

test('landing + doctor demo login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Hospital Management/i })).toBeVisible();
  await page.getByRole('link', { name: 'Sign in' }).first().click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByRole('button', { name: /Doctor — Endodontics/i }).click();
  await expect(page.getByRole('heading', { name: /Doctor command/i })).toBeVisible();
});
