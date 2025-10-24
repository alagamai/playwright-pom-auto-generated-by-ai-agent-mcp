import { test, expect } from '@playwright/test';
import { EmployeePage } from './pages/employee.page';
import fs from 'fs';

function randomString(len = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  let s = '';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

test('access, delete all, add new employee', async ({ page }) => {
  // attach listeners for debugging
  try {
    await page.context().tracing.start({ screenshots: false, snapshots: false });
  } catch {}
  const logs: string[] = [];
  page.on('console', m => logs.push(`console:${m.type()}:${m.text()}`));
  page.on('pageerror', e => logs.push(`pageerror:${e.message}`));
  page.on('crash', () => logs.push('page:crash'));
  page.on('close', () => logs.push('page:close'));

  const emp = new EmployeePage(page);
  await emp.goto();

  // enter access code
  await emp.enterAccessCode('1234');

  // dump page HTML for debugging selectors
  try {
    await fs.promises.mkdir('tmp', { recursive: true });
    const html = await page.content();
    await fs.promises.writeFile('tmp/after-login.html', html, 'utf8');
  } catch (e) {
    // ignore
  }

  // delete all employees
  await emp.deleteAll();

  // add new employee
  const name = `auto-${randomString(6)}`;
  const email = `${randomString(6)}@example.com`;
  // use a valid role label present in the app's options (e.g. 'Developer')
  await emp.addEmployee(name, email, { role: 'Developer' });

  // verify employee is visible on page
  await expect.poll(async () => await emp.hasEmployee(name), {
    timeout: 5000,
    message: 'expected employee to appear'
  }).toBeTruthy();

  // write logs
  try {
    const fs = await import('fs');
    await fs.promises.mkdir('tmp', { recursive: true });
    await fs.promises.writeFile('tmp/debug-log.txt', logs.join('\n'), 'utf8');
  } catch {}
});
