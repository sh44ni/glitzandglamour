const assert = require('node:assert/strict');
const { browser, page } = require('./browser-fixture.cjs');

(async () => {
  const browserInstance = await browser();
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
      const { page: tab, context } = await page(browserInstance, viewport);
      await tab.evaluateOnNewDocument(() => {
        window.__availabilityQueries = [];
        window.__availabilityFails = false;
        const original = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = new URL(typeof input === 'string' ? input : input.url, location.origin);
          if (url.pathname === '/api/admin/blocked-dates') return Response.json({ blockedDates: [] });
          if (url.pathname === '/api/services') return Response.json({ services: [
            { id: 'marine-ball-formal-hair-makeup', slug: 'marine-ball-formal-hair-makeup', name: 'Marine Ball Hair + Makeup', category: 'special-events', priceLabel: 'From $200', durationMins: 120 },
            { id: 'ui-extra', name: 'Additional style', category: 'special-events', priceLabel: 'From $30', durationMins: 60 },
          ], categories: [{ id: 'special-events', key: 'special-events', label: 'Special Events', emoji: '', imageUrl: null, order: 0 }] });
          if (url.pathname === '/api/availability') {
            window.__availabilityQueries.push(url.searchParams.get('serviceIds'));
            await new Promise(resolve => setTimeout(resolve, 100));
            if (window.__availabilityFails) return Response.json({ error: 'Unavailable' }, { status: 503 });
            const ids = url.searchParams.get('serviceIds') || '';
            const durationMins = ids.includes(',') ? 180 : ids === 'ui-extra' ? 60 : 120;
            const times = ['4:00 PM', '4:15 PM', '5:00 PM', '6:00 PM', '7:00 PM'];
            const mins = [960, 975, 1020, 1080, 1140];
            return Response.json({ available: true, blocked: false, durationMins, slots: times.map((time, i) => ({ time, available: mins[i] + durationMins <= 1140 })) });
          }
          return original(input, init);
        };
      });
      await tab.goto('http://127.0.0.1:3410/book?service=marine-ball-formal-hair-makeup', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await tab.waitForSelector('button[aria-label^="Additional style"]');
      await new Promise(resolve => setTimeout(resolve, 1000));
      await tab.click('button[aria-label^="Additional style"]');
      await tab.evaluate(() => [...document.querySelectorAll('button')].find(button => button.textContent.includes('Schedule →'))?.click());
      await tab.waitForSelector('button[aria-label="Preferred Date"]');
      await tab.evaluate(() => document.querySelector('button[aria-label="Preferred Date"]').click());
      await tab.waitForSelector('button[aria-label="Next month"]');
      await tab.click('button[aria-label="Next month"]');
      await tab.waitForFunction(() => [...document.querySelectorAll('button[aria-label]')].some(button => /^(January|February|March|April|May|June|July|August|September|October|November|December) \d+, \d{4}$/.test(button.getAttribute('aria-label') || '')));
      const dateLabel = await tab.evaluate(() => {
        const day = [...document.querySelectorAll('button[aria-label]')].find(button => /^(January|February|March|April|May|June|July|August|September|October|November|December) \d+, \d{4}$/.test(button.getAttribute('aria-label')) && !button.disabled);
        if (!day) return null;
        const label = day.getAttribute('aria-label'); day.click(); return label;
      });
      assert(dateLabel);
      await tab.waitForFunction(() => window.__availabilityQueries.some(query => query?.includes(',') && query.includes('ui-extra')));
      await tab.waitForFunction(() => !document.querySelector('button[aria-label="Preferred Time"]')?.disabled);
      await tab.click('button[aria-label="Preferred Time"]');
      await tab.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent.trim().startsWith('4:00 PM')));
      const combined = await tab.evaluate(() => [...document.querySelectorAll('button')].filter(button => ['4:00 PM', '4:15 PM', '7:00 PM'].some(time => button.textContent.trim().startsWith(time))).map(button => ({ text: button.textContent.trim(), disabled: button.disabled })));
      assert(combined.find(button => button.text.startsWith('4:00 PM') && !button.disabled));
      assert(combined.find(button => button.text.startsWith('4:15 PM') && button.disabled));
      assert(combined.find(button => button.text.startsWith('7:00 PM') && button.disabled));
      await tab.click('button[role="switch"]');
      for (const name of ['Marine Ball Hair + Makeup', 'Additional style']) {
        await tab.click(`button[aria-label="Date for ${name}"]`);
        await tab.evaluate(label => [...document.querySelectorAll('button[aria-label]')].find(button => button.getAttribute('aria-label') === label && !button.disabled)?.click(), dateLabel);
        await tab.waitForFunction(label => !document.querySelector(`button[aria-label="Time for ${label}"]`)?.disabled, {}, name);
      }
      await tab.click('button[aria-label="Time for Marine Ball Hair + Makeup"]');
      await tab.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent.trim() === '4:00 PM' && !button.disabled));
      await tab.evaluate(() => [...document.querySelectorAll('button')].find(button => button.textContent.trim() === '4:00 PM' && !button.disabled)?.click());
      await tab.click('button[aria-label="Time for Additional style"]');
      await tab.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent.trim().startsWith('6:00 PM')));
      const separate = await tab.evaluate(() => [...document.querySelectorAll('button')].filter(button => button.textContent.trim().startsWith('4:00 PM') || button.textContent.trim().startsWith('6:00 PM')).map(button => ({ text: button.textContent.trim(), disabled: button.disabled })));
      assert(separate.find(button => button.text.startsWith('4:00 PM') && button.disabled), 'The second service cannot overlap the first');
      assert(separate.find(button => button.text.startsWith('6:00 PM') && !button.disabled), 'An adjacent service ending at closing remains available');
      await context.close();
    }
    console.log('PASS: website picker uses selected service durations, closing boundaries and separate-service overlap checks on desktop and mobile');
  } finally { await browserInstance.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
