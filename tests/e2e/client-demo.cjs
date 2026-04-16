/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║                   GO-IMAGO CLIENT DEMO                         ║
 * ║              Two-Window Real-Time Chat Demo                    ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║                                                                ║
 * ║  This script automates a full demo of the Go-Imago app:       ║
 * ║                                                                ║
 * ║  1. Opens TWO browser windows side by side                    ║
 * ║  2. Olivia logs in (left), James logs in (right)              ║
 * ║  3. Both browse their matches and view profiles               ║
 * ║  4. Both enter the same chat room                             ║
 * ║  5. Olivia sends a message                                    ║
 * ║  6. James sees it in real-time and replies                    ║
 * ║  7. They exchange a few messages — real-time proven!          ║
 * ║                                                                ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║                                                                ║
 * ║  BEFORE RUNNING — Start these 3 terminals:                    ║
 * ║                                                                ║
 * ║  Terminal 1:  cd go-imago && php artisan serve                ║
 * ║               --host=127.0.0.1 --port=8000                    ║
 * ║                                                                ║
 * ║  Terminal 2:  cd go-imago && npm run dev                      ║
 * ║                                                                ║
 * ║  Terminal 3:  cd go-imago/socket-server && npm start          ║
 * ║                                                                ║
 * ║  Then run:                                                     ║
 * ║    cd go-imago                                                 ║
 * ║    node tests/e2e/client-demo.cjs                             ║
 * ║                                                                ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { chromium } = require('C:/Users/camil/AppData/Roaming/npm/node_modules/playwright');

// ── Configuration ──────────────────────────────────────────────────
const BASE_URL = 'http://127.0.0.1:8000';
const CHAT_ROOM_HASH = 'a8c8a998da74619524437af79617b9b895711c34'; // "Chat with AI_Amelia"
const SLOW_MO = 300;       // Delay between Playwright actions (ms)
const PAUSE = 2500;        // Pause between demo steps so client can follow
const LONG_PAUSE = 4000;   // Longer pause for important moments
const TYPING_DELAY = 80;   // Delay per character when typing messages (feels natural)

// ── Test Accounts ──────────────────────────────────────────────────
const OLIVIA = {
  name: 'Olivia',
  email: 'AI_Olivia@goimago.com',
  password: 'PW_Olivia123!',
};

const JAMES = {
  name: 'James',
  email: 'AI_James@goimago.com',
  password: 'PW_James123!',
};

// ── Helpers ────────────────────────────────────────────────────────

function log(step, msg) {
  const time = new Date().toLocaleTimeString();
  console.log(`  [${time}]  Step ${step} — ${msg}`);
}

async function pause(ms = PAUSE) {
  await new Promise(r => setTimeout(r, ms));
}

async function typeSlowly(locator, text) {
  await locator.click();
  await locator.pressSequentially(text, { delay: TYPING_DELAY });
}

// ── Main Demo Flow ─────────────────────────────────────────────────

