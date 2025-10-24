import { test } from '@playwright/test';
import fs from 'fs';

test('dump employees page after login', async ({ page }) => {
  await page.goto('https://alagamai-emp.vercel.app/');
  await page.fill('#code', '1234');
  await page.click('button[data-testid="login-submit"]');
  // wait for navigation to employees page
  await page.waitForURL('**/employees', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  const html = await page.content();
  await fs.promises.mkdir('tmp', { recursive: true });
  await fs.promises.writeFile('tmp/after-login.html', html, 'utf8');
});
