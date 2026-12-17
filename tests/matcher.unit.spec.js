// Unit tests for matcher.js and the sites.js knowledge bases. Runs in Node — no browser needed.
import { test, expect } from '@playwright/test';
import { sites } from '../js/sites.js';
import { compileIntents, match, normalise, parseIndianMobile, parseName, isCancel } from '../js/matcher.js';

const REQUIRED = ['greeting', 'services', 'prices', 'timings', 'location', 'booking', 'offers', 'payment', 'contact', 'thanks', 'goodbye'];

test.describe('sites.js data', () => {
  test('has 10 businesses with unique ids', () => {
    expect(sites).toHaveLength(10);
    expect(new Set(sites.map((s) => s.id)).size).toBe(10);
  });

  for (const site of sites) {
    test(`${site.name}: 12–20 intents, required intents, demo welcome, 3–6 services`, () => {
      const ids = site.bot.intents.map((i) => i.id);
      expect(ids.length).toBeGreaterThanOrEqual(12);
      expect(ids.length).toBeLessThanOrEqual(20);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of REQUIRED) expect(ids).toContain(id);
      expect(site.bot.intents.find((i) => i.id === 'booking').action).toBe('booking');
      expect(site.bot.welcome).toMatch(/demo/i);
      expect(site.services.items.length).toBeGreaterThanOrEqual(3);
      expect(site.services.items.length).toBeLessThanOrEqual(6);
      for (const i of site.bot.intents) expect(i.keywords.length).toBeGreaterThan(0);
    });

    test(`${site.name}: every suggestion and quick-reply chip matches an intent`, () => {
      const kb = compileIntents(site.bot.intents);
      const chips = new Set([...site.bot.suggestions, ...site.bot.intents.flatMap((i) => i.quickReplies || [])]);
      for (const chip of chips) expect(match(chip, kb).confident, `chip "${chip}"`).toBe(true);
    });
  }
});

test.describe('matcher', () => {
  const kbFor = (id) => compileIntents(sites.find((s) => s.id === id).bot.intents);

  test('normalise lowercases, strips punctuation and handles &', () => {
    expect(normalise('  What’s Your  TIMINGS?!  ')).toBe('what your timings');
    expect(normalise('Pickup & Drop')).toBe('pickup and drop');
  });

  test('matches common questions, typos and short forms', () => {
    const kb = kbFor('smilecare');
    const cases = {
      'what are your timings?': 'timings',
      'timming?': 'timings',
      'ur adress pls': 'location',
      'how much does it cost': 'prices',
      'do you accept UPI': 'payment',
      'any discount': 'offers',
      'book appointment': 'booking',
      'hi': 'greeting',
      'thank you': 'thanks',
      'bye': 'goodbye',
    };
    for (const [q, want] of Object.entries(cases)) expect(match(q, kb).intent?.id, q).toBe(want);
  });

  test('a real question beats small talk and the general services answer on ties', () => {
    expect(match('hello, what are your prices?', kbFor('smilecare')).intent.id).toBe('prices');
    expect(match('do you have veg food', kbFor('spiceroute')).intent.id).toBe('veg');
  });

  test('nonsense and empty input fall below the threshold', () => {
    const kb = kbFor('autofix');
    for (const q of ['asdf qwerty', 'what is the capital of france', '', '???']) expect(match(q, kb).confident, q).toBe(false);
  });

  test('Indian mobile validation', () => {
    for (const ok of ['9876543210', '+91 98765 43210', '098765-43210', '919876543210']) expect(parseIndianMobile(ok), ok).toBe('9876543210');
    for (const bad of ['12345', '5876543210', '98765432101', 'abcdefghij', '']) expect(parseIndianMobile(bad), bad).toBeNull();
  });

  test('name validation', () => {
    for (const ok of ['Joy', 'Ananya P.', 'Rāj Kumār']) expect(parseName(ok), ok).not.toBeNull();
    for (const bad of ['A', '123', '<script>', 'one two three four five six']) expect(parseName(bad), bad).toBeNull();
  });

  test('cancel words', () => {
    expect(isCancel('Cancel')).toBe(true);
    expect(isCancel('never mind')).toBe(true);
    expect(isCancel('cancel my booking please')).toBe(false);
  });
});
