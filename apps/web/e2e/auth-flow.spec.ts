import { expect, test } from '@playwright/test';

const isLive = process.env.E2E_LIVE === 'true';

test.describe('Live Auth & Onboarding Flow', () => {
  test.skip(!isLive, 'Requires E2E_LIVE=true with PostgreSQL and NestJS API running');

  test('registers a new user, completes onboarding wizard, and lands on dashboard', async ({
    page,
  }) => {
    const unique = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const username = `cuber_${unique}`;
    const email = `cuber_${unique}@example.com`;
    const password = 'Password123!';

    await page.goto('/register');
    await page.locator('#reg-username').fill(username);
    await page.locator('#reg-email').fill(email);
    await page.locator('#reg-password').fill(password);
    await page.locator('button[type="submit"]').click();

    // Expect redirect into onboarding or dashboard
    await page.waitForURL(/\/(onboarding)?$/, { timeout: 15_000 });

    if (page.url().endsWith('/onboarding')) {
      // Step 0: Welcome -> Next
      await page.getByRole('button', { name: /Tiếp tục|Bắt đầu/i }).click();
      // Step 1: Experience level
      await page.getByText('Biết xoay cơ bản').click();
      await page.getByRole('button', { name: /Tiếp tục/i }).click();
      // Step 2: Daily goal
      await page.getByText('10 phút / ngày').click();
      await page.getByRole('button', { name: /Tiếp tục/i }).click();
      // Step 3: Finish
      await page.getByRole('button', { name: /Hoàn tất|Vào học/i }).click();
      await page.waitForURL(/\/$/, { timeout: 15_000 });
    }

    await expect(page.locator('body')).toContainText(username);
  });
});
