# 10 Business Websites with Built-in Chat Assistants

**Live demo → https://nadesho3er.github.io/ai-chatbot-business-demos/**

One page, ten sample business websites (a dental clinic, a restaurant, a gym, a salon, a hotel and more). Each one is a complete mini website with its own colours, services, prices, reviews, WhatsApp button and **its own chat assistant**, which knows only about that business.

Built by **DevClud** as a portfolio piece: [Fiverr](https://www.fiverr.com/jyotiprakash497) · [GitHub](https://github.com/nadesho3er)

> **All ten businesses are fictional.** Names, addresses, prices and reviews are samples.
> The chat assistants are **rule-based demo bots** that run entirely in your browser. Nothing you type is sent or stored.

![Overview: intro and jump navigation](docs/screenshots/overview-desktop.jpg)

| Chat assistant (desktop) | Booking flow (mobile) |
|---|---|
| ![SmileCare Dental chat answering timings and prices](docs/screenshots/chat-desktop.jpg) | ![Crumbs & Co. booking flow rejecting an invalid phone number](docs/screenshots/booking-mobile.jpg) |

![A dark-themed section: Spice Route Kitchen](docs/screenshots/section-dark-desktop.jpg)

---

## What's inside

**10 sample businesses:** SmileCare Dental · Spice Route Kitchen · Nest Realty · IronPulse Fitness · Glow Studio · BrightPath Academy · Verma & Associates · Hilltop Stay · AutoFix Garage · Crumbs & Co.

**Each section has**
- A header with logo and mini navigation, a hero with a call-to-action, a services or menu grid with ₹ prices, a "Why us" block, sample reviews and a contact block with opening hours.
- A WhatsApp button. In this demo it shows a message instead of opening WhatsApp.
- **Its own chat button** at the bottom-right of the section. Opening one assistant closes any other.

**Each chat assistant has**
- A knowledge base of 16–18 topics in that business's tone of voice: services, prices, timings, location, booking, offers, payment, parking or delivery, plus business-specific ones such as dental emergencies, veg options, home loans or scholarships.
- Matching that understands typos and short forms ("timming", "ur adress pls"), with a friendly fallback, suggestion chips and a WhatsApp option when it doesn't know an answer.
- A booking flow that asks for name, then mobile number (validated as an Indian 10-digit number), then a preferred time, and shows a summary. **The details exist only in memory and are wiped right away.**
- A typing indicator, timestamps, quick-reply chips, an unread badge, clear chat, and keyboard support (Enter to send, Shift+Enter for a new line, Esc to close).

**Quality**
- Accessible: semantic HTML, one `<h1>`, a labelled `role="dialog"` chat panel, `aria-live` messages, visible focus, focus returns to the chat button after closing, AA colour contrast, and support for reduced motion.
- Responsive from 360px to 1440px+. On phones the chat becomes a bottom sheet.
- Secure: strict Content Security Policy, no inline scripts, all text rendered with `textContent` (no HTML injection), no third-party requests, no tracking, no API keys.
- Fast: plain HTML, CSS and JavaScript with no framework and no build step. The page is about 46 KB compressed.

### Lighthouse

Measured with Lighthouse 12.8.2 on 17 Dec 2026, on a local server set up like GitHub Pages (gzip, 10-minute cache):

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile | 97–100 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

Mobile Performance varied between 97 and 100 across runs. Scores on the live site may differ slightly.

---

## Run it locally

ES modules need a web server (opening `index.html` as `file://` won't work). Pick one:

```bash
npm start                 # built-in zero-dependency server → http://localhost:4173
# or
npx serve .
# or VS Codium / VS Code: right-click index.html → "Open with Live Server"
```

## Run the tests

Tests use [Playwright](https://playwright.dev/), which is a **dev-only** dependency. The website itself has no dependencies.

```bash
npm install
npx playwright install chromium   # one-time browser download
npx playwright test
```

Already have Google Chrome installed? Skip the browser download:

```bash
USE_SYSTEM_CHROME=1 npx playwright test
```

There are 51 tests in three groups:

- **unit**: the matcher and every business's knowledge base. Every suggestion chip must match an answer, plus phone and name validation.
- **desktop** (1440×900):
  - All 10 sections render, each with its own chat button.
  - Each button opens only its own bot.
  - Every business gives its own answer to the same question.
  - Unknown questions get the fallback.
  - Booking validation works, and nothing is stored.
  - Keyboard: Tab, Enter and Esc work, and focus returns to the chat button.
  - The Content Security Policy blocks injected code, and HTML typed into the chat is shown as text.
  - No console errors and no third-party requests.
- **mobile** (390×844): no horizontal scroll (also checked at 360px), and the chat panel is a full-width bottom sheet.

---

## Add a new business

Everything is data-driven. **Add one object to the `sites` array in [`js/sites.js`](js/sites.js)**; no HTML or CSS changes are needed. Copy an existing entry and change it. The main parts are:

```js
{
  id: 'freshfold',                       // unique, used in URLs (#freshfold) and element ids
  name: 'FreshFold Laundry',
  category: 'Laundry service',
  city: 'Indore',
  tagline: 'Wash, dry, fold — picked up and delivered',
  logoIcon: 'drop',                      // any icon id from assets/icons.svg (without "i-")
  headingFont: 'sans',                   // 'sans' or 'serif'
  theme: {                               // check contrast: text/bg and onPrimary/primary ≥ 4.5:1
    bg: '#f0f9ff', surface: '#ffffff', text: '#0c1a2b', muted: '#475569',
    primary: '#0369a1', onPrimary: '#ffffff', accent: '#38bdf8', border: '#e0f2fe',
  },
  hero: { eyebrow, headline, subheadline, cta: { label: 'Book a pickup', action: 'booking' },
          secondary: { label: 'See prices', target: 'services' }, highlights: [/* 3 short points */] },
  services: { title: 'Services', items: [{ name, description, price: '₹99/kg', icon: 'drop' } /* 3–6 items */] },
  whyUs: [{ title, text } /* 3 */],
  testimonials: [{ name, text, rating: 5 } /* shown with a "Sample review" label */],
  contact: { address, hours: [{ days, time }], phoneDisplay: '+91 98XXX XX111 (demo)', whatsappLabel },
  bot: {
    name: 'FreshFold Assistant',
    welcome: 'Hi! I’m the FreshFold demo assistant…',   // must say it's a demo
    fallback: 'Sorry, I didn’t get that…',
    suggestions: ['Prices', 'Pickup', 'Timings', 'Book a pickup'],
    booking: { noun: 'pickup', askName, askPhone: 'Thanks, {name}…', askTime, done },
    intents: [
      intent('greeting', 'Hello! 👋'),
      intent('prices', 'Wash & fold ₹99/kg…', { keywords: ['per kg'], quickReplies: ['Book a pickup'] }),
      intent('booking', 'Let’s book a pickup.', { keywords: ['pickup'], action: 'booking' }),
      // …12–20 intents in total
    ],
  },
}
```

**Intent tips**
- `intent(id, answer, extra)` already includes shared keywords for common topics such as greeting, prices, timings, location, booking, offers, payment, parking, delivery, contact, WhatsApp, thanks and goodbye. Add business-specific words with `extra.keywords` (strong match) and `extra.synonyms` (weaker match).
- `action: 'booking'` starts the name → phone → time flow, and `action: 'whatsapp'` shows the WhatsApp demo message.
- Every chip label in `suggestions` and `quickReplies` must match an intent. `npx playwright test --project=unit` checks this for you.
- Need a new icon? Add a `<symbol id="i-yourname" viewBox="0 0 24 24">…</symbol>` to [`assets/icons.svg`](assets/icons.svg).

---

## Deploy to GitHub Pages

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs on every push to `main`:

1. Installs the dev dependencies and runs the Playwright tests.
2. **Only if all tests pass**, it copies the public files (`index.html`, `robots.txt`, `sitemap.xml`, `css/`, `js/`, `assets/`) into a clean `_site` folder and deploys it with the official `actions/upload-pages-artifact` and `actions/deploy-pages` actions. Tests, `node_modules/`, docs and config files are **not** deployed.

Pull requests run the tests but never deploy. If a run fails, download the `playwright-report` artifact from the Actions run to see what broke.

**One-time setup:** in the GitHub repo, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**. Then push to `main`; the site will be at `https://nadesho3er.github.io/ai-chatbot-business-demos/`.

If you rename the repo, update the URLs in `index.html` (canonical, Open Graph, JSON-LD), `robots.txt` and `sitemap.xml`.

---

## About the chat assistants (honest note)

The assistants on this page are **not** connected to an AI model. They are client-side, rule-based bots: they match keywords and synonyms against a fixed knowledge base for each business. That is deliberate. GitHub Pages is public, so any AI API key placed in the website's code could be copied and misused by anyone.

**For real client projects**, the same chat interface can be connected to a real hosted AI model **through a secure backend**, such as a small serverless function. That function keeps the API key on the server, limits usage, and can draw on the business's own information. Booking details can then be sent to the business by email, WhatsApp or a CRM, with the customer's consent. None of that is included in this demo.

## Security notes

- Content Security Policy (meta tag): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'`. Because of this, there are no inline scripts, no inline event handlers and no `style=""` attributes; theme colours are set from JavaScript (`element.style.setProperty`), which the policy allows.
- GitHub Pages doesn't let you set custom HTTP headers, so protections that only work as headers (such as `frame-ancestors` or `X-Frame-Options` against embedding the page) can't be added here. Use a host that supports headers if a client needs them.
- External links use `rel="noopener noreferrer"`. No cookies, no `localStorage`, no analytics.

## Project structure

```
index.html              the single showcase page
css/base.css            reset, design tokens (4/8px spacing), layout, intro, jump-nav, footer
css/sections.css        business section styling, all driven by --biz-* theme variables
css/chatbot.css         chat button + chat panel (bottom sheet on phones)
js/sites.js             all business data: content, theme, chatbot knowledge base
js/main.js              renders the page from the data, starts one chatbot per section
js/chatbot.js           Chatbot class (UI, conversation, booking flow)
js/matcher.js           text normalising, keyword/synonym scoring, validators
assets/                 SVG icon sprite, favicon, social preview image
tests/                  Playwright tests + a tiny local server
docs/screenshots/       images used in this README
.github/workflows/      test + deploy workflow
```
