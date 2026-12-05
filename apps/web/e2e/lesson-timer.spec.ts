import { expect, test } from '@playwright/test';

const isLive = process.env.E2E_LIVE === 'true';

test.describe('Live Lesson Quiz & WCA Timer Flow', () => {
  test.skip(!isLive, 'Requires E2E_LIVE=true with PostgreSQL and seeded NestJS API running');

  test('opens /learn and completes lesson 1-1-1', async ({ page }) => {
    await page.goto('/learn');
    await expect(page.locator('body')).toContainText(/DẤU THẬP TRẮNG|Ký Hiệu/i);

    await page.goto('/lesson/1-1-1');
    await expect(page.locator('body')).toContainText(/R/);

    // Select first answer option and click check
    await page.getByText('Mặt Phải (Right)').click();
    await page.getByRole('button', { name: /Kiểm tra/i }).click();
    await expect(page.locator('body')).toContainText(/Chính xác|HOÀN THÀNH/i);
  });

  test('opens /timer, switches 2x2-5x5, and records a solve via Spacebar hold/release', async ({
    page,
  }) => {
    await page.goto('/timer');

    for (const badge of ['2×2', '4×4', '5×5', '3×3']) {
      await page.getByRole('button', { name: new RegExp(badge) }).click();
    }

    // Disable 15s inspection if toggle is on, or hold Spacebar to trigger ready -> release -> stop
    const inspectionSwitch = page.getByRole('switch').first();
    if (await inspectionSwitch.isVisible()) {
      const checked = await inspectionSwitch.getAttribute('aria-checked');
      if (checked === 'true') {
        await inspectionSwitch.click();
      }
    }

    await page.keyboard.down('Space');
    await page.waitForTimeout(350);
    await page.keyboard.up('Space');
    await page.waitForTimeout(250);
    await page.keyboard.press('Space');

    await expect(page.locator('body')).toContainText(/0\.\d{2}/);
  });
});
