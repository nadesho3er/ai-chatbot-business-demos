/**
 * main.js — renders the whole page from sites.js data and wires up page-level behaviour.
 *
 * Every business becomes one <section class="biz"> "mini website":
 *   top bar (logo + mini nav) → hero → services → why us + sample reviews → contact.
 * All text is set with textContent. No innerHTML anywhere.
 */
import { sites } from './sites.js';
import { Chatbot } from './chatbot.js';

const ICON_SPRITE = 'assets/icons.svg';
const SVG_NS = 'http://www.w3.org/2000/svg';

/* ------------------------------------------------------------------ */
/* DOM helpers                                                         */
/* ------------------------------------------------------------------ */

/** Create an element. `text` uses textContent; other keys become attributes. */
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

/** Inline <svg><use></svg> icon from the sprite. Decorative by default. */
function icon(name, className = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', `icon ${className}`.trim());
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `${ICON_SPRITE}#i-${name}`);
  svg.append(use);
  return svg;
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

/** theme key -> CSS custom property. Set via CSSOM, which the CSP allows. */
const THEME_VARS = {
  bg: '--biz-bg',
  surface: '--biz-surface',
  text: '--biz-text',
  muted: '--biz-muted',
  primary: '--biz-primary',
  onPrimary: '--biz-on-primary',
  accent: '--biz-accent',
  border: '--biz-border',
};

function applyTheme(section, theme) {
  for (const [key, cssVar] of Object.entries(THEME_VARS)) {
    if (theme[key]) section.style.setProperty(cssVar, theme[key]);
  }
}

/* ------------------------------------------------------------------ */
/* Section parts                                                       */
/* ------------------------------------------------------------------ */

const sub = (site, part) => `${site.id}-${part}`;

function renderTopbar(site) {
  const links = [
    [site.services.title, 'services'],
    ['Why us', 'why'],
    ['Reviews', 'reviews'],
    ['Contact', 'contact'],
  ];
  return el('div', { class: 'biz__topbar' }, [
    el('div', { class: 'container biz__topbar-inner' }, [
      el('div', { class: 'biz__logo' }, [
        el('span', { class: 'biz__logo-mark' }, icon(site.logoIcon)),
        el('h2', { class: 'biz__name', id: sub(site, 'title'), text: site.name }),
      ]),
      el(
        'nav',
        { class: 'biz__nav', 'aria-label': `${site.name} sections` },
        el(
          'ul',
          { class: 'biz__nav-list' },
          links.map(([label, part]) => el('li', {}, el('a', { href: `#${sub(site, part)}`, text: label }))),
        ),
      ),
    ]),
  ]);
}

/** Decorative preview card showing a sample chat exchange from this business's bot. */
function renderHeroArt(site) {
  const timings = site.bot.intents.find((i) => i.id === 'timings');
  return el('div', { class: 'biz__art', 'aria-hidden': 'true' }, [
    el('div', { class: 'biz__art-card' }, [
      el('div', { class: 'biz__art-head' }, [
        el('span', { class: 'biz__art-avatar' }, icon(site.logoIcon)),
        el('span', {}, [
          el('strong', { text: site.bot.name }),
          el('small', { text: 'Demo assistant · replies instantly' }),
        ]),
      ]),
      el('p', { class: 'biz__bubble biz__bubble--user', text: 'What are your timings?' }),
      el('p', { class: 'biz__bubble biz__bubble--bot', text: timings ? timings.answer : site.tagline }),
      el(
        'div',
        { class: 'biz__art-chips' },
        site.bot.suggestions.slice(0, 3).map((s) => el('span', { text: s })),
      ),
    ]),
    el('div', { class: 'biz__art-badge' }, [icon(site.logoIcon), el('span', { text: site.category })]),
  ]);
}

