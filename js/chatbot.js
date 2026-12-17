/**
 * chatbot.js — reusable Chatbot class. One instance per business section.
 *
 * - Renders its own launcher (sticky to the bottom-right of its section) and a chat panel (role="dialog").
 * - Answers with the rule-based matcher in matcher.js using that business's knowledge base.
 * - Booking intents run a lead-capture flow (name -> phone -> time). The data lives only in memory
 *   for the summary message and is then cleared. Nothing is sent or stored (no network, no storage).
 * - All text is rendered with textContent. Never innerHTML.
 */
import { compileIntents, match, parseIndianMobile, parseName, parsePreferredTime, isCancel } from './matcher.js';

const MAX_INPUT = 300;
const TYPING_MS = 600;
const ANIM_MS = 200;
const SVG_NS = 'http://www.w3.org/2000/svg';

/** All bots on the page, so opening one can close the others. */
const registry = new Set();

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

function icon(name, iconBase) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `${iconBase}#i-${name}`);
  svg.append(use);
  return svg;
}

const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

export class Chatbot {
  /**
   * @param {object} opts
   * @param {object} opts.site        one entry from sites.js
   * @param {HTMLElement} opts.mount  the business <section>
   * @param {(msg: string) => void} [opts.onWhatsApp]  called for WhatsApp actions (shows the demo toast)
   * @param {string} [opts.iconBase]  path to the SVG sprite
   */
  constructor({ site, mount, onWhatsApp = () => {}, iconBase = 'assets/icons.svg' }) {
    this.site = site;
    this.bot = site.bot;
    this.mount = mount;
    this.onWhatsApp = onWhatsApp;
    this.iconBase = iconBase;
    this.kb = compileIntents(this.bot.intents);

    this.isOpen = false;
    this.unread = 0;
    this.started = false; // welcome message shown?
    this.flow = null; // null | 'name' | 'phone' | 'time'
    this.lead = null; // in-memory only, cleared after the summary
    this.pending = new Set(); // reply timers, cancelled on clear
    this.closeTimer = null;

    this.render();
    this.bindEvents();
    registry.add(this);

    // The welcome message waits for the user: show it as 1 unread on the launcher.
    this.setUnread(1);
  }

  /* ---------------------------------------------------------------- */
  /* DOM                                                               */
  /* ---------------------------------------------------------------- */

  render() {
    const id = this.site.id;
    const ids = { panel: `${id}-chat`, title: `${id}-chat-title`, desc: `${id}-chat-desc`, input: `${id}-chat-input`, count: `${id}-chat-count` };
    this.ids = ids;

    // Accessible name is built from the button's own content (no aria-label), so it always
    // contains the visible text: "Chat with us — <bot>, demo assistant <n> unread message(s)".
    this.badgeNum = el('span');
    this.badgeSuffix = el('span', { class: 'visually-hidden' });
    this.badge = el('span', { class: 'chat-launcher__badge', hidden: true }, [this.badgeNum, this.badgeSuffix]);
    this.launcher = el(
      'button',
      {
        type: 'button',
        class: 'chat-launcher',
        'aria-expanded': 'false',
        'aria-controls': ids.panel,
        'data-chat-launcher': id,
      },
      [
        icon('chat', this.iconBase),
        el('span', { class: 'chat-launcher__text', text: 'Chat with us' }),
        el('span', { class: 'visually-hidden', text: ` — ${this.bot.name}, demo assistant` }),
        this.badge,
      ],
    );

    this.log = el('div', {
      class: 'chat-log',
      role: 'log',
      'aria-live': 'polite',
      'aria-relevant': 'additions',
      'aria-label': `Conversation with ${this.bot.name}`,
      tabindex: '0',
    });
    this.typing = el('div', { class: 'chat-typing', 'aria-hidden': 'true', hidden: true }, [el('span'), el('span'), el('span')]);
    this.chips = el('div', { class: 'chat-chips', role: 'group', 'aria-label': 'Suggested questions' });

    this.input = el('textarea', {
      id: ids.input,
      class: 'chat-input',
      rows: '1',
      maxlength: String(MAX_INPUT),
      placeholder: 'Type your question…',
      autocomplete: 'off',
      'aria-describedby': ids.count,
    });
    this.counter = el('span', { id: ids.count, class: 'chat-count', text: `0/${MAX_INPUT}` });
    this.sendBtn = el('button', { type: 'submit', class: 'chat-send', 'aria-label': 'Send message' }, icon('send', this.iconBase));
    this.form = el('form', { class: 'chat-form', novalidate: true }, [
      el('label', { class: 'visually-hidden', for: ids.input, text: `Message ${this.bot.name}` }),
      this.input,
      this.sendBtn,
      this.counter,
    ]);

    this.clearBtn = el('button', { type: 'button', class: 'chat-icon-btn', 'aria-label': 'Clear chat' }, icon('trash', this.iconBase));
    this.closeBtn = el('button', { type: 'button', class: 'chat-icon-btn', 'aria-label': 'Close chat' }, icon('close', this.iconBase));

    this.panel = el(
      'div',
      {
        id: ids.panel,
        class: 'chat-panel',
        role: 'dialog',
        'aria-modal': 'false',
        'aria-labelledby': ids.title,
        'aria-describedby': ids.desc,
        hidden: true,
      },
      [
        el('div', { class: 'chat-head' }, [
          el('span', { class: 'chat-head__avatar' }, icon(this.site.logoIcon, this.iconBase)),
          el('div', { class: 'chat-head__text' }, [
            el('p', { class: 'chat-head__title', id: ids.title, text: this.bot.name }),
            el('p', { class: 'chat-head__desc', id: ids.desc, text: 'Demo assistant · no data is sent' }),
          ]),
          this.clearBtn,
          this.closeBtn,
        ]),
        this.log,
        this.typing,
        this.chips,
        this.form,
      ],
    );

    this.root = el('div', { class: 'chat-dock' }, [this.launcher, this.panel]);
    this.mount.append(this.root);
  }

