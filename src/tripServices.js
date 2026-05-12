/**
 * VoyageAI — tripServices.js
 * Uses Groq API (store your Groq key in REACT_APP_GROQ_KEY).
 */

export const API_KEYS = {
  groq:         process.env.REACT_APP_GROQ_KEY           || '',
  openweather:  process.env.REACT_APP_OWM_KEY            || '',
  googlePlaces: process.env.REACT_APP_GOOGLE_PLACES_KEY  || '',
  unsplash:     process.env.REACT_APP_UNSPLASH_KEY       || '',
  opentripmap:  process.env.REACT_APP_OTM_KEY            || '',
};

/* ─── Fallback geo ─── */
export const FALLBACK_CITIES = {
  Goa:        { lat: 15.2993,  lng: 74.124   },
  Mumbai:     { lat: 19.076,   lng: 72.8777  },
  Delhi:      { lat: 28.6139,  lng: 77.209   },
  Bangalore:  { lat: 12.9716,  lng: 77.5946  },
  Paris:      { lat: 48.8566,  lng: 2.3522   },
  Bali:       { lat: -8.3405,  lng: 115.092  },
  Tokyo:      { lat: 35.6762,  lng: 139.6503 },
  London:     { lat: 51.5074,  lng: -0.1278  },
  'New York': { lat: 40.7128,  lng: -74.006  },
  Dubai:      { lat: 25.2048,  lng: 55.2708  },
  Singapore:  { lat: 1.3521,   lng: 103.8198 },
  Bangkok:    { lat: 13.7563,  lng: 100.5018 },
  Rome:       { lat: 41.9028,  lng: 12.4964  },
  Barcelona:  { lat: 41.3851,  lng: 2.1734   },
  Amsterdam:  { lat: 52.3676,  lng: 4.9041   },
  Jaipur:     { lat: 26.9124,  lng: 75.7873  },
  Udaipur:    { lat: 24.5854,  lng: 73.7125  },
  Manali:     { lat: 32.2396,  lng: 77.1887  },
  Ladakh:     { lat: 34.1526,  lng: 77.5771  },
  Kerala:     { lat: 10.8505,  lng: 76.2711  },
};