function renderHero(site) {
  const { hero } = site;
  return el('div', { class: 'container biz__hero' }, [
    el('div', { class: 'biz__hero-text' }, [
      el('p', { class: 'biz__eyebrow', text: hero.eyebrow }),
      el('p', { class: 'biz__headline', text: hero.headline }),
      el('p', { class: 'biz__sub', text: hero.subheadline }),
      el('div', { class: 'biz__actions' }, [
        el('button', {
          type: 'button',
          class: 'biz-btn biz-btn--primary',
          'data-action': hero.cta.action,
          'data-site': site.id,
          text: hero.cta.label,
        }),
        el('a', { class: 'biz-btn biz-btn--ghost', href: `#${sub(site, hero.secondary.target)}` }, [
          el('span', { text: hero.secondary.label }),
          icon('arrow', 'icon--sm'),
        ]),
      ]),
      el(
        'ul',
        { class: 'biz__highlights', 'aria-label': 'Highlights' },
        hero.highlights.map((h) => el('li', {}, [icon('check', 'icon--sm'), el('span', { text: h })])),
      ),
    ]),
    renderHeroArt(site),
  ]);
}

function renderServices(site) {
  const headingId = sub(site, 'services-title');
  return el('section', { class: 'biz__block', id: sub(site, 'services'), 'aria-labelledby': headingId }, [
    el('div', { class: 'container' }, [
      el('h3', { class: 'biz__h3', id: headingId, text: site.services.title }),
      el(
        'ul',
        { class: 'biz__grid biz__services' },
        site.services.items.map((item) =>
          el('li', { class: 'biz-card biz-service' }, [
            el('span', { class: 'biz-service__icon' }, icon(item.icon)),
            el('h4', { class: 'biz-service__name', text: item.name }),
            el('p', { class: 'biz-service__desc', text: item.description }),
            el('p', { class: 'biz-service__price', text: item.price }),
          ]),
        ),
      ),
    ]),
  ]);
}

function stars(rating) {
  const wrap = el('span', { class: 'biz-review__stars', role: 'img', 'aria-label': `${rating} out of 5 stars` });
  for (let i = 1; i <= 5; i += 1) wrap.append(icon('star', i <= rating ? 'icon--star' : 'icon--star-off'));
  return wrap;
}

function renderWhyAndReviews(site) {
  const whyId = sub(site, 'why-title');
  const revId = sub(site, 'reviews-title');
  return el('div', { class: 'container biz__split' }, [
    el('section', { class: 'biz__block biz__block--flush', id: sub(site, 'why'), 'aria-labelledby': whyId }, [
      el('h3', { class: 'biz__h3', id: whyId, text: `Why choose ${site.name}` }),
      el(
        'ul',
        { class: 'biz__why' },
        site.whyUs.map((w, i) =>
          el('li', { class: 'biz-why' }, [
            el('span', { class: 'biz-why__num', 'aria-hidden': 'true', text: String(i + 1).padStart(2, '0') }),
            el('div', {}, [el('h4', { class: 'biz-why__title', text: w.title }), el('p', { text: w.text })]),
          ]),
        ),
      ),
    ]),
    el('section', { class: 'biz__block biz__block--flush', id: sub(site, 'reviews'), 'aria-labelledby': revId }, [
      el('h3', { class: 'biz__h3', id: revId, text: 'What customers say' }),
      el(
        'ul',
        { class: 'biz__reviews' },
        site.testimonials.map((t) =>
          el('li', { class: 'biz-card biz-review' }, [
            el('div', { class: 'biz-review__top' }, [stars(t.rating), el('span', { class: 'biz-tag', text: 'Sample review' })]),
            el('blockquote', { class: 'biz-review__text' }, el('p', { text: `“${t.text}”` })),
            el('p', { class: 'biz-review__name', text: `— ${t.name}` }),
          ]),
        ),
      ),
    ]),
  ]);
}

