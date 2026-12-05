import { expect, test } from '@playwright/test';

const PUBLIC_APP_ROUTES = [
  '/',
  '/learn',
  '/lesson/1-1-1',
  '/timer',
  '/practice',
  '/explore',
  '/leaderboard',
  '/statistics',
  '/login',
  '/register',
] as const;

const PROTECTED_ROUTES = ['/onboarding', '/settings', '/profile', '/achievements'] as const;

test.describe('CubiLingo Route Smoke Suite', () => {
  for (const route of PUBLIC_APP_ROUTES) {
    test(`renders public route ${route} without runtime errors`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));

      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBeLessThan(500);
      await expect(page.locator('body')).toBeVisible();
      expect(pageErrors).toEqual([]);
    });
  }

  test('redirects /lessons to /learn', async ({ page }) => {
    await page.goto('/lessons', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/learn$/);
  });

  for (const route of PROTECTED_ROUTES) {
    test(`redirects unauthenticated ${route} to /login`, async ({ page }) => {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(new RegExp(`/login\\?next=${encodeURIComponent(route)}`));
    });
  }
});
