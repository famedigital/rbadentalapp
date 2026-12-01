import { expect, test } from '@playwright/test';

test('landing + doctor demo login opens suite', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Staff Sign In|Role & Facility Login/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Doctor — Endodontics/i }).click();
  await expect(page).toHaveURL(/\/suite/);
});
