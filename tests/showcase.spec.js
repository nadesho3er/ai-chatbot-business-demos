// End-to-end tests for the showcase page (desktop viewport).
import { test, expect } from '@playwright/test';
import { sites } from '../js/sites.js';
import { watchErrors, launcher, panel, input, botMessages, openBot, ask } from './helpers.js';

const answerOf = (site, intentId) => site.bot.intents.find((i) => i.id === intentId).answer;

test.describe('page', () => {
  test('loads with no console errors, failed requests or third-party requests', async ({ page, baseURL }) => {
    const errors = watchErrors(page);
    const requests = [];
    page.on('request', (req) => requests.push(req.url()));
    await page.goto('/');
    await expect(page.locator('section.biz')).toHaveCount(sites.length);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
    expect(requests.filter((url) => !url.startsWith(baseURL))).toEqual([]);
  });

  test('all 10 business sections render, each with its own launcher', async ({ page }) => {
    await page.goto('/');
    expect(sites).toHaveLength(10);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const site of sites) {
      const section = page.locator(`section#${site.id}`);
      await expect(section.locator('h2')).toHaveText(site.name);
      await expect(section.locator('.biz-service')).toHaveCount(site.services.items.length);
      await expect(section.locator('.biz-tag', { hasText: 'Sample review' })).toHaveCount(site.testimonials.length);
      await expect(section.locator('.chat-launcher')).toHaveCount(1);
      await expect(section.locator(`[data-chat-launcher="${site.id}"]`)).toHaveCount(1);
    }
    await expect(page.locator('.chat-launcher')).toHaveCount(10);
    await expect(page.locator('#jumpnav-list a')).toHaveCount(10);
  });

  test('footer says the businesses are fictional demos and links to GitHub + Fiverr safely', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer).toContainText('All businesses are fictional demos built by DevClud');
    for (const href of ['https://github.com/nadesho3er', 'https://www.fiverr.com/jyotiprakash497']) {
      const link = footer.locator(`a[href="${href}"]`);
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('WhatsApp button shows the demo toast instead of opening WhatsApp', async ({ page }) => {
    await page.goto('/');
    await page.locator('#crumbs .biz-btn--whatsapp').click();
    await expect(page.locator('#toast-region')).toContainText('Demo — in a real build this opens WhatsApp');
  });

  test('CSP blocks inline styles and inline scripts, while themes still apply', async ({ page }) => {
    await page.goto('/');
    const result = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.setAttribute('style', 'color: rgb(255, 0, 0)');
      document.body.append(probe);
      const s = document.createElement('script');
      s.textContent = 'window.__inlineRan = true';
      document.body.append(s);
      return {
        styleBlocked: getComputedStyle(probe).color !== 'rgb(255, 0, 0)',
        scriptBlocked: !window.__inlineRan,
        themeColor: getComputedStyle(document.querySelector('#smilecare .biz-btn--primary')).backgroundColor,
      };
    });
    expect(result.styleBlocked).toBe(true);
    expect(result.scriptBlocked).toBe(true);
    expect(result.themeColor).toBe('rgb(15, 118, 110)'); // SmileCare primary #0f766e
  });
});