/* ─── Fallback attractions (no special chars that break parsers) ─── */
export const FALLBACK_ATTRACTIONS = {
  Goa: [
    'Fort Aguada lighthouse walk',
    'Dudhsagar Falls jeep safari',
    'Basilica of Bom Jesus',
    'Anjuna Wednesday Flea Market',
    'Chapora Fort hilltop view',
    'Spice Plantation tour Ponda',
    'Fontainhas Latin Quarter stroll',
    'Calangute surfing lesson',
    'Arambol beach drum circle',
  ],
  Mumbai: [
    'Gateway of India at sunrise',
    'Dharavi neighbourhood walk',
    'Elephanta Caves ferry trip',
    'CSMT heritage architecture tour',
    'Juhu Beach bhel puri walk',
    'Bandra-Worli Sea Link walk',
    'Chor Bazaar antiques browse',
    'Dhobi Ghat viewing deck',
    'Colaba Causeway market browse',
  ],
  Delhi: [
    'Red Fort audio-guided tour',
    'Qutub Minar complex at dusk',
    "Humayun's Tomb gardens",
    'Lodhi Art District street murals',
    'Chandni Chowk food walk',
    'Hauz Khas Village cafe and fort',
    'Akshardham evening light show',
    'India Gate lawn picnic',
    'Dilli Haat craft fair',
  ],
  Paris: [
    'Eiffel Tower second-floor sunrise visit',
    'Louvre Egyptian wing deep-dive',
    'Montmartre artists quarter and Sacre-Coeur',
    'Seine evening cruise with wine',
    'Le Marais falafel and gallery walk',
    "Musee d'Orsay Impressionism tour",
    'Luxembourg Gardens picnic',
    'Saint-Germain-des-Pres cafe crawl',
    'Pere Lachaise Cemetery historic walk',
  ],
  Bali: [
    'Tanah Lot sunset temple',
    'Ubud Sacred Monkey Forest',
    'Tegallalang Rice Terrace sunrise hike',
    'Uluwatu Kecak fire dance',
    'Seminyak beach club sundowner',
    'Snorkelling at Amed reef',
    'Tirta Empul purification ritual',
    'Jatiluwih UNESCO rice terraces',
    'Nusa Penida Blue Lagoon boat trip',
  ],
  Tokyo: [
    'Senso-ji Temple Asakusa dawn visit',
    'Shibuya Sky observation deck',
    'TeamLab Planets digital art immersion',
    'Tsukiji Outer Market breakfast',
    'Meiji Shrine forest walk',
    'Harajuku Takeshita-dori street fashion',
    'Shinjuku Golden Gai bar crawl',
    'Yanaka old-town neighbourhood stroll',
    'Odaiba waterfront promenade',
  ],
  London: [
    'Tower of London crown jewels tour',
    'British Museum Rosetta Stone hall',
    'Borough Market food and coffee morning',
    'West End matinee theatre',
    'Hyde Park Serpentine Gallery',
    'Greenwich Royal Observatory meridian line',
    'Shoreditch street art walk',
    'Columbia Road Flower Market Sunday',
    'Tate Modern riverside walk',
  ],
  Dubai: [
    'Burj Khalifa At The Top 148F',
    'Al Fahidi Historical District wind-tower tour',
    'Dubai Creek abra ride and Gold Souk',
    'Inland desert dune safari and BBQ',
    'JBR Beach morning walk and brunch',
    'Dubai Frame panoramic crossing',
    'Spice Souk and perfume shopping',
    'La Mer beachside dining strip',
    'Alserkal Avenue arts district visit',
  ],
  default: [
    'Historic old-town heritage walk',
    'Central city museum or art gallery',
    'Local morning market and street food',
    'Waterfront or scenic viewpoint at sunset',
    'Neighbourhood cafe literary crawl',
    'Botanical garden or green belt afternoon',
    'Evening cultural show or live music',
    'Cooking class with local chef',
    'Bicycle tour of riverside district',
    'Rooftop cocktail bar with city views',
  ],
};

/* ─── AI Quick Actions ─── */
export const AI_QUICK_ACTIONS = [
  { id: 'cheaper',   label: 'Make it Cheaper',       instruction: 'Reduce costs significantly. Swap paid attractions for free parks, use public transit instead of taxis, street food and local dhabas instead of restaurants, hostels or guesthouses. Lower every cost number realistically. Include at least one fully free activity per day.' },
  { id: 'luxury',    label: 'Make it More Luxury',    instruction: 'Upgrade to premium throughout. Private drivers or helicopter transfers, Michelin-star or celebrated fine dining, boutique spa hotels, VIP or after-hours museum access. Increase cost numbers accordingly. Add at least one indulgent splurge per day.' },
  { id: 'beaches',   label: 'Add More Beaches',       instruction: 'Emphasize beaches, coastal walks, snorkelling, surfing, or waterfront relaxation every day where geographically sensible. Use specific named beaches and water-activity providers.' },
  { id: 'adventure', label: 'Add More Adventure',     instruction: 'Add trekking, rock climbing, white-water rafting, zip-lines, paragliding, or similar active outdoor adventures suited to the destination. Vary the adventure type each day.' },
  { id: 'nightlife', label: 'Add More Nightlife',     instruction: 'Add specific live-music venues, rooftop bars, night markets, or safe evening districts with real venue names. Vary the style each night: jazz bar, night market, rooftop cocktails, club, cultural performance.' },
  { id: 'nature',    label: 'Add More Nature',        instruction: 'Prioritize national parks, botanical gardens, wildlife sanctuaries, scenic viewpoints, forest treks, and sunset spots. Name real parks or reserves near the destination.' },
  { id: 'shopping',  label: 'Add More Shopping',      instruction: 'Include distinct local markets, artisan districts, design stores, and souvenir stops with a different shopping vibe each time: bazaar, flea market, designer strip, craft village.' },
  { id: 'food',      label: 'Add More Food Spots',    instruction: 'Center afternoons and evenings around iconic local restaurants, street-food clusters, food halls, tasting menus, or cooking classes. Use specific dish names and real neighbourhood food streets. Never repeat a venue name.' },
  { id: 'relax',     label: 'Add More Relaxing',      instruction: 'Slow the pace: luxury spa sessions, scenic cafe mornings, gentle river cruises, beach lounging, yoga classes, and short cultural stops. No activity requiring more than 1 km walk.' },
  { id: 'transit',   label: 'Shorten Travel Time',    instruction: 'Cluster all activities within the same neighbourhood or district each day to minimise cross-city commuting. Mention walking times or metro stops between activities in the desc field.' },
  { id: 'hidden',    label: 'Add Hidden Gems',        instruction: 'Replace at least two famous touristy stops per day with lesser-known local secrets: neighbourhood streets, small local cafes, unmarked viewpoints, local festivals, or under-the-radar museums. Must be real, findable places.' },
  { id: 'family',    label: 'Make it Family Friendly', instruction: 'Kid-friendly pacing: interactive science or nature museums, playgrounds, animal encounters, short easy walks under 30 min, and elder-friendly options with seating. Avoid nightlife or physically intense activities.' },
];

