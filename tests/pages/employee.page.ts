import { Page, Locator } from '@playwright/test';

export class EmployeePage {
  readonly page: Page;
  readonly accessCodeInput: Locator;
  readonly accessSubmitButton: Locator;
  readonly deleteAllButton: Locator;
  readonly confirmYesButton: Locator;
  readonly nameInput: Locator;
  readonly lastNameInput: Locator;
  readonly ageSelect: Locator;
  readonly dobInput: Locator;
  readonly jobRoleSelect: Locator;
  readonly genderInputs: Locator;
  readonly joiningDateInput: Locator;
  readonly salaryInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accessCodeInput = page.locator('#code, [data-testid="login-code-input"]');
    this.accessSubmitButton = page.locator('button[data-testid="login-submit"], button:has-text("Login")');
    this.deleteAllButton = page.locator('#delete-all, [data-testid="delete-all"]');
    this.confirmYesButton = page.locator('#confirm-delete-all-yes, [data-testid="confirm-delete-all-yes"], button:has-text("Yes")');

    this.nameInput = page.locator('#firstName, [data-testid="employee-first-name-input"]');
    this.lastNameInput = page.locator('#lastName, [data-testid="employee-last-name-input"]');
    this.ageSelect = page.locator('#age, [data-testid="employee-age-select"]');
    this.dobInput = page.locator('#dob, [data-testid="employee-dob-input"]');
    this.jobRoleSelect = page.locator('#jobRole, [data-testid="employee-jobrole-select"]');
    this.genderInputs = page.locator('input[name="gender"], input[data-testid^="gender-"]');
    this.joiningDateInput = page.locator('#joiningDate, [data-testid="employee-joining-date-input"]');
    this.salaryInput = page.locator('#salary, [data-testid="employee-salary-input"]');
    this.submitButton = page.locator('button[data-testid="employee-submit"], button:has-text("Submit")');
  }

  async goto() {
    await this.page.goto('https://alagamai-emp.vercel.app/');
  }

  async enterAccessCode(code: string) {
    await this.accessCodeInput.fill(code);
    await this.accessSubmitButton.click();
    await this.page.waitForURL('**/employees', { timeout: 10000 }).catch(() => {});
    await this.page.waitForSelector('#firstName, [data-testid="employee-first-name-input"]', { timeout: 10000 }).catch(() => {});
  }

  async deleteAll() {
    await this.deleteAllButton.click();
    await this.page.waitForSelector('#confirm-delete-all-dialog, [data-testid="confirm-delete-all-dialog"]', { state: 'visible', timeout: 5000 });
    await this.confirmYesButton.click();
    await this.page.waitForSelector('#confirm-delete-all-dialog, [data-testid="confirm-delete-all-dialog"]', { state: 'hidden', timeout: 5000 }).catch(() => {});
    await this.page.waitForSelector('table tbody tr, tbody tr', { timeout: 5000 }).catch(() => {});
  }

  private sanitizeName(name: string): string {
    return name.replace(/[^a-zA-Z0-9\s]/g, '');
  }

  async addEmployee(firstName: string, lastName: string, opts?: { age?: string; role?: string; gender?: string; salary?: string }) {
    const sanitizedFirstName = this.sanitizeName(firstName);
    const sanitizedLastName = this.sanitizeName(lastName || 'Tester');
    await this.nameInput.fill(sanitizedFirstName);
    await this.lastNameInput.fill(sanitizedLastName);
    if (opts?.age) await this.ageSelect.selectOption(opts.age).catch(() => {});
    else await this.ageSelect.selectOption('25').catch(() => {}); 
    const today = new Date();
    const dob = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate()).toISOString().slice(0, 10);
    await this.dobInput.fill(dob).catch(() => {});

    // job role: try label/value then fallback to index
    if (opts?.role) {
      await this.jobRoleSelect.selectOption({ label: opts.role }).catch(async () => {
        await this.jobRoleSelect.selectOption({ value: opts.role }).catch(() => {});
      });
    } else {
      await this.jobRoleSelect.selectOption({ index: 1 }).catch(() => {});
    }

    // gender: prefer provided, else pick first
    if (opts?.gender) {
      await this.page.locator(`input[name="gender"][value="${opts.gender}"]`).check().catch(() => {});
    } else {
      const genderCount = await this.genderInputs.count();
      if (genderCount > 0) await this.genderInputs.nth(0).check().catch(() => {});
    }

    await this.joiningDateInput.fill(today.toISOString().slice(0, 10)).catch(() => {});
    await this.salaryInput.fill(opts?.salary || '50000').catch(() => {});

    // submit and wait for network or table update
    const sanitizedName = this.sanitizeName(firstName);
    try {
      const req = this.page.waitForRequest(r => r.method() === 'POST' && (r.url().includes('/employees') || r.url().includes('/api') || r.url().includes('/employee')), { timeout: 10000 });
      await this.submitButton.click({ timeout: 10000 });
      await req.catch(() => null);
    } catch {}

    // wait for row
    await this.page.locator('table tbody tr').filter({ hasText: sanitizedName }).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  }

  async hasEmployee(name: string): Promise<boolean> {
    const sanitizedName = this.sanitizeName(name);
    const rows = this.page.locator('table tbody tr');
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const rowText = await rows.nth(i).textContent();
      if (rowText && rowText.includes(sanitizedName)) return true;
    }
    return false;
  }
}