test.describe('chatbots', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('each launcher opens only its own bot; opening another closes the first', async ({ page }) => {
    await openBot(page, 'smilecare');
    await expect(launcher(page, 'smilecare')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.chat-panel:visible')).toHaveCount(1);
    await expect(panel(page, 'smilecare')).toHaveAttribute('role', 'dialog');

    await openBot(page, 'spiceroute');
    await expect(panel(page, 'spiceroute')).toBeVisible();
    await expect(panel(page, 'smilecare')).toBeHidden();
    await expect(launcher(page, 'smilecare')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.chat-panel:visible')).toHaveCount(1);
  });

  test('every bot greets as a demo assistant', async ({ page }) => {
    for (const site of sites) {
      await openBot(page, site.id);
      await expect(botMessages(page, site.id).first()).toHaveText(site.bot.welcome);
      await expect(botMessages(page, site.id).first()).toContainText(/demo/i);
    }
  });

  test('"what are your timings" gets each business’s own answer', async ({ page }) => {
    for (const site of sites) {
      await openBot(page, site.id);
      expect(await ask(page, site.id, 'what are your timings')).toBe(answerOf(site, 'timings'));
    }
    // sanity: the answers really differ between businesses
    expect(new Set(sites.map((s) => answerOf(s, 'timings'))).size).toBe(sites.length);
  });

  test('business-specific questions are answered', async ({ page }) => {
    const cases = [
      ['smilecare', 'I have severe tooth pain', 'emergency'],
      ['spiceroute', 'do you have veg food', 'veg'],
      ['nestrealty', 'help with home loan', 'loan'],
      ['autofix', 'pickup and drop available?', 'delivery'],
    ];
    for (const [id, question, intentId] of cases) {
      const site = sites.find((s) => s.id === id);
      await openBot(page, id);
      expect(await ask(page, id, question)).toBe(answerOf(site, intentId));
    }
  });

  test('an unknown question gets the fallback with suggestion chips and a WhatsApp option', async ({ page }) => {
    const site = sites.find((s) => s.id === 'glowstudio');
    await openBot(page, site.id);
    expect(await ask(page, site.id, 'what is the capital of france')).toBe(site.bot.fallback);
    const chips = page.locator('#glowstudio-chat .chat-chip');
    for (const s of site.bot.suggestions) await expect(chips.filter({ hasText: s })).toHaveCount(1);
    await chips.filter({ hasText: /whatsapp/i }).click();
    await expect(page.locator('#toast-region')).toContainText('Demo');
  });

  test('typing indicator shows before the reply, and messages have timestamps', async ({ page }) => {
    await openBot(page, 'hilltop');
    await input(page, 'hilltop').fill('rooms');
    await input(page, 'hilltop').press('Enter');
    await expect(page.locator('#hilltop-chat .chat-typing')).toBeVisible();
    await expect(page.locator('#hilltop-chat .chat-typing')).toBeHidden();
    await expect(page.locator('#hilltop-chat .chat-msg time')).toHaveCount(3);
  });

  test('quick-reply chips send their text as a message', async ({ page }) => {
    await openBot(page, 'ironpulse');
    await page.locator('#ironpulse-chat .chat-chip', { hasText: 'Plans' }).click();
    await expect(page.locator('#ironpulse-chat .chat-msg--user').last()).toHaveText(/Plans/);
    await expect(botMessages(page, 'ironpulse')).toHaveCount(2);
    await expect(botMessages(page, 'ironpulse').last()).toContainText('₹2,499');
  });

  test('booking flow validates a bad phone number and accepts a valid one; nothing is stored', async ({ page }) => {
    const site = sites.find((s) => s.id === 'smilecare');
    // Hero CTA opens this section's bot straight into the booking flow
    await page.locator('#smilecare .biz__hero [data-action="booking"]').click();
    await expect(panel(page, 'smilecare')).toBeVisible();
    await expect(botMessages(page, 'smilecare').last()).toHaveText(site.bot.booking.askName);

    expect(await ask(page, 'smilecare', 'Joy')).toBe(site.bot.booking.askPhone.replace('{name}', 'Joy'));
    expect(await ask(page, 'smilecare', '12345')).toMatch(/valid Indian mobile number/);
    expect(await ask(page, 'smilecare', '5123456789')).toMatch(/valid Indian mobile number/);
    expect(await ask(page, 'smilecare', '+91 98765 43210')).toBe(site.bot.booking.askTime);

    const summary = await ask(page, 'smilecare', 'Saturday 11 AM');
    expect(summary).toContain('Name: Joy');
    expect(summary).toContain('Preferred: Saturday 11 AM');
    expect(summary).toContain('Demo — no data is sent');

    const storage = await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length);
    expect(storage).toBe(0);
  });

  test('booking can be cancelled', async ({ page }) => {
    await openBot(page, 'crumbs');
    await ask(page, 'crumbs', 'order a cake');
    expect(await ask(page, 'crumbs', 'cancel')).toMatch(/cancelled/);
  });

  test('user text is rendered as text (no HTML injection) and capped at 300 characters', async ({ page }) => {
    await openBot(page, 'vermalaw');
    await ask(page, 'vermalaw', '<img src=x onerror="window.__xss=1"><b>hi</b>');
    await expect(page.locator('#vermalaw-chat .chat-log img, #vermalaw-chat .chat-log b')).toHaveCount(0);
    await expect(page.locator('#vermalaw-chat .chat-msg--user').last()).toContainText('<img src=x');
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();

    await expect(input(page, 'vermalaw')).toHaveAttribute('maxlength', '300');
    await input(page, 'vermalaw').fill('a'.repeat(400)); // fill() respects maxlength
    expect((await input(page, 'vermalaw').inputValue()).length).toBe(300);
  });

  test('Enter sends, Shift+Enter adds a new line', async ({ page }) => {
    await openBot(page, 'brightpath');
    await input(page, 'brightpath').fill('line one');
    await input(page, 'brightpath').press('Shift+Enter');
    await expect(input(page, 'brightpath')).toHaveValue('line one\n');
    await input(page, 'brightpath').press('Enter');
    await expect(page.locator('#brightpath-chat .chat-msg--user')).toHaveCount(1);
    await expect(input(page, 'brightpath')).toHaveValue('');
  });

  test('clear chat resets to the welcome message', async ({ page }) => {
    await openBot(page, 'nestrealty');
    await ask(page, 'nestrealty', 'listings');
    await page.locator('#nestrealty-chat button[aria-label="Clear chat"]').click();
    await expect(page.locator('#nestrealty-chat .chat-msg')).toHaveCount(1);
  });

  test('unread badge shows at start, clears on open, and counts replies that arrive while closed', async ({ page }) => {
    const badge = launcher(page, 'autofix').locator('.chat-launcher__badge');
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('1');
    await openBot(page, 'autofix');
    await expect(badge).toBeHidden();
    await input(page, 'autofix').fill('warranty');
    await input(page, 'autofix').press('Enter');
    await page.locator('#autofix-chat button[aria-label="Close chat"]').click();
    await expect(badge).toBeVisible();
    await expect(badge).toContainText('1');
  });

  test('keyboard: Tab to launcher, Enter opens, Esc closes, focus returns to launcher', async ({ page }) => {
    // Start on the last button of the Hilltop contact block; the next Tab stop is that section's launcher.
    await page.locator('#hilltop .biz-contact__actions .biz-btn').last().focus();
    await page.keyboard.press('Tab');
    await expect(launcher(page, 'hilltop')).toBeFocused();
    await expect(launcher(page, 'hilltop')).toHaveAccessibleName(/^Chat with us\s*—\s*Hilltop Host, demo assistant\s*1 unread message$/);

    await page.keyboard.press('Enter');
    await expect(panel(page, 'hilltop')).toBeVisible();
    await expect(input(page, 'hilltop')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(panel(page, 'hilltop')).toBeHidden();
    await expect(launcher(page, 'hilltop')).toBeFocused();
    await expect(launcher(page, 'hilltop')).toHaveAttribute('aria-expanded', 'false');
  });
});
