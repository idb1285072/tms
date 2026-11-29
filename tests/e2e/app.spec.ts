import { expect, test } from '@playwright/test';

test.describe('Master Cottage E2E & Mobile Audit', () => {
  test('renders 360x800px student shell with zero horizontal overflow and zero external CDN requests', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /Ready to practice/i })).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);

    // Verify all 6 student bottom tabs exist
    const nav = page.getByRole('navigation', { name: /student navigation/i });
    for (const label of ['Home', 'ICT Lab', 'Grammar', 'Math', 'Exams', 'Profile']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible();
    }

    // StudentGuard protects /ict when unauthenticated
    await nav.getByRole('link', { name: 'ICT Lab', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Student Sign In/i })).toBeVisible();

    expect(externalRequests).toEqual([]);
  });

  test('renders Teacher Dashboard on desktop 1280x800px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/teacher');
    await expect(page.getByRole('heading', { name: /Teacher Dashboard/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Pending Student Approvals/i })).toBeVisible();
  });
});
