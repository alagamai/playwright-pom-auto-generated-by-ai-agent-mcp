import { test } from '@playwright/test';
import fs from 'fs';

test('dump dialog after clicking delete all', async ({ page }) => {
  await page.goto('https://alagamai-emp.vercel.app/');
  await page.fill('#code', '1234');
  await page.click('button[data-testid="login-submit"]');
  await page.waitForURL('**/employees', { timeout: 10000 });
  await page.waitForLoadState('networkidle');

  // click Delete All
  await page.click('#delete-all');
  // wait for a dialog element
  await page.waitForSelector('[role="dialog"], dialog, [data-testid="confirm-dialog"]', { timeout: 5000 }).catch(() => {});
  const html = await page.content();
  await fs.promises.mkdir('tmp', { recursive: true });
  await fs.promises.writeFile('tmp/delete-dialog.html', html, 'utf8');
});
