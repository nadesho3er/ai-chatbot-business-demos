/**
 * matcher.js — rule-based intent matching. Pure functions, no DOM (so it can be unit-tested in Node).
 *
 * Steps:
 *  1. normalise: lowercase, "&" -> "and", strip punctuation, collapse spaces
 *  2. tokenise + fix common spellings/short forms (GLOBAL_SYNONYMS) + light stemming (plural "s")
 *  3. score every intent: keyword phrase hit = 2 (+1 per extra word), synonym hit = 1; each phrase counts once
 *  4. best score >= THRESHOLD wins; ties prefer specific intents over the services overview and small talk
 */

export const THRESHOLD = 2;

/** Common misspellings / short forms -> the word our knowledge bases use. */
const GLOBAL_SYNONYMS = {
  hrs: 'hours',
  hr: 'hour',
  timming: 'timings',
  timmings: 'timings',
  timeing: 'timings',
  adress: 'address',
  addres: 'address',
  addr: 'address',
  loc: 'location',
  appt: 'appointment',
  apointment: 'appointment',
  appoinment: 'appointment',
  prise: 'price',
  prize: 'price',
  pric: 'price',
  discout: 'discount',
  disscount: 'discount',
  watsapp: 'whatsapp',
  whatsap: 'whatsapp',
  whatapp: 'whatsapp',
  thnx: 'thanks',
  thanx: 'thanks',
  tnx: 'thanks',
  tq: 'thanks',
  plz: 'please',
  pls: 'please',
  u: 'you',
  ur: 'your',
  r: 'are',
  num: 'number',
  mob: 'mobile',
  tmrw: 'tomorrow',
  resturant: 'restaurant',
  delivary: 'delivery',
  parkng: 'parking',
};

/**
 * Tie-break tiers: on equal scores, specific intents (tier 2) beat the broad
 * "services" overview (tier 1), which beats small talk (tier 0).
 */
const TIER = { greeting: 0, thanks: 0, goodbye: 0, services: 1 };
const tierOf = (id) => TIER[id] ?? 2;

/** Lowercase, unify quotes, "&" -> "and", remove punctuation, collapse whitespace. */
export function normalise(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/&/g, ' and ')
    .replace(/'s\b/g, '') // "today's" -> "today"
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Very light stemming: "timings" -> "timing", "batteries" -> "battery". Applied to input AND keywords. */
export function stem(word) {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/** Normalised, synonym-mapped, stemmed tokens. */
export function tokens(text) {
  const words = normalise(text).split(' ').filter(Boolean);
  return words.flatMap((w) => (GLOBAL_SYNONYMS[w] || w).split(' ')).map(stem);
}

/** " a b c " — padded so phrase checks only match whole words. */
const padded = (toks) => ` ${toks.join(' ')} `;

/**
 * Pre-process a knowledge base once: turn keyword/synonym strings into stemmed token phrases.
 * Duplicates (e.g. "check-in" and "check in") collapse into one phrase.
 */
export function compileIntents(intents) {
  return intents.map((intent) => {
    const seen = new Set();
    const prep = (list, kind) =>
      (list || [])
        .map((phrase) => tokens(phrase))
        .filter((toks) => toks.length)
        .map((toks) => ({ key: toks.join(' '), toks, kind }))
        .filter((p) => (seen.has(p.key) ? false : (seen.add(p.key), true)));
    const keywords = prep(intent.keywords, 'keyword');
    const synonyms = prep(intent.synonyms, 'synonym');
    return { intent, phrases: [...keywords, ...synonyms] };
  });
}

/** Score one compiled intent against padded input tokens. */
function scoreIntent(compiled, input) {
  let score = 0;
  let keywordHits = 0;
  for (const p of compiled.phrases) {
    if (!input.includes(` ${p.key} `)) continue;
    if (p.kind === 'keyword') {
      score += 2 + (p.toks.length - 1);
      keywordHits += 1;
    } else {
      score += 1;
    }
  }
  return { score, keywordHits };
}

/**
 * Find the best intent for a message.
 * @returns {{ intent: object|null, score: number, confident: boolean }}
 */
export function match(text, compiledIntents, threshold = THRESHOLD) {
  const toks = tokens(text);
  if (!toks.length) return { intent: null, score: 0, confident: false };
  const input = padded(toks);

  let best = null;
  compiledIntents.forEach((compiled, order) => {
    const { score, keywordHits } = scoreIntent(compiled, input);
    if (score === 0) return;
    const candidate = { intent: compiled.intent, score, keywordHits, tier: tierOf(compiled.intent.id), order };
    if (!best || better(candidate, best)) best = candidate;
  });

  if (!best || best.score < threshold) return { intent: null, score: best ? best.score : 0, confident: false };
  return { intent: best.intent, score: best.score, confident: true };
}

/** Higher score wins; then higher tier (specific > overview > small talk); then more keyword hits; then list order. */
function better(a, b) {
  if (a.score !== b.score) return a.score > b.score;
  if (a.tier !== b.tier) return a.tier > b.tier;
  if (a.keywordHits !== b.keywordHits) return a.keywordHits > b.keywordHits;
  return a.order < b.order;
}

/* ------------------------------------------------------------------ */
/* Lead-capture validators                                             */
/* ------------------------------------------------------------------ */

/** Indian mobile: optional +91 / 91 / 0 prefix, then 10 digits starting 6–9. Returns the 10 digits or null. */
export function parseIndianMobile(text) {
  const digits = String(text ?? '').replace(/[\s\-().]/g, '');
  const m = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  return m ? m[1] : null;
}

/** A name: 2–50 chars, letters plus space . ' -, at most 5 words. Returns the cleaned name or null. */
export function parseName(text) {
  const name = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (name.length < 2 || name.length > 50) return null;
  if (!/^\p{L}[\p{L}\p{M} .'-]*$/u.test(name)) return null;
  if (name.split(' ').length > 5) return null;
  return name;
}

/** Preferred time: free text, 2–100 chars. */
export function parsePreferredTime(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  return t.length >= 2 && t.length <= 100 ? t : null;
}

/** Words that cancel the booking flow. */
export function isCancel(text) {
  return /^(cancel|stop|exit|quit|no thanks|never ?mind|nevermind)$/.test(normalise(text));
}
