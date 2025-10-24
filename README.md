# Playwright project

This repository contains a minimal Playwright Test setup.

Try it:

```bash
# install dependencies
npm install

# install browsers
npx playwright install

# run tests
npm test

# view html report
npm run test:report

Allure reporting (macOS):

Install the Allure CLI (recommended via Homebrew):

```bash
# install brew if you don't have it: https://brew.sh/
brew install allure
```

After running tests, generate and open an Allure report:

```bash
# run tests (this will create allure-results via the allure-playwright reporter)
npm test

# generate the HTML report
npm run allure:generate

# open the report in your browser
npm run allure:open
```
```
