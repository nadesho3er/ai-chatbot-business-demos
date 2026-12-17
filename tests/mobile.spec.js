// Mobile tests (390×844, see playwright.config.js "mobile" project).
import { test, expect } from '@playwright/test';
import { watchErrors, panel, openBot, ask } from './helpers.js';

const noHorizontalScroll = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test('390×844: no horizontal scroll and no console errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.locator('section.biz')).toHaveCount(10);
  expect(page.viewportSize()).toEqual({ width: 390, height: 844 });
  expect(await noHorizontalScroll(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('360px wide: still no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.locator('section.biz')).toHaveCount(10);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test('chat panel opens as a full-width bottom sheet without causing horizontal scroll', async ({ page }) => {
  await page.goto('/');
  await openBot(page, 'brightpath');
  await ask(page, 'brightpath', 'fees for JEE');
  const box = await panel(page, 'brightpath').boundingBox();
  expect(box.x).toBe(0);
  expect(box.width).toBe(390);
  expect(Math.round(box.y + box.height)).toBe(844);
  expect(await noHorizontalScroll(page)).toBe(true);
});

test('jump-nav scrolls horizontally inside itself', async ({ page }) => {
  await page.goto('/');
  const list = page.locator('#jumpnav-list');
  const { scrollWidth, clientWidth } = await list.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
  expect(scrollWidth).toBeGreaterThan(clientWidth);
  expect(await noHorizontalScroll(page)).toBe(true);
});
