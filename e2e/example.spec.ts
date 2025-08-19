import { test, expect } from '@playwright/test';

test('has title and header', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Bedrock BPM Lite/);

  // Expects the heading "Sales Pipeline" to be visible.
  await expect(page.getByRole('heading', { name: 'Sales Pipeline' })).toBeVisible();
});