/* ─── Fetch with timeout ─── */
export async function fetchWithTimeout(url, options = {}, timeout = 9000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

/* ─── Stable hash for km display ─── */
function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
export function stableKmFromName(name, seed) {
  const n = hashString(String(name || '') + (seed || ''));
  return (n % 70) / 10 + 0.8;
}

/* ─── Geocoding ─── */
export async function geocodeDestination(destination) {
  let lat, lng, country = 'India';
  try {
    const res = await fetchWithTimeout(
      'https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(destination) + '&format=json&limit=1',
      { headers: { 'User-Agent': 'VoyageAI/2.0' } },
      8000,
    );
    const data = await res.json();
    if (data && data[0]) {
      lat = parseFloat(data[0].lat);
      lng = parseFloat(data[0].lon);
      const parts = data[0].display_name.split(',');
      country = (parts[parts.length - 1] || '').trim() || country;
    } else {
      throw new Error('No geocode result');
    }
  } catch (_) {
    const fb = FALLBACK_CITIES[destination] || FALLBACK_CITIES.Goa;
    lat = fb.lat;
    lng = fb.lng;
  }
  return { lat, lng, country };
}

/* ─── Exchange rates ─── */
export async function fetchInrRates() {
  try {
    const res = await fetchWithTimeout('https://api.exchangerate.host/latest?base=INR', {}, 6000);
    if (res.ok) {
      const d = await res.json();
      if (d && d.rates && d.rates.USD) return d.rates;
    }
  } catch (_) { /* next */ }
  try {
    const res = await fetchWithTimeout('https://open.er-api.com/v6/latest/INR', {}, 6000);
    if (res.ok) {
      const d = await res.json();
      if (d && d.rates && d.rates.USD) return d.rates;
    }
  } catch (_) { /* next */ }
  return { USD: 0.012, EUR: 0.011, GBP: 0.0095, AED: 0.044, SGD: 0.016, THB: 0.43 };
}

/* ─── Attractions ─── */
async function fetchGooglePlaces(destination, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.displayName,places.formattedAddress',
        },
        body: JSON.stringify({
          textQuery: 'popular tourist attractions in ' + destination,
          languageCode: 'en',
          maxResultCount: 10,
        }),
      },
      10000,
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.places || []).map(function(p) {
      return { name: (p.displayName && p.displayName.text) || 'Place', address: p.formattedAddress };
    });
  } catch (_) { return []; }
}

async function fetchOpenTripMap(lat, lng, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout(
      'https://api.opentripmap.com/0.1/en/places/radius?radius=14000&lon=' + lng + '&lat=' + lat + '&format=json&limit=12&apikey=' + apiKey,
    );
    if (!res.ok) return [];
    const arr = await res.json();
    if (!Array.isArray(arr)) return [];
    return arr.filter(function(a) { return a.name; }).map(function(a) { return { name: a.name }; });
  } catch (_) { return []; }
}

