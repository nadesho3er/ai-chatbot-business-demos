/**
 * Data for all demo businesses.
 *
 * Every business is FICTIONAL. Adding a new business = adding one more object
 * to the `sites` array below — main.js renders everything from this data.
 *
 * Shape of one site:
 * {
 *   id, name, category, city, tagline, logoIcon, headingFont: 'sans' | 'serif',
 *   theme: { bg, surface, text, muted, primary, onPrimary, accent, border },
 *   hero: { eyebrow, headline, subheadline, cta: { label, action }, secondary: { label, target }, highlights[] },
 *   services: { title, items: [{ name, description, price, icon }] },
 *   whyUs: [{ title, text }],
 *   testimonials: [{ name, text, rating }],      // rendered with a "Sample review" label
 *   contact: { address, hours: [{ days, time }], phoneDisplay, whatsappLabel },
 *   bot: {
 *     name, welcome, fallback, suggestions[],
 *     booking: { noun, askName, askPhone, askTime, done },
 *     intents: [{ id, keywords[], synonyms[], answer, quickReplies?, action? }]
 *   }
 * }
 *
 * Intent actions understood by chatbot.js:
 *   'booking'  -> starts the lead-capture flow (name -> phone -> preferred time)
 *   'whatsapp' -> shows the "Demo — in a real build this opens WhatsApp" toast
 */

/* ------------------------------------------------------------------ */
/* Shared keyword lists. Each business adds its own words on top.      */
/* keywords = strong signals, synonyms = weaker related words.         */
/* ------------------------------------------------------------------ */
const COMMON = {
  greeting: {
    keywords: ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good afternoon', 'good evening'],
    synonyms: ['hii', 'hlo', 'helo', 'greetings', 'yo'],
  },
  services: {
    keywords: ['services', 'service', 'what do you do', 'what do you offer', 'offerings'],
    synonyms: ['provide', 'options', 'available', 'list'],
  },
  prices: {
    keywords: ['price', 'prices', 'cost', 'fees', 'fee', 'charges', 'rate', 'rates', 'how much'],
    synonyms: ['rs', 'rupees', 'inr', 'budget', 'expensive', 'cheap', 'affordable', 'pricing'],
  },
  timings: {
    keywords: ['timings', 'timing', 'hours', 'open', 'close', 'closing', 'opening', 'working hours'],
    synonyms: ['when', 'time', 'sunday', 'saturday', 'today', 'holiday', 'schedule'],
  },
  location: {
    keywords: ['location', 'address', 'where', 'located', 'directions', 'map'],
    synonyms: ['reach', 'area', 'near', 'landmark', 'find you', 'route'],
  },
  booking: {
    keywords: ['book', 'booking', 'appointment', 'reserve', 'reservation', 'schedule a visit'],
    synonyms: ['slot', 'visit', 'fix', 'register', 'enquiry', 'enquire'],
  },
  offers: {
    keywords: ['offer', 'offers', 'discount', 'deal', 'deals', 'promo', 'coupon'],
    synonyms: ['sale', 'festive', 'combo', 'free', 'cashback', 'special'],
  },
  payment: {
    keywords: ['payment', 'pay', 'upi', 'card', 'cash', 'gpay', 'paytm', 'phonepe'],
    synonyms: ['emi', 'credit', 'debit', 'netbanking', 'methods', 'online payment'],
  },
  parking: {
    keywords: ['parking', 'park', 'car park', 'two wheeler'],
    synonyms: ['vehicle', 'bike', 'space'],
  },
  delivery: {
    keywords: ['delivery', 'deliver', 'home delivery', 'takeaway', 'take away', 'parcel'],
    synonyms: ['swiggy', 'zomato', 'order online', 'ship', 'courier'],
  },
  contact: {
    keywords: ['contact', 'phone', 'call', 'number', 'email', 'reach you'],
    synonyms: ['mobile', 'talk', 'speak', 'human', 'person', 'staff'],
  },
  whatsapp: {
    keywords: ['whatsapp', 'whats app', 'wa', 'chat on whatsapp'],
    synonyms: ['message', 'text'],
  },
  thanks: {
    keywords: ['thanks', 'thank you', 'thank', 'thx', 'ty', 'dhanyavaad', 'shukriya'],
    synonyms: ['great', 'awesome', 'helpful', 'nice', 'cool', 'perfect'],
  },
  goodbye: {
    keywords: ['bye', 'goodbye', 'see you', 'good night', 'ttyl'],
    synonyms: ['later', 'done', 'exit', 'leave', 'cya'],
  },
};

/**
 * Build one intent. Shared words come from COMMON[id] (if any);
 * `extra.keywords` / `extra.synonyms` add business-specific words.
 */
function intent(id, answer, extra = {}) {
  const base = COMMON[id] || { keywords: [], synonyms: [] };
  const out = {
    id,
    keywords: [...base.keywords, ...(extra.keywords || [])],
    synonyms: [...base.synonyms, ...(extra.synonyms || [])],
    answer,
  };
  if (extra.quickReplies) out.quickReplies = extra.quickReplies;
  if (extra.action) out.action = extra.action;
  return out;
}

