import { test, expect } from '@playwright/test';

test('T300 live demo loads without console errors', async ({ page }) => {
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('https://abhishekbhatt8077-ux.github.io/swoc-issue-finder-demo/', { waitUntil: 'load' });
  await expect(page.locator('#hero-title')).toBeVisible();
  await expect(page.locator('#popular-skills button').first()).toBeVisible();
  expect(errors).toEqual([]);
});