function renderContact(site) {
  const { contact } = site;
  const headingId = sub(site, 'contact-title');
  const hours = el(
    'dl',
    { class: 'biz-hours' },
    contact.hours.flatMap((h) => [el('dt', { text: h.days }), el('dd', { text: h.time })]),
  );
  return el('section', { class: 'biz__block', id: sub(site, 'contact'), 'aria-labelledby': headingId }, [
    el('div', { class: 'container' }, [
      el('div', { class: 'biz-card biz-contact' }, [
        el('div', { class: 'biz-contact__intro' }, [
          el('h3', { class: 'biz__h3', id: headingId, text: 'Visit or get in touch' }),
          el('p', { class: 'biz-contact__note', text: 'Fictional business — address and number are for demo only.' }),
        ]),
        el('div', { class: 'biz-contact__item' }, [
          icon('pin'),
          el('div', {}, [el('h4', { text: 'Address' }), el('address', { text: contact.address })]),
        ]),
        el('div', { class: 'biz-contact__item' }, [icon('clock'), el('div', {}, [el('h4', { text: 'Hours' }), hours])]),
        el('div', { class: 'biz-contact__item' }, [
          icon('phone'),
          el('div', {}, [el('h4', { text: 'Phone' }), el('p', { text: contact.phoneDisplay })]),
        ]),
        el('div', { class: 'biz-contact__actions' }, [
          el('button', { type: 'button', class: 'biz-btn biz-btn--whatsapp', 'data-action': 'whatsapp', 'data-site': site.id }, [
            icon('whatsapp'),
            el('span', { text: contact.whatsappLabel }),
          ]),
          el('button', {
            type: 'button',
            class: 'biz-btn biz-btn--ghost',
            'data-action': site.hero.cta.action,
            'data-site': site.id,
            text: site.hero.cta.label,
          }),
        ]),
      ]),
    ]),
  ]);
}

function renderSite(site) {
  const section = el('section', {
    id: site.id,
    class: `biz ${site.headingFont === 'serif' ? 'biz--serif' : ''}`.trim(),
    'aria-labelledby': sub(site, 'title'),
    'data-site': site.id,
  });
  applyTheme(section, site.theme);
  section.append(renderTopbar(site), renderHero(site), renderServices(site), renderWhyAndReviews(site), renderContact(site));
  return section;
}

/* ------------------------------------------------------------------ */
/* Page-level behaviour                                                */
/* ------------------------------------------------------------------ */

export function showToast(message, ms = 3200) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const toast = el('div', { class: 'toast', text: message });
  region.append(toast);
  setTimeout(() => toast.remove(), ms);
}

function renderJumpNav(list) {
  list.replaceChildren(
    ...sites.map((site) => el('li', {}, el('a', { class: 'jumpnav__link', href: `#${site.id}`, text: site.name }))),
  );
}

/** Highlight the business currently on screen and keep its link visible in the nav. */
function trackActiveSection(navList, sections) {
  if (!('IntersectionObserver' in window)) return;
  const links = new Map([...navList.querySelectorAll('a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of links.values()) a.removeAttribute('aria-current');
        const link = links.get(entry.target.id);
        if (!link) continue;
        link.setAttribute('aria-current', 'true');
        // Scroll only the nav strip horizontally — never the page.
        const left = link.offsetLeft - (navList.clientWidth - link.offsetWidth) / 2;
        navList.scrollTo({ left, behavior: 'auto' });
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => observer.observe(s));
}

/** One delegated click handler for all data-action buttons (WhatsApp + "Book now" style CTAs). */
function handleActions(root, bots) {
  root.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn || !root.contains(btn)) return;
    const { action, site } = btn.dataset;
    if (action === 'whatsapp') {
      showToast('Demo — in a real build this opens WhatsApp.');
    } else if (action === 'booking') {
      bots.get(site)?.openBooking();
    }
  });
}

function init() {
  const nav = document.getElementById('jumpnav-list');
  const root = document.getElementById('sites');
  if (!nav || !root) return;

  renderJumpNav(nav);
  const sections = sites.map(renderSite);
  root.replaceChildren(...sections);
  // One chatbot per business, mounted inside its own section.
  const bots = new Map(
    sites.map((site, i) => [site.id, new Chatbot({ site, mount: sections[i], onWhatsApp: showToast, iconBase: ICON_SPRITE })]),
  );

  handleActions(root, bots);
  trackActiveSection(nav, sections);
}

init();