export async function fetchAttractionsBundle(destination, lat, lng) {
  const google = await fetchGooglePlaces(destination, API_KEYS.googlePlaces);
  if (google.length >= 6) return google.slice(0, 10);
  const otm = await fetchOpenTripMap(lat, lng, API_KEYS.opentripmap);
  if (otm.length >= 4) return otm.slice(0, 10);
  const names = FALLBACK_ATTRACTIONS[destination] || FALLBACK_ATTRACTIONS.default;
  return names.map(function(name) { return { name: name }; });
}

/* ══════════════════════════════════════════════
   GROQ AI
   ══════════════════════════════════════════════ */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama3-70b-8192';

function buildSystemPrompt() {
  return (
    'You are VoyageAI\'s expert travel planner. YOUR RESPONSE MUST BE RAW JSON ONLY — absolutely no markdown, no ```json fences, no explanations, no text before or after. Start your response with { and end with }.\n\n' +
    'Rules:\n' +
    '1. Every activity "name" must be a SPECIFIC, REAL, FINDABLE place or experience. Never use generic names like "Local Food Walk", "City Exploration", "Sunset Experience", "Cultural Visit".\n' +
    '2. Activity names must be UNIQUE across the entire itinerary — if you would repeat a name, choose a different real place.\n' +
    '3. Each day\'s three slots (morning/afternoon/evening) must cover at least 2 DIFFERENT categories from: culture, food, nature, viewpoint, adventure, shopping, nightlife, relaxation, history.\n' +
    '4. Mornings start lighter; afternoons are the main sightseeing block; evenings shift to dining, nightlife, or relaxation.\n' +
    '5. Costs are integers in INR, realistic for the stated budget tier.\n' +
    '6. Each desc is 2 sentences: what the place is + one practical tip.\n' +
    '7. Do not repeat the same neighbourhood two days in a row without variety.'
  );
}

function buildUserPrompt(params) {
  const destination    = params.destination;
  const country        = params.country;
  const days           = params.days;
  const budget         = params.budget;
  const travelStyle    = params.travelStyle;
  const interests      = params.interests;
  const group          = params.group;
  const notes          = params.notes;
  const weatherHint    = params.weatherHint;
  const attractionHints = params.attractionHints;
  const modification   = params.modification;
  const currentItinerary = params.currentItinerary;
  const startDate      = params.startDate;
  const endDate        = params.endDate;

  const hints = (attractionHints || []).slice(0, 14).join(', ') || 'Use well-known real local venues.';
  const budgetDesc =
    budget === 'budget'  ? 'under INR 3000 per person per day' :
    budget === 'luxury'  ? 'INR 10000+ per person per day'     :
                           'INR 3000-10000 per person per day';

  let modBlock = '';
  if (modification) {
    modBlock =
      '\nCURRENT ITINERARY (modify this, keep same day count):\n' +
      JSON.stringify(currentItinerary || []).slice(0, 12000) +
      '\n\nMODIFICATION INSTRUCTION: ' + modification +
      '\nGenerate a completely fresh itinerary applying this modification. Same JSON schema, same number of days.\n';
  }

  return (
    'Plan a ' + days + '-day trip to ' + destination + (country ? ', ' + country : '') + '.\n' +
    'Dates: ' + (startDate || 'flexible') + ' to ' + (endDate || 'flexible') + '.\n' +
    'Budget: ' + budgetDesc + ' (tier: ' + budget + ').\n' +
    'Travel style: ' + travelStyle + '.\n' +
    'Interests: ' + (interests && interests.length ? interests.join(', ') : 'culture, food, sightseeing, nature') + '.\n' +
    'Group: ' + group.adults + ' adult(s), ' + group.kids + ' kid(s), ' + group.elders + ' elder(s).\n' +
    'Special notes: ' + (notes || 'none') + '.\n' +
    'Typical temperature: ' + weatherHint + 'C.\n' +
    'Known local attractions to consider: ' + hints + '.\n' +
    modBlock +
    '\nBefore writing each activity name, verify it has not appeared anywhere else in your output. If it has, choose a different real place.\n\n' +
    'Return ONLY this JSON, no other text:\n' +
    '{\n' +
    '  "itinerary": [\n' +
    '    {\n' +
    '      "day": 1,\n' +
    '      "description": "One vivid sentence summarizing this day\'s theme.",\n' +
    '      "activities": {\n' +
    '        "morning":   { "name": "Specific Real Place", "desc": "What it is + one practical tip.", "cost": 400 },\n' +
    '        "afternoon": { "name": "Specific Real Place", "desc": "What it is + one practical tip.", "cost": 800 },\n' +
    '        "evening":   { "name": "Specific Real Place", "desc": "What it is + one practical tip.", "cost": 600 }\n' +
    '      }\n' +
    '    }\n' +
    '  ],\n' +
    '  "best_season": "Best months to visit",\n' +
    '  "packing_tips": ["tip 1", "tip 2", "tip 3", "tip 4", "tip 5"]\n' +
    '}\n\n' +
    'The itinerary array must have exactly ' + days + ' objects, numbered day 1 through ' + days + '.'
  );
}