export const sites = [
  /* ================================================================ */
  /* 1. Dental clinic                                                  */
  /* ================================================================ */
  {
    id: 'smilecare',
    name: 'SmileCare Dental',
    category: 'Dental clinic',
    city: 'Bhubaneswar',
    tagline: 'Gentle dentistry for the whole family',
    logoIcon: 'tooth',
    headingFont: 'sans',
    theme: {
      bg: '#f0fdfa',
      surface: '#ffffff',
      text: '#0f172a',
      muted: '#475569',
      primary: '#0f766e',
      onPrimary: '#ffffff',
      accent: '#14b8a6',
      border: '#ccfbf1',
    },
    hero: {
      eyebrow: 'Dental clinic · Bhubaneswar',
      headline: 'Healthy smiles, without the fear.',
      subheadline:
        'Pain-free check-ups, whitening, braces and implants — with clear prices and same-week appointments.',
      cta: { label: 'Book an appointment', action: 'booking' },
      secondary: { label: 'See treatments', target: 'services' },
      highlights: ['Digital X-ray', 'Sterilised kits', 'Open on Sundays'],
    },
    services: {
      title: 'Treatments',
      items: [
        { name: 'Check-up & cleaning', description: 'Full exam, scaling and polishing in one visit.', price: '₹800', icon: 'tooth' },
        { name: 'Teeth whitening', description: 'In-clinic whitening, up to 6 shades brighter.', price: '₹6,500', icon: 'sparkle' },
        { name: 'Root canal', description: 'Single-sitting RCT with rotary instruments.', price: 'from ₹4,500', icon: 'shield' },
        { name: 'Braces & aligners', description: 'Metal, ceramic or clear aligners with EMI.', price: 'from ₹35,000', icon: 'smile' },
        { name: 'Dental implants', description: 'Permanent tooth replacement, lifetime warranty.', price: 'from ₹25,000', icon: 'implant' },
        { name: 'Kids dentistry', description: 'Friendly check-ups and fluoride for children.', price: '₹600', icon: 'child' },
      ],
    },
    whyUs: [
      { title: 'Pain-free approach', text: 'Numbing gel and gentle techniques for anxious patients.' },
      { title: 'Transparent pricing', text: 'You get a written estimate before any treatment starts.' },
      { title: 'Modern equipment', text: 'Digital X-rays with lower radiation and instant results.' },
    ],
    testimonials: [
      { name: 'Ananya P.', text: 'I was scared of root canals. It was over in one sitting and honestly painless.', rating: 5 },
      { name: 'Rakesh M.', text: 'Clear estimate upfront, no surprise charges. My kids actually like coming here.', rating: 5 },
    ],
    contact: {
      address: 'Shop 12, Lotus Arcade, Saheed Nagar, Bhubaneswar 751007',
      hours: [
        { days: 'Mon – Sat', time: '9:30 AM – 8:00 PM' },
        { days: 'Sunday', time: '10:00 AM – 1:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX101 (demo)',
      whatsappLabel: 'WhatsApp the clinic',
    },
    bot: {
      name: 'SmileCare Assistant',
      welcome:
        'Hi! I’m the SmileCare demo assistant 🦷 This is a sample clinic, so I answer from a fixed list. Ask me about treatments, prices, timings or booking.',
      fallback:
        'Sorry, I didn’t quite get that. I can help with treatments, prices, timings, location or booking an appointment.',
      suggestions: ['Treatments', 'Prices', 'Timings', 'Book appointment'],
      booking: {
        noun: 'appointment',
        askName: 'Happy to help you book. What’s your name?',
        askPhone: 'Thanks, {name}. What’s your 10-digit mobile number?',
        askTime: 'Which day and time suits you? (e.g. Saturday 11 AM)',
        done: 'Our front desk would call you to confirm the slot.',
      },
      intents: [
        intent('greeting', 'Hello! 😊 How can I help with your smile today?', {
          quickReplies: ['Treatments', 'Prices', 'Book appointment'],
        }),
        intent(
          'services',
          'We offer check-ups & cleaning, teeth whitening, root canals, braces & clear aligners, dental implants and kids dentistry.',
          { keywords: ['treatment', 'treatments', 'procedures'], synonyms: ['dentist', 'teeth', 'tooth'], quickReplies: ['Prices', 'Book appointment'] },
        ),
        intent(
          'prices',
          'Our starting prices:\n• Check-up & cleaning — ₹800\n• Whitening — ₹6,500\n• Root canal — from ₹4,500\n• Braces / aligners — from ₹35,000\n• Implants — from ₹25,000\n• Kids check-up — ₹600\nYou always get a written estimate first.',
          { keywords: ['consultation fee', 'root canal cost', 'implant cost'], quickReplies: ['Offers', 'Payment options'] },
        ),
        intent('timings', 'We’re open Mon–Sat 9:30 AM – 8:00 PM, and Sunday 10:00 AM – 1:00 PM.', {
          quickReplies: ['Book appointment', 'Location'],
        }),
        intent(
          'location',
          'We’re at Shop 12, Lotus Arcade, Saheed Nagar, Bhubaneswar 751007 (fictional address). Look for the teal SmileCare board on the ground floor.',
          { quickReplies: ['Parking', 'Timings'] },
        ),
        intent('booking', 'Sure, let’s book your appointment.', {
          keywords: ['consultation', 'checkup', 'check up', 'see the dentist'],
          action: 'booking',
        }),
        intent('offers', 'This month: free consultation with any cleaning, and 10% off whitening for first-time patients. (Sample offer.)', {
          quickReplies: ['Book appointment', 'Prices'],
        }),
        intent('payment', 'We accept UPI, cards and cash. Braces and implants are available on 0% EMI for up to 9 months.', {
          quickReplies: ['Prices'],
        }),
        intent('parking', 'Yes, there’s free parking for cars and two-wheelers in the Lotus Arcade basement.'),
        intent('contact', 'You can call us on +91 98XXX XX101 (demo number) or message us on WhatsApp.', {
          quickReplies: ['WhatsApp', 'Book appointment'],
        }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'emergency',
          'For a dental emergency (severe pain, swelling, broken tooth), come in straight away during clinic hours — we keep emergency slots every day.',
          {
            keywords: ['emergency', 'urgent', 'severe pain', 'tooth pain', 'toothache', 'swelling', 'broken tooth'],
            synonyms: ['pain', 'hurts', 'bleeding', 'accident'],
            quickReplies: ['Timings', 'Location'],
          },
        ),
        intent('insurance', 'We provide itemised bills you can claim with most health insurers. Cashless insurance isn’t available yet.', {
          keywords: ['insurance', 'mediclaim', 'claim', 'cashless'],
          synonyms: ['policy', 'reimbursement'],
        }),
        intent('kids', 'Yes! We see children from age 2. Kids check-ups are ₹600 and include a fluoride treatment.', {
          keywords: ['kids', 'children', 'child', 'baby', 'son', 'daughter'],
          synonyms: ['paediatric', 'pediatric', 'family'],
        }),
        intent(
          'pain',
          'Most treatments are done under local anaesthesia, and we use numbing gel before injections. Tell us if you’re anxious — we’ll go slow.',
          { keywords: ['painful', 'does it hurt', 'scared', 'afraid', 'anxiety'], synonyms: ['nervous', 'fear', 'anaesthesia'] },
        ),
        intent('thanks', 'You’re welcome! Keep smiling 😁'),
        intent('goodbye', 'Bye! Remember to brush twice a day 🪥'),
      ],
    },
  },

  /* ================================================================ */
  /* 2. Restaurant                                                     */
  /* ================================================================ */
  {
    id: 'spiceroute',
    name: 'Spice Route Kitchen',
    category: 'Restaurant',
    city: 'Hyderabad',
    tagline: 'Regional Indian food, cooked slow',
    logoIcon: 'bowl',
    headingFont: 'serif',
    theme: {
      bg: '#1c1210',
      surface: '#2a1b16',
      text: '#fdf4e7',
      muted: '#d6c3ad',
      primary: '#f59e0b',
      onPrimary: '#1c1210',
      accent: '#fb923c',
      border: '#4a3128',
    },
    hero: {
      eyebrow: 'Restaurant · Hyderabad',
      headline: 'Every state’s best dish, on one table.',
      subheadline: 'Dum biryani, Chettinad curries and Bengali sweets — slow-cooked the traditional way.',
      cta: { label: 'Reserve a table', action: 'booking' },
      secondary: { label: 'View menu', target: 'services' },
      highlights: ['Family seating', 'Pure-veg kitchen section', 'Home delivery'],
    },
    services: {
      title: 'Menu highlights',
      items: [
        { name: 'Hyderabadi dum biryani', description: 'Aged basmati, slow-cooked on dum for 3 hours.', price: '₹349', icon: 'bowl' },
        { name: 'Chettinad chicken', description: 'Fiery Tamil Nadu curry with hand-ground spices.', price: '₹329', icon: 'chili' },
        { name: 'Paneer butter masala', description: 'Creamy tomato gravy, fresh cottage cheese.', price: '₹279', icon: 'leaf' },
        { name: 'Kerala appam & stew', description: 'Lacy appams with coconut vegetable stew.', price: '₹229', icon: 'leaf' },
        { name: 'Royal thali', description: 'Twelve items, unlimited refills at lunch.', price: '₹399', icon: 'thali' },
        { name: 'Rasmalai (2 pcs)', description: 'Soft chenna discs in saffron milk.', price: '₹129', icon: 'sweet' },
      ],
    },
    whyUs: [
      { title: 'Spices ground daily', text: 'No ready-made masalas — every blend is roasted in-house.' },
      { title: 'Separate veg kitchen', text: 'Vegetarian dishes are cooked in their own section.' },
      { title: 'Family friendly', text: 'Large tables, high chairs and a calm dining room.' },
    ],
    testimonials: [
      { name: 'Farhan A.', text: 'The biryani tastes like my grandmother’s. Generous portions too.', rating: 5 },
      { name: 'Lakshmi R.', text: 'Finally real Chettinad food in this city. The thali is great value.', rating: 4 },
    ],
    contact: {
      address: '2nd Floor, Saffron Square, Road No. 36, Jubilee Hills, Hyderabad 500033',
      hours: [
        { days: 'Every day', time: '12:00 PM – 3:30 PM' },
        { days: 'Every day', time: '7:00 PM – 11:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX102 (demo)',
      whatsappLabel: 'Order on WhatsApp',
    },
    bot: {
      name: 'Spice Route Host',
      welcome:
        'Namaste! 🍛 I’m the Spice Route demo assistant — this is a sample restaurant, so my answers are pre-written. Ask about the menu, timings, delivery or table bookings.',
      fallback:
        'Hmm, that one’s not on my menu! I can tell you about dishes, prices, timings, delivery or reserve a table.',
      suggestions: ['Menu', 'Timings', 'Delivery', 'Reserve a table'],
      booking: {
        noun: 'table reservation',
        askName: 'Lovely! Who should we reserve the table for?',
        askPhone: 'Thanks, {name}. Your 10-digit mobile number, please?',
        askTime: 'Which day, time and how many guests? (e.g. Friday 8 PM, 4 people)',
        done: 'In a real build, the restaurant would confirm your table by call or WhatsApp.',
      },
      intents: [
        intent('greeting', 'Hello and welcome! 😋 Hungry? Ask me anything about our food.', {
          quickReplies: ['Menu', 'Reserve a table'],
        }),
        intent(
          'services',
          'House favourites: Hyderabadi dum biryani, Chettinad chicken, paneer butter masala, Kerala appam & stew, the Royal thali and rasmalai.',
          {
            keywords: ['menu', 'dishes', 'food', 'what to eat', 'specials', 'recommend'],
            synonyms: ['eat', 'dish', 'cuisine', 'popular', 'best'],
            quickReplies: ['Prices', 'Veg options'],
          },
        ),
        intent(
          'prices',
          'Biryani ₹349 · Chettinad chicken ₹329 · Paneer butter masala ₹279 · Appam & stew ₹229 · Royal thali ₹399 · Rasmalai ₹129. Prices include GST.',
          { keywords: ['menu price', 'cost for two', 'price for two'], quickReplies: ['Offers'] },
        ),
        intent('timings', 'We serve lunch 12:00–3:30 PM and dinner 7:00–11:00 PM, every day including Sundays.', {
          quickReplies: ['Reserve a table'],
        }),
        intent(
          'location',
          'Find us on the 2nd floor of Saffron Square, Road No. 36, Jubilee Hills, Hyderabad (fictional address).',
          { quickReplies: ['Parking', 'Timings'] },
        ),
        intent('booking', 'Let’s get you a table!', {
          keywords: ['table', 'book a table', 'reserve a table', 'dine in'],
          synonyms: ['seats', 'party', 'dinner'],
          action: 'booking',
        }),
        intent('offers', 'Weekday lunch: unlimited Royal thali refills. Birthdays get a free dessert. (Sample offers.)', {
          quickReplies: ['Reserve a table'],
        }),
        intent('payment', 'We take UPI, all major cards and cash. Sodexo / meal cards are accepted too.'),
        intent('delivery', 'Yes! We deliver within 6 km. Order on WhatsApp, or through the usual food apps. Biryani travels best 😉', {
          quickReplies: ['WhatsApp', 'Menu'],
        }),
        intent('parking', 'Saffron Square has paid basement parking, and valet parking is available on weekends.'),
        intent('contact', 'Call us on +91 98XXX XX102 (demo number) or WhatsApp us for orders.', {
          quickReplies: ['WhatsApp'],
        }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'veg',
          'Plenty of veg! Paneer butter masala, appam & stew, veg dum biryani and a veg Royal thali — all cooked in our separate veg section.',
          {
            keywords: ['veg', 'vegetarian', 'pure veg', 'vegan', 'jain'],
            synonyms: ['paneer', 'no meat', 'eggless'],
          },
        ),
        intent('spice', 'You can ask for any dish mild, medium or extra hot. Chettinad chicken is our spiciest 🌶️', {
          keywords: ['spicy', 'spice level', 'mild', 'less spicy', 'hot'],
          synonyms: ['chilli', 'chili'],
        }),
        intent('party', 'We host private parties for 20–60 guests with custom menus. Share your date and we’ll plan it with you.', {
          keywords: ['party', 'birthday', 'private dining', 'catering', 'event', 'group'],
          synonyms: ['celebration', 'function', 'anniversary'],
          quickReplies: ['Reserve a table'],
        }),
        intent('thanks', 'Our pleasure! See you at the table 🍽️'),
        intent('goodbye', 'Goodbye! Come hungry next time 😄'),
      ],
    },
  },

  /* ================================================================ */
  /* 3. Real estate                                                    */
  /* ================================================================ */
  {
    id: 'nestrealty',
    name: 'Nest Realty',
    category: 'Real estate agency',
    city: 'Pune',
    tagline: 'Verified homes, honest advice',
    logoIcon: 'home',
    headingFont: 'sans',
    theme: {
      bg: '#f8fafc',
      surface: '#ffffff',
      text: '#0b1324',
      muted: '#475569',
      primary: '#1e3a8a',
      onPrimary: '#ffffff',
      accent: '#b45309',
      border: '#e2e8f0',
    },
    hero: {
      eyebrow: 'Real estate · Pune',
      headline: 'Find a home you’ll love coming back to.',
      subheadline: 'RERA-verified apartments, villas and rentals across Pune — with zero-pressure site visits.',
      cta: { label: 'Schedule a site visit', action: 'booking' },
      secondary: { label: 'Browse listings', target: 'services' },
      highlights: ['RERA-verified projects', 'Home-loan help', 'Free site visits'],
    },
    services: {
      title: 'Featured listings',
      items: [
        { name: '2 BHK · Baner', description: '980 sq ft, gym & pool, ready to move.', price: '₹89 lakh', icon: 'building' },
        { name: '3 BHK · Kharadi', description: '1,450 sq ft, near IT parks, possession 2027.', price: '₹1.35 crore', icon: 'building' },
        { name: '4 BHK villa · Bavdhan', description: 'Private garden, hill views, gated community.', price: '₹2.8 crore', icon: 'home' },
        { name: '1 BHK rental · Hinjewadi', description: 'Semi-furnished, 5 min to Phase 1.', price: '₹18,000/month', icon: 'key' },
        { name: 'Commercial office · Viman Nagar', description: '1,200 sq ft, plug-and-play.', price: '₹95,000/month', icon: 'briefcase' },
      ],
    },
    whyUs: [
      { title: 'Verified documents', text: 'Every listing is checked for RERA and clear title.' },
      { title: 'One advisor, start to finish', text: 'From shortlisting to registration, the same person helps you.' },
      { title: 'Loan assistance', text: 'We compare offers from multiple banks for you.' },
    ],
    testimonials: [
      { name: 'Sneha & Amit K.', text: 'They showed us only what fit our budget. Bought our 2 BHK in three weeks.', rating: 5 },
      { name: 'Vikram S.', text: 'Very patient with all my paperwork questions as an NRI buyer.', rating: 5 },
    ],
    contact: {
      address: 'Office 4B, Crest Business Bay, Baner Road, Pune 411045',
      hours: [
        { days: 'Mon – Sat', time: '10:00 AM – 7:00 PM' },
        { days: 'Sunday', time: 'Site visits by appointment' },
      ],
      phoneDisplay: '+91 98XXX XX103 (demo)',
      whatsappLabel: 'WhatsApp an advisor',
    },
    bot: {
      name: 'Nest Advisor',
      welcome:
        'Hello, I’m the Nest Realty demo assistant 🏡 This is a sample agency, so listings and answers are illustrative. Ask about properties, prices, loans or a site visit.',
      fallback:
        'I’m not sure about that one. I can share listings, price ranges, home-loan info or schedule a site visit.',
      suggestions: ['Listings', 'Price range', 'Home loan', 'Site visit'],
      booking: {
        noun: 'site visit',
        askName: 'Great, let’s plan a site visit. May I have your name?',
        askPhone: 'Thank you, {name}. Your 10-digit mobile number?',
        askTime: 'Which property and preferred day/time? (e.g. Baner 2 BHK, Sunday 11 AM)',
        done: 'An advisor would call to confirm the visit and share the location pin.',
      },
      intents: [
        intent('greeting', 'Hello! Looking to buy, rent or invest?', { quickReplies: ['Buy', 'Rent', 'Listings'] }),
        intent(
          'services',
          'We help with buying, renting and selling homes, plus commercial spaces, home-loan assistance and documentation support.',
          { synonyms: ['sell', 'agent', 'broker'], quickReplies: ['Listings', 'Home loan'] },
        ),
        intent(
          'listings',
          'Featured right now:\n• 2 BHK Baner — ₹89 lakh\n• 3 BHK Kharadi — ₹1.35 cr\n• 4 BHK villa Bavdhan — ₹2.8 cr\n• 1 BHK rental Hinjewadi — ₹18k/month\n• Office Viman Nagar — ₹95k/month',
          {
            keywords: ['listings', 'properties', 'property', 'flats', 'flat', 'apartment', 'bhk', 'villa', 'buy'],
            synonyms: ['house', 'home', 'homes', 'available'],
            quickReplies: ['Site visit', 'Home loan'],
          },
        ),
        intent(
          'prices',
          'Apartments start around ₹65 lakh for a 2 BHK and go up to ₹3 crore for villas. Rentals start at ₹15,000/month. Tell me your budget and area and an advisor will shortlist.',
          { keywords: ['budget', 'price range', 'rate per sq ft'], quickReplies: ['Listings', 'Site visit'] },
        ),
        intent('timings', 'Our office is open Mon–Sat 10:00 AM – 7:00 PM. Sunday site visits are by appointment.', {
          quickReplies: ['Site visit'],
        }),
        intent('location', 'Our office: Office 4B, Crest Business Bay, Baner Road, Pune (fictional address). We cover all of Pune.', {
          quickReplies: ['Parking'],
        }),
        intent('booking', 'Sure — let’s schedule a site visit.', {
          keywords: ['site visit', 'visit', 'see the flat', 'viewing'],
          synonyms: ['tour', 'inspect'],
          action: 'booking',
        }),
        intent('offers', 'Selected projects offer no floor-rise charges and free modular kitchens until month-end. (Sample offer.)'),
        intent('payment', 'Our brokerage is 1% for purchases and one month’s rent for rentals, payable by bank transfer or UPI after the deal.', {
          keywords: ['brokerage', 'commission'],
        }),
        intent('parking', 'Visitor parking is available at Crest Business Bay. Most of our listed apartments include one covered car park.'),
        intent('contact', 'Call +91 98XXX XX103 (demo number) or WhatsApp an advisor.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent('rent', 'Rentals start at ₹15,000/month. We handle the agreement, police verification and move-in checklist.', {
          keywords: ['rent', 'rental', 'lease', 'tenant', 'pg'],
          synonyms: ['renting', 'monthly'],
          quickReplies: ['Listings'],
        }),
        intent(
          'loan',
          'We work with several banks and can help you compare home-loan rates, check eligibility and prepare documents — at no extra cost.',
          {
            keywords: ['loan', 'home loan', 'emi', 'bank', 'finance', 'mortgage'],
            synonyms: ['interest', 'eligibility', 'down payment'],
          },
        ),
        intent('rera', 'Yes, every project we list is RERA-registered, and we share the RERA number with you before a visit.', {
          keywords: ['rera', 'legal', 'documents', 'title', 'verified'],
          synonyms: ['paperwork', 'registration', 'safe'],
        }),
        intent('nri', 'We regularly help NRI buyers with video walkthroughs, power-of-attorney guidance and NRI home loans.', {
          keywords: ['nri', 'abroad', 'overseas', 'outside india'],
          synonyms: ['remote', 'video call'],
        }),
        intent('thanks', 'Happy to help! Here’s to finding your nest 🏠'),
        intent('goodbye', 'Goodbye! Reach out whenever you’re ready to visit.'),
      ],
    },
  },

  /* ================================================================ */
  /* 4. Gym                                                            */
  /* ================================================================ */
  {
    id: 'ironpulse',
    name: 'IronPulse Fitness',
    category: 'Gym & fitness studio',
    city: 'Bengaluru',
    tagline: 'Train hard. Recover smart.',
    logoIcon: 'dumbbell',
    headingFont: 'sans',
    theme: {
      bg: '#0a0a0a',
      surface: '#171717',
      text: '#fafafa',
      muted: '#a3a3a3',
      primary: '#a3e635',
      onPrimary: '#0a0a0a',
      accent: '#a3e635',
      border: '#2e2e2e',
    },
    hero: {
      eyebrow: 'Gym · Bengaluru',
      headline: 'Stronger every week. Guaranteed effort.',
      subheadline: 'Strength floor, HIIT classes and certified coaches — open from 5 AM for early risers.',
      cta: { label: 'Book a free trial', action: 'booking' },
      secondary: { label: 'See plans', target: 'services' },
      highlights: ['Free trial session', 'Certified trainers', '5 AM – 11 PM'],
    },
    services: {
      title: 'Membership plans',
      items: [
        { name: 'Monthly', description: 'Full gym floor access, all day.', price: '₹2,499/month', icon: 'dumbbell' },
        { name: 'Quarterly', description: 'Gym + 2 group classes a week.', price: '₹6,499', icon: 'calendar' },
        { name: 'Annual', description: 'Unlimited classes + body-composition scans.', price: '₹19,999', icon: 'trophy' },
        { name: 'Personal training', description: '12 one-on-one sessions with a coach.', price: '₹9,000', icon: 'coach' },
        { name: 'HIIT & Zumba classes', description: 'Drop-in group classes, 45 minutes.', price: '₹299/class', icon: 'bolt' },
      ],
    },
    whyUs: [
      { title: 'Real coaching', text: 'Every member gets a starter plan and a monthly check-in.' },
      { title: 'Never crowded', text: 'Member cap per hour so you never wait for a rack.' },
      { title: 'Clean & safe', text: 'Equipment wiped down hourly, separate women’s changing area.' },
    ],
    testimonials: [
      { name: 'Karthik V.', text: 'Lost 9 kg in 4 months with the coaches here. No gimmicks, just consistency.', rating: 5 },
      { name: 'Divya N.', text: 'The 6 AM HIIT batch is the best start to my day. Great energy.', rating: 5 },
    ],
    contact: {
      address: '3rd Floor, Orbit Mall, 100 Feet Road, Indiranagar, Bengaluru 560038',
      hours: [
        { days: 'Mon – Sat', time: '5:00 AM – 11:00 PM' },
        { days: 'Sunday', time: '6:00 AM – 12:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX104 (demo)',
      whatsappLabel: 'WhatsApp the front desk',
    },
    bot: {
      name: 'IronPulse Coach Bot',
      welcome:
        'Hey champ! 💪 I’m the IronPulse demo assistant — this gym is a sample, and my replies are pre-set. Ask about plans, timings, classes or grab a free trial.',
      fallback: 'Didn’t catch that rep! Try asking about plans, prices, timings, classes or a free trial.',
      suggestions: ['Plans', 'Timings', 'Classes', 'Free trial'],
      booking: {
        noun: 'free trial',
        askName: 'Let’s get you moving! What’s your name?',
        askPhone: 'Nice, {name}! Your 10-digit mobile number?',
        askTime: 'When do you want to come in? (e.g. Tomorrow 6 AM)',
        done: 'A coach would call to confirm your trial and goals.',
      },
      intents: [
        intent('greeting', 'Hey! Ready to train? 🔥', { quickReplies: ['Plans', 'Free trial'] }),
        intent(
          'services',
          'We’ve got a full strength floor, cardio zone, HIIT & Zumba classes, personal training and body-composition scans.',
          { keywords: ['facilities', 'equipment', 'workout'], synonyms: ['machines', 'weights', 'cardio'], quickReplies: ['Plans', 'Classes'] },
        ),
        intent(
          'prices',
          'Plans:\n• Monthly — ₹2,499\n• Quarterly — ₹6,499\n• Annual — ₹19,999\n• Personal training (12 sessions) — ₹9,000\n• Drop-in class — ₹299',
          {
            keywords: ['plans', 'plan', 'membership', 'package', 'packages', 'subscription'],
            synonyms: ['monthly', 'yearly', 'annual', 'quarterly'],
            quickReplies: ['Offers', 'Free trial'],
          },
        ),
        intent('timings', 'Mon–Sat 5:00 AM – 11:00 PM, Sunday 6:00 AM – 12:00 PM. Least crowded: 11 AM – 4 PM.', {
          keywords: ['crowd', 'rush hour', 'peak'],
          quickReplies: ['Free trial'],
        }),
        intent('location', 'We’re on the 3rd floor of Orbit Mall, 100 Feet Road, Indiranagar, Bengaluru (fictional address).', {
          quickReplies: ['Parking'],
        }),
        intent('booking', 'Awesome — let’s book your free trial.', {
          keywords: ['trial', 'free trial', 'try', 'join', 'sign up', 'enroll'],
          synonyms: ['start', 'register', 'demo session'],
          action: 'booking',
        }),
        intent('offers', 'New-year deal: annual plan + 2 PT sessions free. Couples get 15% off quarterly plans. (Sample offers.)', {
          quickReplies: ['Plans', 'Free trial'],
        }),
        intent('payment', 'UPI, cards and cash accepted. The annual plan is available on 3-month no-cost EMI.'),
        intent('parking', 'Free 2-hour parking for members in the Orbit Mall basement — just validate your ticket at the desk.'),
        intent('contact', 'Call the front desk on +91 98XXX XX104 (demo number) or WhatsApp us.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'classes',
          'Group classes: HIIT (6 AM & 7 PM), Zumba (8 AM & 6 PM), Yoga (7 AM), Strength basics (Sat 9 AM). 45 minutes each.',
          {
            keywords: ['classes', 'class', 'batch', 'hiit', 'zumba', 'yoga', 'group'],
            synonyms: ['schedule', 'session', 'timetable'],
            quickReplies: ['Free trial'],
          },
        ),
        intent('trainer', 'All trainers are certified. Personal training is ₹9,000 for 12 sessions, including a diet plan.', {
          keywords: ['trainer', 'personal trainer', 'pt', 'coach', 'diet', 'weight loss'],
          synonyms: ['nutrition', 'fat loss', 'muscle', 'gain'],
          quickReplies: ['Plans', 'Free trial'],
        }),
        intent('women', 'Yes — we have a separate women’s changing room, female trainers and a women-only Zumba batch at 11 AM.', {
          keywords: ['women', 'ladies', 'female', 'girls'],
          synonyms: ['safe', 'privacy'],
        }),
        intent('thanks', 'Anytime! Stay hydrated 💧'),
        intent('goodbye', 'Bye! See you on the floor 🏋️'),
      ],
    },
  },

  /* ================================================================ */
  /* 5. Salon & spa                                                    */
  /* ================================================================ */
  {
    id: 'glowstudio',
    name: 'Glow Studio',
    category: 'Salon & spa',
    city: 'Jaipur',
    tagline: 'Hair, skin & self-care',
    logoIcon: 'sparkle',
    headingFont: 'serif',
    theme: {
      bg: '#fdf2f8',
      surface: '#ffffff',
      text: '#3b0a2a',
      muted: '#6b3a57',
      primary: '#9d174d',
      onPrimary: '#ffffff',
      accent: '#f472b6',
      border: '#fbcfe8',
    },
    hero: {
      eyebrow: 'Salon & spa · Jaipur',
      headline: 'Your hour of calm, beautifully done.',
      subheadline: 'Haircuts, colour, facials and spa rituals by senior stylists — using salon-grade products.',
      cta: { label: 'Book a slot', action: 'booking' },
      secondary: { label: 'View services', target: 'services' },
      highlights: ['Senior stylists', 'Bridal packages', 'Hygienic tools'],
    },
    services: {
      title: 'Services',
      items: [
        { name: 'Haircut & styling', description: 'Consultation, wash, cut and blow-dry.', price: 'from ₹699', icon: 'scissors' },
        { name: 'Global hair colour', description: 'Ammonia-free colour with gloss finish.', price: 'from ₹2,999', icon: 'drop' },
        { name: 'Hydra facial', description: 'Deep cleanse, exfoliation and hydration.', price: '₹3,499', icon: 'sparkle' },
        { name: 'Full-body massage', description: '60 minutes, aromatherapy oils.', price: '₹2,499', icon: 'lotus' },
        { name: 'Manicure & pedicure', description: 'Spa mani-pedi with nail art option.', price: '₹1,499', icon: 'hand' },
        { name: 'Bridal package', description: 'Trial, HD makeup, hair and draping.', price: 'from ₹18,000', icon: 'crown' },
      ],
    },
    whyUs: [
      { title: 'Single-use hygiene', text: 'Fresh towels and sterilised tools for every client.' },
      { title: 'Patch tests first', text: 'We patch-test colour and skin products before use.' },
      { title: 'On-time slots', text: 'Appointments run on schedule — no long waits.' },
    ],
    testimonials: [
      { name: 'Meera J.', text: 'Best hydra facial I’ve had. My skin glowed for a week.', rating: 5 },
      { name: 'Ritika S.', text: 'They did my bridal look and it lasted the whole night. So calm and professional.', rating: 5 },
    ],
    contact: {
      address: 'G-7, Pink Pearl Plaza, C-Scheme, Jaipur 302001',
      hours: [
        { days: 'Tue – Sun', time: '10:00 AM – 8:30 PM' },
        { days: 'Monday', time: 'Closed' },
      ],
      phoneDisplay: '+91 98XXX XX105 (demo)',
      whatsappLabel: 'WhatsApp to book',
    },
    bot: {
      name: 'Glow Concierge',
      welcome:
        'Hi lovely! ✨ I’m Glow Studio’s demo assistant — a sample salon with pre-written answers. Ask me about services, prices, timings or booking a slot.',
      fallback: 'Oops, I didn’t catch that 💭 I can help with services, prices, timings, bridal packages or booking.',
      suggestions: ['Services', 'Prices', 'Bridal', 'Book a slot'],
      booking: {
        noun: 'salon appointment',
        askName: 'Let’s book you in 💅 What’s your name?',
        askPhone: 'Thanks, {name}! Your 10-digit mobile number?',
        askTime: 'Which service and when? (e.g. Facial, Saturday 4 PM)',
        done: 'The studio would confirm your slot and stylist on WhatsApp.',
      },
      intents: [
        intent('greeting', 'Hello! 🌸 Treating yourself today?', { quickReplies: ['Services', 'Book a slot'] }),
        intent(
          'services',
          'We offer haircuts & styling, hair colour, facials, full-body massages, mani-pedis and bridal makeup packages.',
          {
            keywords: ['haircut', 'hair', 'facial', 'spa', 'massage', 'makeup', 'manicure', 'pedicure'],
            synonyms: ['skin', 'nails', 'beauty', 'grooming'],
            quickReplies: ['Prices', 'Book a slot'],
          },
        ),
        intent(
          'prices',
          'Haircut from ₹699 · Hair colour from ₹2,999 · Hydra facial ₹3,499 · Massage ₹2,499 · Mani-pedi ₹1,499 · Bridal from ₹18,000.',
          { keywords: ['rate card', 'price list'], quickReplies: ['Offers'] },
        ),
        intent('timings', 'We’re open Tuesday to Sunday, 10:00 AM – 8:30 PM. Closed on Mondays.', {
          keywords: ['monday'],
          quickReplies: ['Book a slot'],
        }),
        intent('location', 'Find us at G-7, Pink Pearl Plaza, C-Scheme, Jaipur (fictional address).', {
          quickReplies: ['Parking'],
        }),
        intent('booking', 'Yay — let’s book your slot!', {
          keywords: ['book a slot', 'slot'],
          synonyms: ['session'],
          action: 'booking',
        }),
        intent('offers', 'Weekday special: 20% off facials before 2 PM. Refer a friend and you both get ₹300 off. (Sample offers.)', {
          quickReplies: ['Book a slot'],
        }),
        intent('payment', 'We accept UPI, cards, cash and Glow gift vouchers.'),
        intent('parking', 'There’s free parking in front of Pink Pearl Plaza, and paid parking in the building basement.'),
        intent('contact', 'Call +91 98XXX XX105 (demo number) or WhatsApp us to book.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'bridal',
          'Our bridal package (from ₹18,000) includes a trial session, HD or airbrush makeup, hairstyling and saree/lehenga draping. Book 4–6 weeks ahead.',
          {
            keywords: ['bridal', 'bride', 'wedding', 'engagement', 'sangeet'],
            synonyms: ['party makeup', 'occasion', 'mehendi'],
            quickReplies: ['Book a slot'],
          },
        ),
        intent('men', 'Yes, we welcome everyone! Men’s haircut & beard styling start at ₹499.', {
          keywords: ['men', 'mens', 'male', 'beard', 'shave', 'unisex'],
          synonyms: ['gents', 'guys'],
        }),
        intent('products', 'We use salon-grade, ammonia-free colours and paraben-free skincare. We patch-test before any colour.', {
          keywords: ['products', 'brand', 'brands', 'chemical', 'organic', 'allergy'],
          synonyms: ['safe', 'sensitive skin', 'patch test'],
        }),
        intent('thanks', 'Aww, thank you! See you soon 💖'),
        intent('goodbye', 'Bye! Keep glowing ✨'),
      ],
    },
  },

  /* ================================================================ */
  /* 6. Coaching institute                                             */
  /* ================================================================ */
  {
    id: 'brightpath',
    name: 'BrightPath Academy',
    category: 'Coaching institute',
    city: 'Kota',
    tagline: 'Small batches. Big results.',
    logoIcon: 'book',
    headingFont: 'sans',
    theme: {
      bg: '#eff6ff',
      surface: '#ffffff',
      text: '#0f172a',
      muted: '#475569',
      primary: '#1d4ed8',
      onPrimary: '#ffffff',
      accent: '#ca8a04',
      border: '#dbeafe',
    },
    hero: {
      eyebrow: 'Coaching institute · Kota',
      headline: 'Prepare smarter for JEE, NEET & boards.',
      subheadline: 'Batches of 30 or fewer, weekly tests and doubt-clearing every day — online or in classroom.',
      cta: { label: 'Book a free demo class', action: 'booking' },
      secondary: { label: 'View courses', target: 'services' },
      highlights: ['Max 30 per batch', 'Weekly tests', 'Hybrid classes'],
    },
    services: {
      title: 'Courses',
      items: [
        { name: 'JEE Main + Advanced', description: '2-year programme for Class 11 & 12.', price: '₹1,40,000/year', icon: 'atom' },
        { name: 'NEET (UG)', description: 'Biology-first prep with daily NCERT drills.', price: '₹1,25,000/year', icon: 'dna' },
        { name: 'Foundation (Class 8–10)', description: 'Maths & science fundamentals, olympiad prep.', price: '₹55,000/year', icon: 'book' },
        { name: 'Board booster (Class 12)', description: '6-month CBSE revision & sample papers.', price: '₹28,000', icon: 'pencil' },
        { name: 'Online test series', description: '40 full-length mock tests with analysis.', price: '₹4,999', icon: 'laptop' },
      ],
    },
    whyUs: [
      { title: 'Small batches', text: 'Teachers know every student by name.' },
      { title: 'Daily doubt desk', text: 'One-on-one doubt clearing, 4–8 PM every day.' },
      { title: 'Parent updates', text: 'Monthly reports and parent–teacher meetings.' },
    ],
    testimonials: [
      { name: 'Aarav T. (student)', text: 'Weekly tests showed exactly where I was weak. My physics improved a lot.', rating: 5 },
      { name: 'Mrs. Kulkarni (parent)', text: 'The monthly reports keep us informed. Teachers are approachable.', rating: 4 },
    ],
    contact: {
      address: 'Plot 21, Scholar Lane, Indra Vihar, Kota 324005',
      hours: [
        { days: 'Mon – Sat', time: '7:00 AM – 8:00 PM' },
        { days: 'Sunday', time: 'Tests only, 9:00 AM – 1:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX106 (demo)',
      whatsappLabel: 'WhatsApp the admissions desk',
    },
    bot: {
      name: 'BrightPath Helpdesk',
      welcome:
        'Hello! 📚 I’m BrightPath’s demo assistant. This institute is a sample, so my answers are fixed. Ask about courses, fees, batches, scholarships or a free demo class.',
      fallback: 'I’m not sure about that. Try asking about courses, fees, batch timings, scholarships or a demo class.',
      suggestions: ['Courses', 'Fees', 'Batch timings', 'Demo class'],
      booking: {
        noun: 'free demo class',
        askName: 'Great choice! What’s the student’s name?',
        askPhone: 'Thanks. A parent or student 10-digit mobile number, please?',
        askTime: 'Which course and preferred day? (e.g. JEE, Monday 5 PM)',
        done: 'The admissions team would call to confirm the demo class.',
      },
      intents: [
        intent('greeting', 'Hello! Which exam are you preparing for?', { quickReplies: ['JEE', 'NEET', 'Foundation'] }),
        intent(
          'services',
          'Courses: JEE Main + Advanced, NEET (UG), Foundation for Class 8–10, Class 12 Board booster and an online test series.',
          {
            keywords: ['courses', 'course', 'programmes', 'programs', 'subjects', 'jee', 'neet', 'foundation', 'boards', 'board exam'],
            synonyms: ['coaching', 'tuition', 'classes', 'study'],
            quickReplies: ['Fees', 'Demo class'],
          },
        ),
        intent(
          'prices',
          'Annual fees: JEE ₹1,40,000 · NEET ₹1,25,000 · Foundation ₹55,000 · Board booster ₹28,000 (6 months) · Test series ₹4,999.',
          { keywords: ['fee structure', 'tuition fee', 'course fee'], quickReplies: ['Scholarships', 'Payment options'] },
        ),
        intent('timings', 'Centre hours: Mon–Sat 7 AM – 8 PM. Sunday is for tests (9 AM – 1 PM).', {
          quickReplies: ['Batch timings'],
        }),
        intent('location', 'We’re at Plot 21, Scholar Lane, Indra Vihar, Kota (fictional address) — 5 minutes from the main coaching area.', {
          quickReplies: ['Hostel'],
        }),
        intent('booking', 'Let’s book a free demo class.', {
          keywords: ['demo class', 'demo', 'trial class', 'admission', 'enroll', 'join'],
          synonyms: ['apply', 'register', 'seat'],
          action: 'booking',
        }),
        intent('offers', 'Early-bird: 10% off fees if you enrol before 31 March. Siblings get an extra 5% off. (Sample offers.)', {
          quickReplies: ['Scholarships'],
        }),
        intent('payment', 'Fees can be paid in 3 instalments by UPI, card, net banking or cheque.', { keywords: ['instalment', 'installment'] }),
        intent('contact', 'Call admissions on +91 98XXX XX106 (demo number) or WhatsApp us.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'batches',
          'Batches: Morning 7–11 AM (droppers), Evening 4–8 PM (school students), Weekend batch Sat–Sun 9 AM – 1 PM. Max 30 students each.',
          {
            keywords: ['batch', 'batches', 'batch timings', 'batch size', 'morning batch', 'evening batch'],
            synonyms: ['students per class', 'strength'],
            quickReplies: ['Demo class'],
          },
        ),
        intent('scholarship', 'Our BrightPath Scholarship Test gives up to 50% fee waiver. It’s held on the first Sunday of every month.', {
          keywords: ['scholarship', 'scholarships', 'fee waiver', 'concession', 'bpst'],
          synonyms: ['merit', 'free seat'],
        }),
        intent('online', 'Yes, every course is available in hybrid mode: live online classes with recorded lectures and the same tests.', {
          keywords: ['online', 'live classes', 'recorded', 'hybrid', 'app'],
          synonyms: ['remote', 'from home', 'virtual'],
        }),
        intent('hostel', 'We don’t run a hostel ourselves, but we share a list of verified hostels and PGs nearby (from ₹9,000/month).', {
          keywords: ['hostel', 'pg', 'accommodation', 'stay', 'mess'],
          synonyms: ['room', 'food'],
        }),
        intent('results', 'We share batch-wise test performance with parents monthly. Ask the admissions desk for last year’s result booklet.', {
          keywords: ['results', 'result', 'toppers', 'selections', 'rank'],
          synonyms: ['success', 'track record'],
        }),
        intent('thanks', 'You’re welcome! All the best for your preparation 🎯'),
        intent('goodbye', 'Bye! Keep studying smart 📖'),
      ],
    },
  },

  /* ================================================================ */
  /* 7. Law firm                                                       */
  /* ================================================================ */
  {
    id: 'vermalaw',
    name: 'Verma & Associates',
    category: 'Law firm',
    city: 'New Delhi',
    tagline: 'Advocates & legal consultants',
    logoIcon: 'scale',
    headingFont: 'serif',
    theme: {
      bg: '#faf7f0',
      surface: '#ffffff',
      text: '#1c1917',
      muted: '#57534e',
      primary: '#14532d',
      onPrimary: '#ffffff',
      accent: '#a16207',
      border: '#e7e0cf',
    },
    hero: {
      eyebrow: 'Law firm · New Delhi',
      headline: 'Clear legal advice. Steady representation.',
      subheadline: 'Property, family, corporate and consumer matters — explained in plain language, handled with care.',
      cta: { label: 'Request a consultation', action: 'booking' },
      secondary: { label: 'Practice areas', target: 'services' },
      highlights: ['Confidential', 'Fixed consultation fee', 'Hindi & English'],
    },
    services: {
      title: 'Practice areas',
      items: [
        { name: 'Property & real estate', description: 'Title checks, sale deeds, disputes and RERA matters.', price: 'from ₹15,000', icon: 'home' },
        { name: 'Family law', description: 'Divorce, custody, maintenance and mediation.', price: 'from ₹25,000', icon: 'family' },
        { name: 'Corporate & startups', description: 'Company setup, contracts, compliance.', price: 'from ₹20,000', icon: 'briefcase' },
        { name: 'Consumer complaints', description: 'Drafting and filing before consumer commissions.', price: 'from ₹10,000', icon: 'document' },
        { name: 'Initial consultation', description: '45-minute meeting, in person or video.', price: '₹2,500', icon: 'scale' },
      ],
    },
    whyUs: [
      { title: 'Plain language', text: 'We explain your options without jargon before you decide.' },
      { title: 'Fee clarity', text: 'Written fee agreement before we take on any matter.' },
      { title: 'Confidentiality', text: 'Everything you share is protected by privilege.' },
    ],
    testimonials: [
      { name: 'R. Sharma', text: 'They explained a complicated property issue in simple terms and resolved it calmly.', rating: 5 },
      { name: 'Startup founder', text: 'Quick turnaround on our shareholder agreement. Very practical advice.', rating: 5 },
    ],
    contact: {
      address: 'Chamber 214, Lawyers’ Block, Nehru Place, New Delhi 110019',
      hours: [
        { days: 'Mon – Fri', time: '10:00 AM – 6:00 PM' },
        { days: 'Saturday', time: '10:00 AM – 2:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX107 (demo)',
      whatsappLabel: 'WhatsApp the chambers',
    },
    bot: {
      name: 'Chambers Assistant',
      welcome:
        'Good day. I am the demo assistant for Verma & Associates, a fictional firm. My answers are general information only and not legal advice. How may I help?',
      fallback:
        'I’m unable to answer that here. I can share our practice areas, fees, office hours, or arrange a consultation with an advocate.',
      suggestions: ['Practice areas', 'Consultation fee', 'Office hours', 'Book consultation'],
      booking: {
        noun: 'consultation request',
        askName: 'Certainly. May I have your full name?',
        askPhone: 'Thank you, {name}. Please share a 10-digit mobile number.',
        askTime: 'Your preferred date and time, and the area of law (e.g. Property, Monday 3 PM).',
        done: 'In a real build, the chambers would call to confirm and run a conflict check.',
      },
      intents: [
        intent('greeting', 'Good day. How may I assist you?', { quickReplies: ['Practice areas', 'Book consultation'] }),
        intent(
          'services',
          'Our practice areas are property & real estate, family law, corporate & startup law, and consumer complaints.',
          {
            keywords: ['practice areas', 'practice', 'areas of law', 'cases', 'case types'],
            synonyms: ['lawyer', 'advocate', 'legal help', 'matter'],
            quickReplies: ['Consultation fee', 'Book consultation'],
          },
        ),
        intent(
          'prices',
          'Initial consultation: ₹2,500 for 45 minutes. Matter fees start at ₹10,000 (consumer), ₹15,000 (property), ₹20,000 (corporate) and ₹25,000 (family). Final fees are agreed in writing.',
          { keywords: ['consultation fee', 'legal fees', 'retainer'], quickReplies: ['Book consultation'] },
        ),
        intent('timings', 'Our chambers are open Mon–Fri 10 AM – 6 PM and Saturday 10 AM – 2 PM.', {
          keywords: ['office hours'],
          quickReplies: ['Book consultation'],
        }),
        intent('location', 'Chamber 214, Lawyers’ Block, Nehru Place, New Delhi (fictional address). Nearest metro: Nehru Place.', {
          quickReplies: ['Parking'],
        }),
        intent('booking', 'Certainly, I can note a consultation request.', {
          keywords: ['consultation', 'meet a lawyer', 'speak to a lawyer', 'book consultation'],
          synonyms: ['meeting', 'advice session'],
          action: 'booking',
        }),
        intent('offers', 'We do not run promotional offers. We do offer fixed-fee packages for document drafting and RERA complaints.', {
          keywords: ['fixed fee', 'package'],
        }),
        intent('payment', 'Fees are payable by bank transfer, UPI or cheque. Invoices include GST.'),
        intent('parking', 'Paid public parking is available at Nehru Place. The metro station is a 4-minute walk.'),
        intent('contact', 'You may call +91 98XXX XX107 (demo number) during office hours, or message us on WhatsApp.', {
          quickReplies: ['WhatsApp'],
        }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'disclaimer',
          'I can only share general information. For advice on your specific situation, please book a consultation with an advocate.',
          {
            keywords: ['legal advice', 'advice', 'can i sue', 'what should i do', 'is it legal', 'my case'],
            synonyms: ['problem', 'issue', 'help me', 'dispute'],
            quickReplies: ['Book consultation'],
          },
        ),
        intent('video', 'Yes, consultations are available over video call for clients outside Delhi.', {
          keywords: ['video', 'video consultation', 'online consultation', 'virtual', 'zoom', 'google meet'],
          synonyms: ['remote', 'outside delhi', 'nri'],
        }),
        intent('confidential', 'Yes. All communication with our advocates is confidential and protected by attorney–client privilege.', {
          keywords: ['confidential', 'privacy', 'private', 'secret'],
          synonyms: ['safe', 'trust'],
        }),
        intent('language', 'Our advocates consult in Hindi and English.', {
          keywords: ['hindi', 'english', 'language'],
          synonyms: ['speak'],
        }),
        intent('thanks', 'You’re most welcome.'),
        intent('goodbye', 'Thank you for visiting. Goodbye.'),
      ],
    },
  },

  /* ================================================================ */
  /* 8. Hotel / homestay                                               */
  /* ================================================================ */
  {
    id: 'hilltop',
    name: 'Hilltop Stay',
    category: 'Hotel & homestay',
    city: 'Manali',
    tagline: 'A mountain homestay with a view',
    logoIcon: 'mountain',
    headingFont: 'serif',
    theme: {
      bg: '#f4f1ea',
      surface: '#ffffff',
      text: '#1f2a1a',
      muted: '#4d5a45',
      primary: '#3f6212',
      onPrimary: '#ffffff',
      accent: '#c2410c',
      border: '#e2dccd',
    },
    hero: {
      eyebrow: 'Homestay · Manali',
      headline: 'Wake up to snow peaks and fresh coffee.',
      subheadline: 'Six cosy rooms, home-cooked Himachali meals and a bonfire every evening — 2 km from Old Manali.',
      cta: { label: 'Check availability', action: 'booking' },
      secondary: { label: 'See rooms', target: 'services' },
      highlights: ['Mountain-view rooms', 'Home-cooked meals', 'Pet friendly'],
    },
    services: {
      title: 'Rooms & experiences',
      items: [
        { name: 'Valley-view double', description: 'Queen bed, balcony, heater.', price: '₹3,200/night', icon: 'bed' },
        { name: 'Attic family room', description: 'Sleeps 4, wooden interiors, skylight.', price: '₹4,800/night', icon: 'home' },
        { name: 'Cottage with fireplace', description: 'Private cottage, sit-out, fireplace.', price: '₹6,500/night', icon: 'fire' },
        { name: 'Guided village trek', description: 'Half-day walk with a local guide.', price: '₹900/person', icon: 'mountain' },
        { name: 'Bonfire & BBQ night', description: 'Evening bonfire with veg/non-veg BBQ.', price: '₹1,200/couple', icon: 'fire' },
      ],
    },
    whyUs: [
      { title: 'Family-run', text: 'Hosted by a local family who know every trail.' },
      { title: 'Warm in winter', text: 'Heaters, hot water 24×7 and thick quilts in every room.' },
      { title: 'Work-friendly', text: 'Fibre Wi-Fi and a quiet desk in every room.' },
    ],
    testimonials: [
      { name: 'Priya & Rohan', text: 'The view from the cottage was unreal. Aunty’s rajma chawal was the highlight!', rating: 5 },
      { name: 'Ishaan D.', text: 'Worked remotely for two weeks — Wi-Fi was solid and the hosts were lovely.', rating: 5 },
    ],
    contact: {
      address: 'Upper Dhungri Road, near Hidimba Temple trail, Manali, Himachal Pradesh 175131',
      hours: [
        { days: 'Check-in', time: '1:00 PM' },
        { days: 'Check-out', time: '11:00 AM' },
      ],
      phoneDisplay: '+91 98XXX XX108 (demo)',
      whatsappLabel: 'WhatsApp the hosts',
    },
    bot: {
      name: 'Hilltop Host',
      welcome:
        'Namaste from the hills! 🏔️ I’m Hilltop Stay’s demo assistant — this homestay is a sample, so my answers are pre-written. Ask about rooms, rates, check-in or availability.',
      fallback: 'Sorry, I didn’t follow. I can help with rooms, rates, check-in times, directions, meals or availability.',
      suggestions: ['Rooms', 'Rates', 'Check-in time', 'Check availability'],
      booking: {
        noun: 'availability request',
        askName: 'Wonderful! Whose name should the booking be under?',
        askPhone: 'Thanks, {name}. Your 10-digit mobile number?',
        askTime: 'Check-in date, nights and guests? (e.g. 24 Dec, 3 nights, 2 adults)',
        done: 'The hosts would confirm availability and share payment details.',
      },
      intents: [
        intent('greeting', 'Hello! ☕ Planning a trip to the mountains?', { quickReplies: ['Rooms', 'Check availability'] }),
        intent(
          'services',
          'We have valley-view doubles, an attic family room and a private cottage, plus village treks and bonfire BBQ nights.',
          {
            keywords: ['rooms', 'room', 'cottage', 'stay', 'accommodation', 'amenities', 'facilities'],
            synonyms: ['wifi', 'heater', 'hot water', 'experiences', 'activities'],
            quickReplies: ['Rates', 'Check availability'],
          },
        ),
        intent(
          'prices',
          'Per night: Valley-view double ₹3,200 · Attic family room ₹4,800 · Cottage ₹6,500. Breakfast included. Rates rise ~20% in peak season.',
          { keywords: ['tariff', 'room rate', 'per night', 'rates'], quickReplies: ['Offers', 'Check availability'] },
        ),
        intent('timings', 'Check-in is from 1:00 PM and check-out by 11:00 AM. Early check-in depends on availability.', {
          keywords: ['check in', 'check-in', 'checkin', 'check out', 'check-out', 'checkout', 'early check in'],
          quickReplies: ['Check availability'],
        }),
        intent(
          'location',
          'We’re on Upper Dhungri Road near the Hidimba Temple trail, Manali (fictional address). It’s 2 km from Old Manali and 52 km from Bhuntar airport.',
          { keywords: ['airport', 'bus stand', 'how to reach'], synonyms: ['distance', 'taxi'], quickReplies: ['Parking', 'Pickup'] },
        ),
        intent('booking', 'Let me take your availability request.', {
          keywords: ['availability', 'check availability', 'book a room', 'rooms available', 'vacancy'],
          synonyms: ['dates', 'nights'],
          action: 'booking',
        }),
        intent('offers', 'Stay 4 nights, pay for 3 (Jan–Feb). Workcation deal: 15% off stays of 10+ nights. (Sample offers.)', {
          keywords: ['workcation', 'long stay'],
        }),
        intent('payment', 'A 30% advance by UPI or bank transfer confirms your room. The rest can be paid at check-in by UPI, card or cash.', {
          keywords: ['advance', 'deposit', 'refund', 'cancellation'],
        }),
        intent('parking', 'Free parking for 4 cars at the property. The last 200 m is a steep lane, so we help with luggage.'),
        intent('contact', 'Call or WhatsApp the hosts on +91 98XXX XX108 (demo number).', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'food',
          'Breakfast is included. Home-cooked lunch and dinner (veg & non-veg Himachali thali) cost ₹350 per meal. Try the siddu!',
          {
            keywords: ['food', 'meals', 'breakfast', 'dinner', 'lunch', 'kitchen', 'veg'],
            synonyms: ['eat', 'menu', 'cook'],
          },
        ),
        intent('pickup', 'We arrange taxi pickup from Bhuntar airport (₹2,800) or the Manali bus stand (₹500).', {
          keywords: ['pickup', 'pick up', 'cab', 'drop'],
          synonyms: ['transport', 'transfer'],
        }),
        intent('pets', 'Yes, well-behaved pets are welcome in the cottage and family room at no extra charge 🐶', {
          keywords: ['pets', 'pet', 'dog', 'cat', 'pet friendly'],
          synonyms: ['animal'],
        }),
        intent('weather', 'Dec–Feb is snowy (−5 to 8 °C), Mar–Jun is pleasant (10–25 °C), and Jul–Aug has monsoon rain. Pack warm layers!', {
          keywords: ['weather', 'snow', 'snowfall', 'cold', 'temperature', 'best time'],
          synonyms: ['season', 'climate', 'winter', 'summer'],
        }),
        intent('thanks', 'Thank you! The mountains are waiting 🌄'),
        intent('goodbye', 'Goodbye — safe travels! 🚗'),
      ],
    },
  },

  /* ================================================================ */
  /* 9. Car service garage                                             */
  /* ================================================================ */
  {
    id: 'autofix',
    name: 'AutoFix Garage',
    category: 'Car service garage',
    city: 'Chennai',
    tagline: 'Multi-brand car service & repairs',
    logoIcon: 'wrench',
    headingFont: 'sans',
    theme: {
      bg: '#111827',
      surface: '#1f2937',
      text: '#f9fafb',
      muted: '#b6bfcc',
      primary: '#f97316',
      onPrimary: '#111827',
      accent: '#fb923c',
      border: '#374151',
    },
    hero: {
      eyebrow: 'Car service · Chennai',
      headline: 'Honest repairs. Fixed prices. Same-day service.',
      subheadline: 'Multi-brand servicing with genuine parts, free pickup & drop and a photo report of every job.',
      cta: { label: 'Book a service', action: 'booking' },
      secondary: { label: 'Service prices', target: 'services' },
      highlights: ['Free pickup & drop', 'Genuine parts', '1,000 km warranty'],
    },
    services: {
      title: 'Services',
      items: [
        { name: 'Periodic service', description: 'Oil, filters, 40-point check, wash.', price: 'from ₹2,999', icon: 'wrench' },
        { name: 'AC service', description: 'Gas top-up, cooling coil clean, leak test.', price: '₹1,799', icon: 'snow' },
        { name: 'Brake pads', description: 'Front pads replaced and discs inspected.', price: 'from ₹2,200', icon: 'brake' },
        { name: 'Battery replacement', description: 'Branded battery, 3-year warranty.', price: 'from ₹4,500', icon: 'battery' },
        { name: 'Denting & painting', description: 'Per panel, colour-matched finish.', price: '₹2,800/panel', icon: 'car' },
        { name: 'Wheel alignment', description: 'Computerised alignment & balancing.', price: '₹799', icon: 'wheel' },
      ],
    },
    whyUs: [
      { title: 'Upfront quotes', text: 'No work starts without your approval on WhatsApp.' },
      { title: 'Photo report', text: 'See before/after photos of every replaced part.' },
      { title: 'Warranty', text: '1,000 km / 1 month warranty on all labour.' },
    ],
    testimonials: [
      { name: 'Suresh K.', text: 'They sent photos of the old brake pads — first garage that showed me proof.', rating: 5 },
      { name: 'Nithya R.', text: 'Pickup at 9, car back by 5, serviced and washed. Super convenient.', rating: 5 },
    ],
    contact: {
      address: 'No. 18, Industrial Estate Road, Guindy, Chennai 600032',
      hours: [
        { days: 'Mon – Sat', time: '8:30 AM – 7:30 PM' },
        { days: 'Sunday', time: '9:00 AM – 2:00 PM' },
      ],
      phoneDisplay: '+91 98XXX XX109 (demo)',
      whatsappLabel: 'WhatsApp the workshop',
    },
    bot: {
      name: 'AutoFix Assistant',
      welcome:
        'Hi! 🔧 I’m AutoFix’s demo assistant — this garage is a sample and my answers are pre-set. Ask about service prices, pickup & drop, timings or book a service.',
      fallback: 'Not sure about that one. I can help with service prices, pickup & drop, timings, warranty or booking.',
      suggestions: ['Service prices', 'Pickup & drop', 'Timings', 'Book a service'],
      booking: {
        noun: 'service booking',
        askName: 'Sure! What’s your name?',
        askPhone: 'Thanks, {name}. Your 10-digit mobile number?',
        askTime: 'Car model and preferred pickup day/time? (e.g. Swift, Tuesday 9 AM)',
        done: 'The workshop would call to confirm pickup and share an estimate.',
      },
      intents: [
        intent('greeting', 'Hi there! 🚗 What does your car need today?', { quickReplies: ['Service prices', 'Book a service'] }),
        intent(
          'services',
          'We do periodic servicing, AC service, brakes, batteries, denting & painting, wheel alignment and general repairs for all car brands.',
          {
            keywords: ['repair', 'repairs', 'servicing', 'car service', 'mechanic'],
            synonyms: ['fix', 'problem', 'noise', 'check'],
            quickReplies: ['Service prices', 'Pickup & drop'],
          },
        ),
        intent(
          'prices',
          'Periodic service from ₹2,999 · AC service ₹1,799 · Brake pads from ₹2,200 · Battery from ₹4,500 · Paint ₹2,800/panel · Alignment ₹799. Exact quote depends on your car model.',
          { keywords: ['service prices', 'estimate', 'quote', 'service cost'], quickReplies: ['Offers', 'Book a service'] },
        ),
        intent('timings', 'Workshop hours: Mon–Sat 8:30 AM – 7:30 PM, Sunday 9:00 AM – 2:00 PM. Most services are same-day.', {
          keywords: ['same day', 'how long', 'duration'],
          quickReplies: ['Book a service'],
        }),
        intent('location', 'No. 18, Industrial Estate Road, Guindy, Chennai (fictional address).', { quickReplies: ['Pickup & drop'] }),
        intent('booking', 'Let’s book your service.', {
          keywords: ['book a service', 'book service', 'service booking'],
          synonyms: ['bring my car'],
          action: 'booking',
        }),
        intent('offers', 'Monsoon check-up: free 25-point inspection with any service. 10% off AC service this month. (Sample offers.)', {
          quickReplies: ['Book a service'],
        }),
        intent('payment', 'Pay by UPI, card or cash after you approve the work. We also send a GST invoice on WhatsApp.'),
        intent('delivery', 'Free pickup & drop within 10 km of Guindy. Beyond that, it’s ₹299 each way.', {
          keywords: ['pickup', 'pick up', 'drop', 'pickup and drop', 'doorstep'],
          synonyms: ['collect', 'home service'],
          quickReplies: ['Book a service'],
        }),
        intent('contact', 'Call +91 98XXX XX109 (demo number) or WhatsApp the workshop.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent('warranty', 'All labour comes with a 1,000 km / 1-month warranty. Parts carry the manufacturer’s warranty.', {
          keywords: ['warranty', 'guarantee'],
          synonyms: ['come back', 'again', 'redo'],
        }),
        intent('parts', 'We use genuine OEM or OES parts only, and we return your old parts if you ask.', {
          keywords: ['parts', 'genuine', 'original', 'oem', 'spare'],
          synonyms: ['duplicate', 'fake', 'quality'],
        }),
        intent('brands', 'We service all major brands — Maruti, Hyundai, Tata, Mahindra, Honda, Toyota, Kia and more.', {
          keywords: ['brands', 'brand', 'maruti', 'hyundai', 'tata', 'honda', 'toyota', 'kia', 'mahindra', 'model'],
          synonyms: ['which cars', 'my car'],
        }),
        intent('insurance', 'Yes, we handle cashless insurance claims for accident repairs with most major insurers.', {
          keywords: ['insurance', 'claim', 'accident', 'cashless'],
          synonyms: ['damage', 'dent'],
        }),
        intent('thanks', 'You’re welcome! Drive safe 🛣️'),
        intent('goodbye', 'Bye! Your car’s in good hands 🔧'),
      ],
    },
  },

  /* ================================================================ */
  /* 10. Bakery & café                                                 */
  /* ================================================================ */
  {
    id: 'crumbs',
    name: 'Crumbs & Co.',
    category: 'Bakery & café',
    city: 'Kochi',
    tagline: 'Baked fresh every morning',
    logoIcon: 'cupcake',
    headingFont: 'serif',
    theme: {
      bg: '#fff7ed',
      surface: '#ffffff',
      text: '#3f2a1d',
      muted: '#6f5040',
      primary: '#7c2d12',
      onPrimary: '#ffffff',
      accent: '#ea580c',
      border: '#fde4c8',
    },
    hero: {
      eyebrow: 'Bakery & café · Kochi',
      headline: 'Warm bakes, good coffee, slow mornings.',
      subheadline: 'Sourdough, croissants, custom cakes and filter coffee — baked in small batches every day.',
      cta: { label: 'Order a cake', action: 'booking' },
      secondary: { label: 'See the menu', target: 'services' },
      highlights: ['Eggless options', 'Custom cakes', 'Free Wi-Fi'],
    },
    services: {
      title: 'Menu',
      items: [
        { name: 'Butter croissant', description: '72-hour laminated dough, real butter.', price: '₹140', icon: 'croissant' },
        { name: 'Sourdough loaf', description: 'Naturally leavened, baked at dawn.', price: '₹260', icon: 'bread' },
        { name: 'Custom celebration cake', description: 'Designed to order, eggless available.', price: 'from ₹1,200/kg', icon: 'cake' },
        { name: 'Plum cake', description: 'Kerala-style, rum-soaked fruit (seasonal).', price: '₹450', icon: 'cake' },
        { name: 'Filter coffee', description: 'South Indian decoction, frothy and strong.', price: '₹90', icon: 'cup' },
        { name: 'Cardamom bun', description: 'Soft bun with cardamom sugar.', price: '₹110', icon: 'cupcake' },
      ],
    },
    whyUs: [
      { title: 'Baked today', text: 'Nothing on the shelf is older than one day.' },
      { title: 'Eggless kitchen line', text: 'Most bakes come in an eggless version.' },
      { title: 'No preservatives', text: 'Just flour, butter, time — and a lot of patience.' },
    ],
    testimonials: [
      { name: 'Anjali M.', text: 'The eggless chocolate cake for my daughter’s birthday was a huge hit.', rating: 5 },
      { name: 'Thomas J.', text: 'My morning filter coffee and croissant ritual. Cosy spot to work, too.', rating: 5 },
    ],
    contact: {
      address: 'Ground Floor, Rosewood Building, Panampilly Nagar, Kochi 682036',
      hours: [
        { days: 'Every day', time: '7:30 AM – 10:00 PM' },
        { days: 'Cake orders', time: '24 hours notice' },
      ],
      phoneDisplay: '+91 98XXX XX110 (demo)',
      whatsappLabel: 'Order on WhatsApp',
    },
    bot: {
      name: 'Crumbs Helper',
      welcome:
        'Hello! 🥐 I’m the Crumbs & Co. demo assistant — this bakery is a sample, so my answers are pre-baked. Ask about the menu, cakes, delivery or timings.',
      fallback: 'Oops, that one got lost in the oven 🍞 Try asking about the menu, custom cakes, delivery, eggless options or timings.',
      suggestions: ['Menu', 'Custom cakes', 'Delivery', 'Order a cake'],
      booking: {
        noun: 'cake order request',
        askName: 'Yay, cake time! 🎂 What’s your name?',
        askPhone: 'Thanks, {name}. Your 10-digit mobile number?',
        askTime: 'Cake flavour, size and pickup/delivery date? (e.g. Chocolate 1 kg, Sunday 5 PM)',
        done: 'The bakery would call to confirm the design and price.',
      },
      intents: [
        intent('greeting', 'Hi there! ☕ Something sweet today?', { quickReplies: ['Menu', 'Custom cakes'] }),
        intent(
          'services',
          'Fresh today: butter croissants, sourdough, cardamom buns, Kerala plum cake, custom celebration cakes and filter coffee.',
          {
            keywords: ['menu', 'bakes', 'items', 'breads', 'pastries', 'coffee', 'snacks'],
            synonyms: ['eat', 'drink', 'fresh', 'bread'],
            quickReplies: ['Prices', 'Custom cakes'],
          },
        ),
        intent(
          'prices',
          'Croissant ₹140 · Sourdough ₹260 · Cardamom bun ₹110 · Plum cake ₹450 · Filter coffee ₹90 · Custom cakes from ₹1,200/kg.',
          { quickReplies: ['Offers'] },
        ),
        intent('timings', 'We’re open every day, 7:30 AM – 10:00 PM. Fresh bread comes out at 8 AM and 4 PM.', {
          quickReplies: ['Location'],
        }),
        intent('location', 'Ground Floor, Rosewood Building, Panampilly Nagar, Kochi (fictional address).', {
          quickReplies: ['Parking', 'Delivery'],
        }),
        intent('booking', 'Let’s start your cake order.', {
          keywords: ['order', 'order a cake', 'order a birthday cake', 'cake order', 'pre order', 'preorder'],
          synonyms: ['buy', 'want a cake'],
          action: 'booking',
        }),
        intent('offers', 'Happy hour: 20% off all bakes after 8 PM. Buy 5 coffees, get 1 free with our stamp card. (Sample offers.)', {
          keywords: ['happy hour'],
        }),
        intent('payment', 'UPI, cards and cash are all welcome. Custom cakes need a 50% advance.', { keywords: ['advance'] }),
        intent('delivery', 'We deliver within 5 km for ₹49 (free above ₹799). Order on WhatsApp or through the food apps.', {
          quickReplies: ['WhatsApp', 'Order a cake'],
        }),
        intent('parking', 'There’s street parking right outside and a pay-and-park lot 100 m away.'),
        intent('contact', 'Call +91 98XXX XX110 (demo number) or WhatsApp us your order.', { quickReplies: ['WhatsApp'] }),
        intent('whatsapp', 'In a real build, this would open WhatsApp so you can chat with our team directly. (Demo — nothing is sent.)', { action: 'whatsapp' }),
        intent(
          'cakes',
          'Custom cakes start at ₹1,200/kg. Flavours: chocolate truffle, red velvet, pineapple, Biscoff and tender coconut. Please order 24 hours ahead (48 h for tiered cakes).',
          {
            keywords: ['cake', 'cakes', 'custom cake', 'custom cakes', 'birthday cake', 'wedding cake', 'flavours', 'flavors'],
            synonyms: ['celebration', 'design', 'photo cake', 'tier'],
            quickReplies: ['Order a cake', 'Eggless'],
          },
        ),
        intent('eggless', 'Yes! Most of our cakes, buns and cookies come in eggless versions. Croissants contain butter but no egg wash on request.', {
          keywords: ['eggless', 'eggless cake', 'egg free', 'vegetarian', 'vegan', 'no egg'],
          synonyms: ['veg', 'egg'],
        }),
        intent('glutenfree', 'We bake a gluten-free almond cake and millet cookies on weekends. Our kitchen handles wheat, so they’re not for severe allergies.', {
          keywords: ['gluten free', 'gluten', 'sugar free', 'diabetic', 'allergy', 'nuts'],
          synonyms: ['healthy', 'millet', 'keto'],
        }),
        intent('wifi', 'Yes — free Wi-Fi and plug points at the window tables. Laptops welcome until 6 PM.', {
          keywords: ['wifi', 'wi fi', 'work', 'laptop', 'sit', 'seating'],
          synonyms: ['charging', 'study'],
        }),
        intent('thanks', 'Thank you! Come back for a warm croissant 🥐'),
        intent('goodbye', 'Bye! Have a sweet day 🍰'),
      ],
    },
  },
];
