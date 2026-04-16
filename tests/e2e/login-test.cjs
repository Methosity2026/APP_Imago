const { chromium } = require('C:/Users/camil/AppData/Roaming/npm/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 400 });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  // ── Step 1: Login ──
  console.log('1. Navigating to login page...');
  await page.goto('http://127.0.0.1:8000/');
  await page.waitForTimeout(1000);

  console.log('2. Filling email...');
  await page.locator('#email').fill('AI_Noah@goimago.com');

  console.log('3. Filling password...');
  await page.locator('#password').fill('PW_Noah123!');

  console.log('4. Clicking Sign In...');
  await page.locator('button[type="submit"]').click();

  console.log('5. Waiting for redirect to /matches...');
  await page.waitForURL('**/matches', { timeout: 15000 });

  // Wait for matches to load (spinner to disappear)
  console.log('6. Waiting for matches to load...');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'tests/e2e/step1-matches.png', fullPage: true });
  console.log('   Screenshot: step1-matches.png');

  // ── Step 2: Click on the first match ──
  console.log('7. Clicking on the first match card...');
  const firstMatch = page.locator('a[href^="/matches/"]').first();
  await firstMatch.click();

  console.log('8. Waiting for match profile to load...');
  await page.waitForURL('**/matches/*', { timeout: 15000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'tests/e2e/step2-profile.png', fullPage: true });
  console.log('   Screenshot: step2-profile.png');

  // ── Step 3: Open existing chat room ──
  console.log('9. Navigating to existing chat room...');
  await page.goto('http://127.0.0.1:8000/chat/a8c8a998da74619524437af79617b9b895711c34');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'tests/e2e/step3-chatroom.png', fullPage: true });
  console.log('   Screenshot: step3-chatroom.png');

  // ── Step 4: Type and send "hello" ──
  console.log('10. Typing "hello"...');
  await page.locator('input[placeholder="Type a message..."]').fill('hello');
  await page.waitForTimeout(500);

  console.log('11. Sending message...');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'tests/e2e/step4-hello-sent.png', fullPage: true });
  console.log('   Screenshot: step4-hello-sent.png');

  console.log('\nAll done! Keeping browser open for 10 seconds...');
  await page.waitForTimeout(10000);
  await browser.close();
  console.log('Browser closed. Check tests/e2e/ for screenshots.');
})();