/* ─── Groq API call ─── */
export async function callGroqJson(systemPrompt, userPrompt, timeout) {
  const t   = timeout || 30000;
  const key = API_KEYS.groq;

  if (!key) throw new Error('Missing REACT_APP_GROQ_KEY');

  console.log('[Groq] Sending request — model:', GROQ_MODEL);

  const body = {
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userPrompt   },
    ],
    temperature: 0.7,
    max_tokens:  8192,
  };

  let res;
  try {
    res = await fetchWithTimeout(
      GROQ_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': 'Bearer ' + key,
        },
        body: JSON.stringify(body),
      },
      t,
    );
  } catch (err) {
    console.error('[Groq] Network error:', err.message);
    throw err;
  }

  if (!res.ok) {
    const errText = await res.text().catch(function() { return ''; });
    console.error('[Groq] HTTP', res.status, errText.slice(0, 300));
    throw new Error('Groq API ' + res.status + ': ' + errText.slice(0, 200));
  }

  let data;
  try {
    data = await res.json();
  } catch (err) {
    console.error('[Groq] Failed to parse response JSON:', err.message);
    throw new Error('Groq response was not valid JSON');
  }

  const raw = (
    data &&
    data.choices &&
    data.choices[0] &&
    data.choices[0].message &&
    data.choices[0].message.content
  ) || '';

  if (!raw) {
    console.error('[Groq] Empty content in response:', JSON.stringify(data).slice(0, 300));
    throw new Error('Groq returned empty content');
  }

  // Strip markdown fences if the model wrapped the JSON anyway
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    console.error('[Groq] Invalid JSON from model. Raw (first 400 chars):', cleaned.slice(0, 400));
    throw new Error('Groq returned invalid JSON: ' + e.message);
  }

  console.log('[Groq] Success — days in itinerary:', (parsed.itinerary || []).length);
  return parsed;
}

// Alias so any existing import of callGeminiJson / callOpenRouterJson still works
export const callGeminiJson     = callGroqJson;
export const callOpenRouterJson = callGroqJson;

/* ─── Deduplication ─── */
const MORNING_POOL = [
  'Dawn harbour boat tour',
  'Sunrise yoga on hilltop',
  'Heritage architecture walking tour',
  'Early-morning fish market visit',
  'Guided temple circuit at sunrise',
  'Neighbourhood bakery breakfast walk',
  'Park jog with local running club',
  'Rooftop breakfast with panoramic views',
  'Farmers market produce browsing',
  'Colonial quarter photography walk',
];
const AFTERNOON_POOL = [
  'Interactive science museum',
  'Regional cooking masterclass',
  'Vintage bookshop cafe afternoon',
  'Bicycle ride through historic lanes',
  'Kayaking or paddleboard session',
  'Craft beer and street-art district hop',
  'Botanical garden afternoon stroll',
  'Castle or palace interior tour',
  'Contemporary art gallery visit',
  'Textile or craft workshop',
];
const EVENING_POOL = [
  'Rooftop bar with sunset skyline',
  'Traditional puppet or dance show',
  'Night market with local snacks',
  'Jazz or blues club set',
  'Lantern-lit old-town evening walk',
  'Harbour sunset cruise with drinks',
  'Fine dining tasting menu',
  'Beachside bonfire and folk music',
  'Rooftop cinema screening',
  'Street food crawl at dusk',
];

