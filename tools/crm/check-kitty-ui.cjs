const assert = require('node:assert/strict');
const path = require('node:path');
const { browser, page } = require('./browser-fixture.cjs');

(async () => {
  const browserInstance = await browser();
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844, isMobile: true, hasTouch: true }, { width: 320, height: 700, isMobile: true, hasTouch: true }]) {
      const { page: tab, context } = await page(browserInstance, viewport);
      if (viewport.width === 320) await tab.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await tab.evaluateOnNewDocument(() => {
        window.__kittyUiMode = 'calendar';
        const original = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = new URL(typeof input === 'string' ? input : input.url, location.origin);
          if (url.pathname === '/api/chat' && init?.method === 'POST') {
            const base = { conversationId: 'browser-only-fixture', emote: 'happy', quickReplies: [], isTakenOver: false };
            if (window.__kittyUiMode === 'failure') return Response.json({ error: 'Kitty is temporarily unavailable. Please call the studio.' }, { status: 503 });
            if (window.__kittyUiMode === 'booking') return Response.json({ ...base, reply: 'Your request is pending.', bookingCard: { bookingId: 'browser-only', service: 'Gel manicure', date: '2099-04-22', time: '2:00 PM', guestName: 'Example', status: 'pending' } });
            if (window.__kittyUiMode === 'handoff') return Response.json({ ...base, reply: 'I’ve requested a team member.', transferInitiated: true });
            if (window.__kittyUiMode === 'long') return Response.json({ ...base, reply: 'Here is the information. '.repeat(80) });
            return Response.json({ ...base, reply: 'Here are the available times for Gel manicure.', availabilityWidget: { date: '2099-04-22', formattedDate: 'Wednesday, April 22', available: true, blocked: false, slots: [{ time: '2:00 PM', available: true }, { time: '3:00 PM', available: true }] } });
          }
          if (url.pathname === '/api/chat/status') return Response.json({ isTakenOver: false, messages: [], agentTyping: false });
          if (url.pathname === '/api/upload/grant') return Response.json({ uploadUrl: '/ui-only-upload', token: 'browser-only' });
          if (url.pathname === '/ui-only-upload') return Response.json({ url: '/api/images/uploads/browser-only.webp' });
          return original(input, init);
        };
      });
      await tab.goto('http://127.0.0.1:3410/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await tab.waitForSelector('button[aria-label="Open Hello Kitty chat"]', { timeout: 30000 });
      await tab.focus('button[aria-label="Open Hello Kitty chat"]');
      await tab.keyboard.press('Enter');
      await tab.waitForSelector('.hk-win.open .hk-welcome h2');
      await tab.waitForFunction(() => Number(getComputedStyle(document.querySelector('.hk-win')).opacity) > 0.99);
      await tab.waitForFunction(() => document.activeElement?.classList.contains('hk-body'));
      await tab.keyboard.press('Tab');
      assert(await tab.evaluate(() => document.activeElement?.classList.contains('hk-welcome-option')), 'Keyboard focus reaches the first welcome option');
      const accessibility = await (await tab.createCDPSession()).send('Accessibility.getFullAXTree');
      assert(accessibility.nodes.some(node => node.role?.value === 'dialog' && node.name?.value === 'Hello Kitty studio assistant' && !node.ignored), 'The chat has an accessible dialog name');
      assert(accessibility.nodes.some(node => node.role?.value === 'button' && node.name?.value === 'Explore services' && !node.ignored), 'Welcome choices have accessible names');
      await tab.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const violations = await tab.evaluate(async () => (await window.axe.run(document.querySelector('.hk-win'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(item => ({ id: item.id, impact: item.impact, description: item.description, nodes: item.nodes.map(node => node.target) })));
      assert.deepEqual(violations, [], `Chat accessibility violations: ${JSON.stringify(violations)}`);
      assert.match(await tab.$eval('.hk-welcome h2', element => element.textContent), /Hi, I.m Kitty/i);
      assert.equal(await tab.$eval('.hk-win', element => element.textContent.includes('2.0')), false);
      assert.equal(await tab.$$('.hk-welcome-option').then(elements => elements.length), 3);
      assert(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const box = await tab.$eval('.hk-win', element => { const r = element.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
      assert(box.left >= 0 && box.right <= viewport.width && box.top >= 0 && box.bottom <= viewport.height);
      await tab.screenshot({ path: path.join('artifacts/crm-local', `kitty-ui-${viewport.width}.png`) });
      await tab.keyboard.press('Escape');
      await tab.waitForFunction(() => document.querySelector('.hk-win')?.getAttribute('aria-hidden') === 'true');
      await tab.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Open Hello Kitty chat');
      await tab.keyboard.press('Enter');
      await tab.waitForSelector('.hk-win.open .hk-welcome-option');
      await tab.click('button[aria-label="Restart conversation"]');
      await tab.waitForSelector('[role="alertdialog"]');
      await tab.waitForFunction(() => document.activeElement?.textContent?.includes('Keep Chatting'));
      await tab.keyboard.down('Shift'); await tab.keyboard.press('Tab'); await tab.keyboard.up('Shift');
      assert(await tab.evaluate(() => document.activeElement?.textContent?.includes('Start Fresh')), 'Restart dialog traps reverse keyboard navigation');
      await tab.keyboard.press('Tab');
      assert(await tab.evaluate(() => document.activeElement?.textContent?.includes('Keep Chatting')), 'Restart dialog traps forward keyboard navigation');
      await tab.keyboard.press('Escape');
      await tab.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Restart conversation');
      await tab.click('.hk-welcome-option');
      await tab.waitForSelector('.hk-time-chip');
      assert.equal(await tab.$$('.hk-time-chip').then(elements => elements.length), 2);
      await tab.evaluate(() => { window.__kittyUiMode = 'booking'; });
      await tab.click('.hk-time-chip');
      await tab.waitForSelector('.hk-booking-card');
      assert.match(await tab.$eval('.hk-booking-card', element => element.textContent), /pending/i);
      await tab.evaluate(() => { window.__kittyUiMode = 'long'; });
      await tab.type('textarea[aria-label="Message Hello Kitty"]', 'Please explain');
      await tab.keyboard.press('Enter');
      await tab.waitForFunction(() => document.querySelector('.hk-body')?.textContent.includes('Here is the information.'));
      await tab.waitForFunction(() => document.querySelector('.hk-body')?.scrollHeight > document.querySelector('.hk-body')?.clientHeight);
      await tab.evaluate(() => { window.__kittyUiMode = 'handoff'; });
      await tab.type('textarea[aria-label="Message Hello Kitty"]', 'I need a person');
      await tab.keyboard.press('Enter');
      await tab.waitForSelector('.hk-countdown-bar');
      assert.match(await tab.$eval('.hk-countdown-bar', element => element.textContent), /waiting for a team member/i);
      await tab.evaluate(() => { window.__kittyUiMode = 'failure'; });
      await tab.type('textarea[aria-label="Message Hello Kitty"]', 'Another question');
      await tab.keyboard.press('Enter');
      await tab.waitForFunction(() => document.querySelector('.hk-body')?.textContent.includes('temporarily unavailable'));
      const upload = await tab.$('input[type="file"]');
      await upload.uploadFile(path.resolve('public/special-events/ev-prom.webp'));
      await tab.waitForSelector('.hk-attach-tray');
      assert(await tab.$('button[aria-label="Remove inspo photo"]'));
      await context.close();
    }
    console.log('PASS: desktop and mobile welcome, keyboard, calendar, pending booking, long chat, handoff, failure and photo attachment UI');
  } finally { await browserInstance.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
