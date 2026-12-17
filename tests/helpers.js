import { expect } from '@playwright/test';

/** Collect console errors, page errors and failed requests from the moment this is called. */
export function watchErrors(page) {
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url()}`));
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(`http ${res.status()}: ${res.url()}`);
  });
  return errors;
}

export const launcher = (page, siteId) => page.locator(`[data-chat-launcher="${siteId}"]`);
export const panel = (page, siteId) => page.locator(`#${siteId}-chat`);
export const input = (page, siteId) => page.locator(`#${siteId}-chat-input`);
export const botMessages = (page, siteId) => page.locator(`#${siteId}-chat .chat-msg--bot .chat-msg__text`);

/** Open a bot with its launcher and wait for the welcome message. */
export async function openBot(page, siteId) {
  await launcher(page, siteId).click();
  await expect(panel(page, siteId)).toBeVisible();
  await expect(botMessages(page, siteId).first()).toBeVisible();
}

/** Type a message, press Enter, wait for the bot's reply (after the typing delay) and return it. */
export async function ask(page, siteId, text) {
  const before = await botMessages(page, siteId).count();
  await input(page, siteId).fill(text);
  await input(page, siteId).press('Enter');
  await expect(botMessages(page, siteId)).toHaveCount(before + 1);
  return (await botMessages(page, siteId).last().textContent()) ?? '';
}