export function dedupeItineraryNames(itinerary, destination) {
  const pool = (FALLBACK_ATTRACTIONS[destination] || [])
    .concat(FALLBACK_ATTRACTIONS.default)
    .concat(MORNING_POOL)
    .concat(AFTERNOON_POOL)
    .concat(EVENING_POOL);

  const used = new Set();

  const findUnused = function(current) {
    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i];
      if (!used.has(cand.toLowerCase()) && cand.toLowerCase() !== current.toLowerCase()) return cand;
    }
    return null;
  };

  return (itinerary || []).map(function(day) {
    const acts = Object.assign({}, day.activities || {});
    ['morning', 'afternoon', 'evening'].forEach(function(slot) {
      const a = acts[slot];
      if (!a || !a.name) return;
      let name = String(a.name).trim();
      if (used.has(name.toLowerCase())) {
        const alt = findUnused(name);
        name = alt || (name + ' (Day ' + day.day + ')');
        console.warn('[dedup] Replaced duplicate "' + a.name + '" -> "' + name + '"');
      }
      used.add(name.toLowerCase());
      acts[slot] = Object.assign({}, a, { name: name });
    });
    return Object.assign({}, day, { activities: acts });
  });
}

/* ─── Fallback (only when API truly fails) ─── */
export function generateFallbackItinerary(dest, start, end) {
  const dayCount = Math.max(1, Math.ceil((new Date(end) - new Date(start)) / 86400000) + 1);
  const nDays    = Math.min(dayCount, 14);
  const base     = (FALLBACK_ATTRACTIONS[dest] || FALLBACK_ATTRACTIONS.default).slice();
  const used     = new Set();

  const pick = function(pool, offset) {
    for (let k = 0; k < pool.length * 3; k++) {
      const item = pool[(offset + k) % pool.length];
      if (!used.has(item.toLowerCase())) {
        used.add(item.toLowerCase());
        return item;
      }
    }
    const fb = pool[offset % pool.length] + ' (alt ' + offset + ')';
    used.add(fb.toLowerCase());
    return fb;
  };

  const itinerary = Array.from({ length: nDays }, function(_, i) {
    const m = pick(base.concat(MORNING_POOL),   i);
    const a = pick(AFTERNOON_POOL.concat(base.slice().reverse()), i + 4);
    const e = pick(EVENING_POOL.concat(base),   i + 9);
    return {
      day: i + 1,
      description: 'Day ' + (i + 1) + ' in ' + dest + ' — morning exploration, afternoon discovery, relaxed evening.',
      activities: {
        morning:   { name: m, desc: 'Start early at ' + m + ' before the crowds. Allow 1.5-2 hours.', cost: 350 + i * 30 },
        afternoon: { name: a, desc: 'Afternoon at ' + a + '. Grab lunch nearby then explore.', cost: 700 + i * 40 },
        evening:   { name: e, desc: 'End the day at ' + e + ' — a relaxed contrast to the busy afternoon.', cost: 500 + i * 25 },
      },
    };
  });

  return {
    itinerary: itinerary,
    best_season: 'October to March is generally pleasant; verify locally for your destination.',
    packing_tips: [
      'Comfortable walking shoes for full days',
      'Light breathable layers',
      'Reusable water bottle',
      'Portable phone charger / power bank',
      'Sunscreen SPF 50+',
    ],
  };
}

