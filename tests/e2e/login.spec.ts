const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 500 });
  const page = await browser.newPage();

  console.log('Navigating to login page...');
  await page.goto('http://127.0.0.1:8000/');

  console.log('Filling email...');
  await page.locator('#email').fill('AI_Noah@goimago.com');

  console.log('Filling password...');
  await page.locator('#password').fill('PW_Noah123!');

  console.log('Clicking Sign In...');
  await page.locator('button[type="submit"]').click();

  console.log('Waiting for redirect to /matches...');
  await page.waitForURL('**/matches', { timeout: 15000 });

  console.log('Login successful! Taking screenshot...');
  await page.screenshot({ path: 'tests/e2e/login-success.png', fullPage: true });

  console.log('Screenshot saved to tests/e2e/login-success.png');

  // Keep browser open for 5 seconds so user can see
  await page.waitForTimeout(5000);
  await browser.close();
  console.log('Done!');
})();