  bindEvents() {
    this.launcher.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    this.closeBtn.addEventListener('click', () => this.close());
    this.clearBtn.addEventListener('click', () => this.clear());

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submit();
    });

    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        this.submit();
      }
    });
    this.input.addEventListener('input', () => this.updateCounter());

    this.panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      }
    });

    this.chips.addEventListener('click', (e) => {
      const chip = e.target.closest('button[data-chip]');
      if (chip) this.send(chip.dataset.chip);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Open / close                                                      */
  /* ---------------------------------------------------------------- */

  open({ focus = true } = {}) {
    for (const other of registry) if (other !== this && other.isOpen) other.close({ returnFocus: false });
    clearTimeout(this.closeTimer);

    if (!this.isOpen) {
      this.isOpen = true;
      this.panel.hidden = false;
      // next frame so the opacity/transform transition runs
      requestAnimationFrame(() => this.panel.classList.add('is-open'));
      this.launcher.setAttribute('aria-expanded', 'true');
      this.root.classList.add('is-open');
    }
    if (!this.started) this.welcome();
    this.setUnread(0);
    this.scrollToEnd();
    if (focus) this.input.focus({ preventScroll: true });
  }

  close({ returnFocus = true } = {}) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.panel.classList.remove('is-open');
    this.launcher.setAttribute('aria-expanded', 'false');
    this.root.classList.remove('is-open');
    this.closeTimer = setTimeout(() => {
      if (!this.isOpen) this.panel.hidden = true;
    }, ANIM_MS);
    if (returnFocus) this.launcher.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- */
  /* Conversation                                                      */
  /* ---------------------------------------------------------------- */

  welcome() {
    this.started = true;
    this.addMessage('bot', this.bot.welcome);
    this.setChips(this.bot.suggestions);
  }

  clear() {
    for (const t of this.pending) clearTimeout(t);
    this.pending.clear();
    this.typing.hidden = true;
    this.flow = null;
    this.lead = null;
    this.log.replaceChildren();
    this.welcome();
    this.input.value = '';
    this.updateCounter();
    this.input.focus({ preventScroll: true });
  }

  submit() {
    const text = this.input.value;
    this.input.value = '';
    this.updateCounter();
    this.send(text);
  }

  /** Handle one user message (typed or chip). */
  send(raw) {
    const text = String(raw ?? '').slice(0, MAX_INPUT).trim();
    if (!text) return;
    this.addMessage('user', text);
    this.setChips([]);
    const reply = this.flow ? this.continueBooking(text) : this.answer(text);
    this.replyLater(reply);
  }

  /** Work out the reply for a normal (non-booking) message. Returns { text, chips, after? }. */
  answer(text) {
    const { intent, confident } = match(text, this.kb);
    if (!confident) {
      return { text: this.bot.fallback, chips: [...this.bot.suggestions, 'Talk to us on WhatsApp'] };
    }
    if (intent.action === 'booking') return this.startBooking();
    if (intent.action === 'whatsapp') {
      return { text: intent.answer, chips: this.bot.suggestions, after: () => this.onWhatsApp('Demo — in a real build this opens WhatsApp.') };
    }
    return { text: intent.answer, chips: intent.quickReplies || this.bot.suggestions };
  }

  /* ---------------------------------------------------------------- */
  /* Lead capture (booking)                                            */
  /* ---------------------------------------------------------------- */

  /** Start the booking flow: ask for the name first. */
  startBooking() {
    this.flow = 'name';
    this.lead = {};
    return { text: this.bot.booking.askName, chips: ['Cancel'] };
  }

  /** Open the panel and begin booking right away (used by "Book now" buttons). */
  openBooking() {
    this.open();
    if (this.flow) return; // already booking: don't restart
    this.replyLater(this.startBooking());
  }

  continueBooking(text) {
    const b = this.bot.booking;
    if (isCancel(text)) {
      this.flow = null;
      this.lead = null;
      return { text: `No problem — I’ve cancelled the ${b.noun}. Anything else I can help with?`, chips: this.bot.suggestions };
    }

    if (this.flow === 'name') {
      // A known question ("what are your prices?") is answered instead of being taken as a name.
      const side = this.sideQuestion(text, 'your name');
      if (side) return side;
      const name = parseName(text);
      if (!name) return { text: 'Please enter just your name, using letters only (e.g. Priya Sharma).', chips: ['Cancel'] };
      this.lead.name = name;
      this.flow = 'phone';
      return { text: b.askPhone.replace('{name}', name), chips: ['Cancel'] };
    }

    if (this.flow === 'phone') {
      const phone = parseIndianMobile(text);
      if (!phone) {
        const side = this.sideQuestion(text, 'your 10-digit mobile number');
        if (side) return side;
        return { text: 'That doesn’t look like a valid Indian mobile number. Please enter 10 digits starting with 6, 7, 8 or 9 (e.g. 98765 43210).', chips: ['Cancel'] };
      }
      this.lead.phone = phone;
      this.flow = 'time';
      return { text: b.askTime, chips: ['Cancel'] };
    }

    // flow === 'time'
    const when = parsePreferredTime(text);
    if (!when) return { text: 'Please tell me a preferred day and time (e.g. Saturday 11 AM).', chips: ['Cancel'] };
    const masked = `${this.lead.phone.slice(0, 2)}XXXXXX${this.lead.phone.slice(-2)}`;
    const summary = [
      `Thanks! Here’s your ${b.noun} summary:`,
      `• Name: ${this.lead.name}`,
      `• Mobile: ${masked}`,
      `• Preferred: ${when}`,
      '',
      b.done,
      'Demo — no data is sent or stored.',
    ].join('\n');
    this.flow = null;
    this.lead = null; // forget everything right away
    return { text: summary, chips: this.bot.suggestions, kind: 'summary' };
  }

  /**
   * During booking, if the reply isn't a valid answer but IS a known question
   * (e.g. "what are your prices?"), answer it and remind the user what we still need.
   */
  sideQuestion(text, needed) {
    const { intent, confident } = match(text, this.kb);
    if (!confident || intent.action) return null;
    return {
      text: `${intent.answer}\n\nTo continue your ${this.bot.booking.noun}, please share ${needed} — or tap Cancel.`,
      chips: ['Cancel'],
    };
  }

  /* ---------------------------------------------------------------- */
  /* Rendering helpers                                                 */
  /* ---------------------------------------------------------------- */

  /** Show the typing indicator, then the reply after ~600ms. */
  replyLater(reply) {
    this.typing.hidden = false;
    this.scrollToEnd();
    const timer = setTimeout(() => {
      this.pending.delete(timer);
      if (!this.pending.size) this.typing.hidden = true;
      this.addMessage('bot', reply.text, reply.kind);
      this.setChips(reply.chips || []);
      if (reply.after) reply.after();
      if (!this.isOpen) this.setUnread(this.unread + 1);
    }, TYPING_MS);
    this.pending.add(timer);
  }

  addMessage(who, text, kind) {
    const now = new Date();
    const msg = el('div', { class: `chat-msg chat-msg--${who}${kind ? ` chat-msg--${kind}` : ''}` }, [
      el('span', { class: 'visually-hidden', text: who === 'bot' ? `${this.bot.name} says:` : 'You said:' }),
      el('p', { class: 'chat-msg__text', text }),
      el('time', { class: 'chat-msg__time', datetime: now.toISOString(), text: timeFormat.format(now) }),
    ]);
    this.log.append(msg);
    this.scrollToEnd();
  }

  setChips(labels) {
    this.chips.replaceChildren(
      ...labels.map((label) => el('button', { type: 'button', class: 'chat-chip', 'data-chip': label, text: label })),
    );
    this.chips.hidden = labels.length === 0;
  }

  scrollToEnd() {
    requestAnimationFrame(() => {
      this.log.scrollTop = this.log.scrollHeight;
    });
  }

  updateCounter() {
    const n = this.input.value.length;
    this.counter.textContent = `${n}/${MAX_INPUT}`;
    this.counter.classList.toggle('is-near', n >= MAX_INPUT - 50);
    // grow the textarea up to ~4 lines
    this.input.style.setProperty('height', 'auto');
    this.input.style.setProperty('height', `${Math.min(this.input.scrollHeight, 112)}px`);
  }

  setUnread(n) {
    this.unread = n;
    this.badgeNum.textContent = n > 9 ? '9+' : String(n);
    this.badgeSuffix.textContent = n === 1 ? ' unread message' : ' unread messages';
    this.badge.hidden = n === 0;
  }
}

/** Close whichever bot is open (used by tests / page code if needed). */
export function closeAllChats() {
  for (const bot of registry) bot.close({ returnFocus: false });
}