/* ─── Main generate function ─── */
export async function generateItineraryWithGemini(params) {
  if (!API_KEYS.groq) {
    console.warn('[VoyageAI] No Groq API key found — using fallback itinerary');
    return generateFallbackItinerary(
      params.destination,
      params.startDate,
      params.endDate,
    );
  }

  try {
    const userPrompt = buildUserPrompt(
      Object.assign({}, params, {
        currentItinerary: params.modification ? params.currentItinerary : undefined,
      }),
    );

    const parsed = await callGroqJson(
      buildSystemPrompt(),
      userPrompt,
    );

    if (!parsed || !parsed.itinerary || !parsed.itinerary.length) {
      throw new Error('AI returned empty itinerary');
    }

    const fixed = dedupeItineraryNames(parsed.itinerary, params.destination);

    console.log('[VoyageAI] Groq itinerary ready — ' + fixed.length + ' days');

    return {
      itinerary:    fixed,
      best_season:  parsed.best_season || 'Pleasant most of the year',
      packing_tips: Array.isArray(parsed.packing_tips) && parsed.packing_tips.length
        ? parsed.packing_tips
        : ['Comfortable shoes', 'Weather-appropriate layers', 'Power bank', 'Reusable water bottle'],
    };

  } catch (e) {
    console.error('[VoyageAI] Groq AI generation failed:', e && e.message ? e.message : e);

    if (params.modification) {
      throw e;
    }

    console.warn('[VoyageAI] Using fallback itinerary');
    return generateFallbackItinerary(
      params.destination,
      params.startDate,
      params.endDate,
    );
  }
}

/* ─── Companion data fetch ─── */
const safeJson = async function(res) {
  if (res.status === 'fulfilled' && res.value && res.value.ok) {
    try { return await res.value.json(); } catch (_) { return null; }
  }
  return null;
};

export async function fetchTripCompanionData(destination, lat, lng, country) {
  const owmKey      = API_KEYS.openweather;
  const unsplashKey = API_KEYS.unsplash;

  const results = await Promise.allSettled([
    fetchWithTimeout('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&daily=temperature_2m_max,precipitation_sum,weathercode&timezone=auto&forecast_days=7'),
    owmKey
      ? fetchWithTimeout('https://api.openweathermap.org/data/2.5/weather?lat=' + lat + '&lon=' + lng + '&units=metric&appid=' + owmKey)
      : Promise.reject(new Error('no owm key')),
    fetchWithTimeout('https://restcountries.com/v3.1/name/' + encodeURIComponent(country) + '?fullText=true'),
    unsplashKey
      ? fetchWithTimeout('https://api.unsplash.com/search/photos?query=' + encodeURIComponent(destination + ' travel landmark') + '&per_page=6&client_id=' + unsplashKey)
      : Promise.reject(new Error('no unsplash key')),
    fetchWithTimeout('https://api.sunrise-sunset.org/json?lat=' + lat + '&lng=' + lng + '&formatted=1'),
    fetchInrRates(),
  ]);

  const weatherData    = await safeJson(results[0]);
  const currentWeather = await safeJson(results[1]);
  let   countryDataArr = await safeJson(results[2]);

  if (!countryDataArr && country) {
    try {
      const r2 = await fetchWithTimeout('https://restcountries.com/v3.1/name/' + encodeURIComponent(country));
      if (r2.ok) countryDataArr = await r2.json();
    } catch (_) { /* noop */ }
  }

  const photoData = await safeJson(results[3]);
  let photos = [];
  if (photoData && photoData.results && photoData.results.length) {
    photos = photoData.results.map(function(p) { return p.urls.regular; });
  }
  if (!photos.length) {
    photos = [
      'https://picsum.photos/seed/' + encodeURIComponent(destination) + 'travel/900/600',
      'https://picsum.photos/seed/' + encodeURIComponent(destination) + '2/900/600',
    ];
  }

  const sunJson = await safeJson(results[4]);
  let rates = { USD: 0.012, EUR: 0.011, GBP: 0.0095 };
  if (results[5].status === 'fulfilled' && results[5].value && typeof results[5].value === 'object') {
    rates = results[5].value;
  }

  const attractions = await fetchAttractionsBundle(destination, lat, lng);

  return {
    weatherData:    weatherData,
    currentWeather: currentWeather,
    countryDataArr: countryDataArr,
    photos:         photos,
    sunData:        sunJson && sunJson.results ? sunJson.results : null,
    rates:          rates,
    attractions:    attractions,
  };
}