(async () => {
  console.log('');
  console.log('  ┌─────────────────────────────────────────────┐');
  console.log('  │         GO-IMAGO — LIVE DEMO STARTING       │');
  console.log('  │                                             │');
  console.log('  │   Left window:  Olivia                      │');
  console.log('  │   Right window: James                       │');
  console.log('  └─────────────────────────────────────────────┘');
  console.log('');

  // Launch browser
  const browser = await chromium.launch({
    headless: false,
    slowMo: SLOW_MO,
  });

  // ── Create two browser contexts (separate sessions) ──
  const ctxOlivia = await browser.newContext({ viewport: { width: 700, height: 850 } });
  const ctxJames = await browser.newContext({ viewport: { width: 700, height: 850 } });

  const pageOlivia = await ctxOlivia.newPage();
  const pageJames = await ctxJames.newPage();

  // Position windows side by side using CDP
  const cdpOlivia = await pageOlivia.context().newCDPSession(pageOlivia);
  const cdpJames = await pageJames.context().newCDPSession(pageJames);

  await cdpOlivia.send('Browser.setWindowBounds', {
    windowId: (await cdpOlivia.send('Browser.getWindowForTarget')).windowId,
    bounds: { left: 50, top: 50, width: 720, height: 900 },
  });
  await cdpJames.send('Browser.setWindowBounds', {
    windowId: (await cdpJames.send('Browser.getWindowForTarget')).windowId,
    bounds: { left: 790, top: 50, width: 720, height: 900 },
  });

  // ════════════════════════════════════════════════════════════════
  //  PHASE 1: LOGIN — Both users log in
  // ════════════════════════════════════════════════════════════════

  log(1, `Opening login page on both windows...`);
  await Promise.all([
    pageOlivia.goto(BASE_URL),
    pageJames.goto(BASE_URL),
  ]);
  await pause();

  // Olivia logs in (left window)
  log(2, `${OLIVIA.name} logging in (left window)...`);
  await pageOlivia.locator('#email').fill(OLIVIA.email);
  await pageOlivia.locator('#password').fill(OLIVIA.password);
  await pause(1000);
  await pageOlivia.locator('button[type="submit"]').click();
  await pageOlivia.waitForURL('**/matches', { timeout: 15000 });
  log(2, `${OLIVIA.name} logged in!`);
  await pause();

  // James logs in (right window)
  log(3, `${JAMES.name} logging in (right window)...`);
  await pageJames.locator('#email').fill(JAMES.email);
  await pageJames.locator('#password').fill(JAMES.password);
  await pause(1000);
  await pageJames.locator('button[type="submit"]').click();
  await pageJames.waitForURL('**/matches', { timeout: 15000 });
  log(3, `${JAMES.name} logged in!`);
  await pause();

  // ════════════════════════════════════════════════════════════════
  //  PHASE 2: BROWSE MATCHES
  // ════════════════════════════════════════════════════════════════

  log(4, `Both users seeing their matches...`);
  await pause(LONG_PAUSE);

  // Olivia clicks on a match profile
  log(5, `${OLIVIA.name} clicking on a match profile...`);
  await pageOlivia.locator('a[href^="/matches/"]').first().click();
  await pageOlivia.waitForURL('**/matches/*', { timeout: 15000 });
  await pause(LONG_PAUSE);

  // James clicks on a match profile
  log(6, `${JAMES.name} clicking on a match profile...`);
  await pageJames.locator('a[href^="/matches/"]').first().click();
  await pageJames.waitForURL('**/matches/*', { timeout: 15000 });
  await pause(LONG_PAUSE);

  // Scroll both profiles to show content
  log(7, `Scrolling through profiles...`);
  await Promise.all([
    pageOlivia.evaluate(() => window.scrollBy(0, 400)),
    pageJames.evaluate(() => window.scrollBy(0, 400)),
  ]);
  await pause(LONG_PAUSE);

  // ════════════════════════════════════════════════════════════════
  //  PHASE 3: OPEN CHAT ROOM
  // ════════════════════════════════════════════════════════════════

  log(8, `Both users opening the chat room...`);
  await pageOlivia.goto(`${BASE_URL}/chat/${CHAT_ROOM_HASH}`);
  await pause(1500);
  await pageJames.goto(`${BASE_URL}/chat/${CHAT_ROOM_HASH}`);
  await pause(LONG_PAUSE);
  log(8, `Chat room open on both windows!`);

  // ════════════════════════════════════════════════════════════════
  //  PHASE 4: REAL-TIME CHAT EXCHANGE
  // ════════════════════════════════════════════════════════════════

  const chatInput = 'input[placeholder="Type a message..."]';
  const sendBtn = 'button[type="submit"]';

  // --- Message 1: Olivia says hello ---
  log(9, `${OLIVIA.name} is typing...`);
  await typeSlowly(pageOlivia.locator(chatInput), 'Hey James! How are you doing today?');
  await pause(1500);

  log(10, `${OLIVIA.name} sends the message...`);
  await pageOlivia.locator(sendBtn).click();
  await pause(LONG_PAUSE);

  // --- Message 2: James replies ---
  log(11, `${JAMES.name} sees the message and types a reply...`);
  await typeSlowly(pageJames.locator(chatInput), "Hey Olivia! I'm doing great, thanks for asking!");
  await pause(1500);

  log(12, `${JAMES.name} sends the reply...`);
  await pageJames.locator(sendBtn).click();
  await pause(LONG_PAUSE);

  // --- Message 3: Olivia responds ---
  log(13, `${OLIVIA.name} sees the reply and responds...`);
  await typeSlowly(pageOlivia.locator(chatInput), 'Awesome! Love the real-time chat feature');
  await pause(1500);
  await pageOlivia.locator(sendBtn).click();
  await pause(LONG_PAUSE);

  // --- Message 4: James sends final message ---
  log(14, `${JAMES.name} sends a final message...`);
  await typeSlowly(pageJames.locator(chatInput), 'Me too! This app is really well built');
  await pause(1500);
  await pageJames.locator(sendBtn).click();
  await pause(LONG_PAUSE);

  // ════════════════════════════════════════════════════════════════
  //  PHASE 5: SCREENSHOTS
  // ════════════════════════════════════════════════════════════════

  log(15, `Taking final screenshots...`);
  await pageOlivia.screenshot({ path: 'tests/e2e/demo-olivia-final.png', fullPage: true });
  await pageJames.screenshot({ path: 'tests/e2e/demo-james-final.png', fullPage: true });

  // ════════════════════════════════════════════════════════════════
  //  DONE — Keep open for client to explore
  // ════════════════════════════════════════════════════════════════

  console.log('');
  console.log('  ┌─────────────────────────────────────────────┐');
  console.log('  │         DEMO COMPLETE — Chat is live!       │');
  console.log('  │                                             │');
  console.log('  │   Both windows will stay open for 2 min     │');
  console.log('  │   You can type manually to keep chatting    │');
  console.log('  │                                             │');
  console.log('  │   Press Ctrl+C to close anytime             │');
  console.log('  └─────────────────────────────────────────────┘');
  console.log('');

  // Keep browsers open for 2 minutes so client can interact manually
  await pause(120000);

  await browser.close();
  console.log('  Browsers closed. Screenshots saved in tests/e2e/');
})();