/* ─── Share link ─── */
export function buildShareLinkFromTrip(trip) {
  try {
    const payload = {
      v:           3,
      destination: trip.destination,
      country:     trip.country,
      dates:       trip.dates,
      itinerary:   trip.itinerary,
      best_season: trip.best_season,
      packing_tips:trip.packing_tips,
      budgetTier:  trip.budgetTier,
      groupStats:  trip.groupStats,
      photos:      (trip.photos || []).slice(0, 2),
    };
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return window.location.origin + window.location.pathname + '#share=' + encodeURIComponent(b64);
  } catch (_) {
    return window.location.href;
  }
}

export function tryDecodeShareHash() {
  const h = window.location.hash || '';
  if (!h.startsWith('#share=')) return null;
  try {
    const raw  = decodeURIComponent(h.slice(7));
    const json = decodeURIComponent(escape(atob(raw)));
    return JSON.parse(json);
  } catch (_) { return null; }
}

export function clearShareHash() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

export function whatsappShareUrl(text, url) {
  return 'https://wa.me/?text=' + encodeURIComponent(text + '\n' + url);
}

/* ─── PDF Export ─── */
export async function exportTripPdf(trip, groupLabel) {
  const jspdfModule = await import('jspdf');
  const jsPDF = jspdfModule.jsPDF;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin   = 50;
  const contentW = 495;
  let y = margin;

  const newPageIfNeeded = function(h) {
    if (y + (h || 40) > 800) { doc.addPage(); y = margin; }
  };
  const writeLine = function(text, size, style, color) {
    doc.setFont('helvetica', style || 'normal');
    doc.setFontSize(size || 11);
    doc.setTextColor.apply(doc, color || [30, 30, 30]);
    const lines = doc.splitTextToSize(String(text), contentW);
    lines.forEach(function(ln) {
      newPageIfNeeded((size || 11) + 6);
      doc.text(ln, margin, y);
      y += (size || 11) + 5;
    });
  };

  doc.setFillColor(99, 71, 210);
  doc.rect(0, 0, 595, 72, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(255, 255, 255);
  doc.text('VoyageAI - Trip Itinerary', margin, 38);
  doc.setFontSize(11); doc.setFont('helvetica', 'normal');
  doc.text(
    trip.destination + (trip.country ? ' - ' + trip.country : '') +
    '   |   ' + (trip.dates && trip.dates.start ? trip.dates.start : '') +
    ' to ' + (trip.dates && trip.dates.end ? trip.dates.end : '') +
    '   |   ' + groupLabel,
    margin, 58
  );
  y = 92;

  writeLine('Best season: ' + (trip.best_season || 'N/A'), 10, 'normal', [100, 100, 100]);
  y += 6;
  writeLine('Day-by-Day Itinerary', 15, 'bold', [40, 40, 40]);
  y += 6;

  (trip.itinerary || []).forEach(function(d) {
    newPageIfNeeded(60);
    doc.setFillColor(245, 242, 255);
    doc.roundedRect(margin - 4, y - 14, contentW + 8, 20, 4, 4, 'F');
    writeLine('Day ' + d.day + (d.description ? ':  ' + d.description : ''), 12, 'bold', [70, 40, 180]);
    y += 2;
    ['morning', 'afternoon', 'evening'].forEach(function(slot) {
      const a = (d.activities || {})[slot];
      if (!a) return;
      const label = slot === 'morning' ? 'Morning' : slot === 'afternoon' ? 'Afternoon' : 'Evening';
      writeLine('  ' + label + ': ' + a.name, 10, 'bold', [30, 30, 30]);
      if (a.desc) writeLine('    ' + a.desc, 9, 'normal', [80, 80, 80]);
      writeLine('    Est. cost: INR ' + (a.cost || 'N/A'), 9, 'normal', [120, 120, 120]);
      y += 2;
    });
    y += 6;
  });

  if (trip.packing_tips && trip.packing_tips.length) {
    newPageIfNeeded(40);
    writeLine('Packing Tips', 13, 'bold', [40, 40, 40]);
    y += 4;
    trip.packing_tips.forEach(function(t) { writeLine('  - ' + t, 10, 'normal', [60, 60, 60]); });
  }

  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(180, 180, 180);
    doc.text('VoyageAI - Page ' + p + ' of ' + pageCount, margin, 830);
  }

  doc.save('VoyageAI-' + trip.destination.replace(/\s+/g, '-') + '.pdf');
}