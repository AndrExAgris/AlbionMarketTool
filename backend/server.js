const express = require('express');
const fs = require('fs');
const path = require('path');
const natsClient = require('./natsClient');
const { BLACK_MARKET, evaluateRoute, oddPrices } = require('./trade');
const { CITIES, ALL_LOCATIONS, createClient, quoteKey, summarize } = require('./aodp');
const { searchItems } = require('./search');
const { version } = require('./package.json');

const PORT = process.env.PORT || 4000;
const DEFAULT_REGION = process.env.REGION || 'west'; // west = Americas, europe = Europe, east = Asia
const USE_NATS = process.env.USE_NATS !== 'false'; // set USE_NATS=false to disable the live feed entirely
const DATA_DIR = process.env.DATA_DIR || '/data';
const CATALOG_FILE = path.join(DATA_DIR, 'catalog_v2.json');
const ITEMS_URL = 'https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted/items.json';

const REGIONS = ['west', 'europe', 'east'];

const EXCLUDE_RE = [
  /^DEBUG_/, /^GVGSEASONREWARD/, /^HELLGATE_/, /^QUESTITEM/, /^UNIQUE_/, /^LABOURER/, /^HIDEOUT/, /^ROAD_/,
  /_TOKEN(_|$)/, /PROTOTYPE/, /ARENA_BANNER/, /_BP$/, /NONTRADABLE/, /KILL_EMOTE/
];

const CATEGORY_KEYS = ['resources', 'food', 'weapons', 'armor', 'artifacts', 'bagcape', 'journals', 'furniture', 'other'];

const CAT_RULES = [
  [/^ARTEFACT_/, 'artifacts'],
  [/^(MAIN_|2H_|OFF_)/, 'weapons'],
  [/^(HEAD_|ARMOR_|SHOES_)/, 'armor'],
  [/^(BAG|CAPE)/, 'bagcape'],
  [/^(WOOD|ORE|FIBER|HIDE|ROCK|PLANKS|METALBAR|CLOTH|LEATHER|STONEBLOCK)(_LEVEL[1-4])?$/, 'resources'],
  [/^POTION_/, 'food'],
  [/^MEAL_/, 'food'],
  [/^FISH_/, 'food'],
  [/^JOURNAL_/, 'journals'],
  [/^FURNITUREITEM_/, 'furniture']
  // anything else (farm mounts, seeds, fish byproducts like sauce/chops/bait,
  // and any other leftover category) falls through to 'other'
];

function categorize(base) {
  for (const [re, cat] of CAT_RULES) if (re.test(base)) return cat;
  return 'other';
}

let CATALOG = [];
let catalogReady = false;
let catalogLoadedAt = null;

async function fetchAndBuildCatalog() {
  const res = await fetch(ITEMS_URL, { signal: AbortSignal.timeout(60 * 1000) });
  if (!res.ok) throw new Error('Failed to fetch items.json: ' + res.status);
  const raw = await res.json();
  const catalog = [];
  raw.forEach((entry) => {
    const un = entry.UniqueName || '';
    const m = un.match(/^T([1-8])_(.+?)(@([1-4]))?$/);
    if (!m) return;
    const base = m[2];
    for (const re of EXCLUDE_RE) if (re.test(base)) return;
    const names = entry.LocalizedNames || {};
    catalog.push({
      id: un,
      tier: parseInt(m[1], 10),
      ench: m[4] ? parseInt(m[4], 10) : 0,
      cat: categorize(base),
      en: names['EN-US'] || un,
      pt: names['PT-BR'] || names['EN-US'] || un
    });
  });
  return catalog;
}

async function loadCatalog() {
  try {
    const fresh = await fetchAndBuildCatalog();
    if (!fresh.length) throw new Error('empty item list');
    CATALOG = fresh;
    catalogReady = true;
    catalogLoadedAt = new Date();
    // Write aside and rename, so a crash never leaves a broken cache behind
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CATALOG_FILE + '.tmp', JSON.stringify(fresh));
    fs.renameSync(CATALOG_FILE + '.tmp', CATALOG_FILE);
    console.log('Fetched fresh catalog (' + fresh.length + ' items)');
  } catch (e) {
    console.warn('Could not refresh the catalog:', e.message);
    if (!catalogReady) readCachedCatalog();
  }
  // Daily refresh picks up game patches; retry soon while there is no fresh copy
  setTimeout(loadCatalog, catalogReady ? DAY : 60 * 1000).unref();
}

function readCachedCatalog() {
  try {
    CATALOG = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
    catalogReady = true;
    catalogLoadedAt = fs.statSync(CATALOG_FILE).mtime;
    console.log('Using cached catalog (' + CATALOG.length + ' items)');
  } catch (e) {
    console.error('No catalog available yet:', e.message);
  }
}

const aodp = createClient();
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

function buildItemList({ categories, includeEnchanted, tiers }) {
  return CATALOG.filter((it) => (!categories.length || categories.includes(it.cat)) &&
    (includeEnchanted || it.ench === 0) && (!tiers.length || tiers.includes(it.tier)));
}

// categories query param: "ALL" or a comma-separated list of category keys.
function parseCategories(req) {
  const raw = String(req.query.categories || 'ALL');
  if (raw === 'ALL') return [];
  const requested = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const invalid = requested.filter((c) => !CATEGORY_KEYS.includes(c));
  if (invalid.length) return { error: invalid };
  return requested;
}

function parseRegion(req) {
  const r = String(req.query.region || DEFAULT_REGION);
  return REGIONS.includes(r) ? r : DEFAULT_REGION;
}

function parseTiers(req) {
  return String(req.query.tiers || '').split(',').map(Number).filter((t) => t >= 1 && t <= 8);
}

function parseNumber(value, max) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
}

// How the player trades: decides which prices are read and which fees are paid.
function parseTradeOptions(req) {
  return {
    premium: req.query.premium !== 'false',
    buyMode: req.query.buyMode === 'order' ? 'order' : 'instant',
    sellMode: req.query.sellMode === 'order' ? 'order' : 'instant',
    transportPct: parseNumber(req.query.transport, 100)
  };
}

// sellCities query param: "ALL" or a comma-separated list of city names.
// Returns the resolved list of destination cities (buyCity excluded).
function parseSellCities(req, buyCity) {
  const raw = String(req.query.sellCities || 'ALL');
  if (raw === 'ALL') return ALL_LOCATIONS.filter((c) => c !== buyCity);
  const requested = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const invalid = requested.filter((c) => !ALL_LOCATIONS.includes(c));
  if (invalid.length) return { error: invalid };
  return requested.filter((c) => c !== buyCity);
}

// Real crafting requirements, valid tier ranges, and real item/resource
// names, extracted directly from the game's own items.xml + items.json
// (ao-data/ao-bin-dumps). Quantities are identical at every valid tier —
// only the resource's own tier changes to match. Grouped by the game's own
// craftingcategory, so e.g. the "bow" group contains the base Bow plus its
// named faction variants (Mistpiercer, Wailing Bow, Bow of Badon, ...).
const CRAFT_GROUPS = require('./craftGroups.json');

const CANDIDATES = 600; // routes that get sales history before the final cut
const MAX_ROUTES = 100;

const best = (routes, key, n) => routes.slice().sort((a, b) => b[key] - a[key]).slice(0, n);

// The daily profit is only known after reading the sales history, so that sort takes
// candidates from both ends: big profit per item, and big return on cheap items.
function pickCandidates(routes, sortBy) {
  if (sortBy !== 'daily') return best(routes, sortBy, CANDIDATES);
  return [...new Set([...best(routes, 'profit', CANDIDATES / 2), ...best(routes, 'pct', CANDIDATES / 2)])];
}

// Adds what sold in the destination city and flags prices far from the usual one.
async function attachSales(routes, region) {
  const ids = [...new Set(routes.map((r) => r.id))];
  const qualities = [...new Set(routes.map((r) => r.quality))].sort();
  const { data } = await aodp.getHistory(ids, qualities, region, 7);
  const now = Date.now();
  routes.forEach((r) => {
    const byCity = data.get(r.id);
    const series = (city) => byCity && byCity.get(quoteKey(city, r.quality));
    const week = summarize(series(r.destCity), now - 7 * DAY);
    const originWeek = summarize(series(r.buyCity), now - 7 * DAY);
    r.volume24h = summarize(series(r.destCity), now - DAY);
    r.volumeWeek = week && { perDay: Math.round(week.qty / 7 * 10) / 10, avgPrice: week.avgPrice };
    r.daily = week ? Math.round(r.profit * r.volumeWeek.perDay) : 0; // ceiling: all the sales of a day
    Object.assign(r, oddPrices({ buyPrice: r.buyCost, sellPrice: r.sellPrice, sellMode: r.sellMode, usualSell: week && week.avgPrice || 0, usualBuy: originWeek && originWeek.avgPrice || 0 }));
  });
}

const app = express();
app.disable('x-powered-by');

app.get('/api/health', (req, res) => {
  res.json({ ok: true, version, catalogReady, catalogItems: CATALOG.length, catalogLoadedAt, regions: REGIONS });
});

app.get('/api/categories', (req, res) => {
  if (!catalogReady) return res.status(503).json({ ready: false });
  const counts = { all: CATALOG.length };
  CATALOG.forEach((it) => { counts[it.cat] = (counts[it.cat] || 0) + 1; });
  res.json({ ready: true, counts });
});

app.get('/api/search-items', (req, res) => {
  if (!catalogReady) return res.status(503).json({ ready: false, results: [] });
  const q = String(req.query.q || '').trim();
  res.json({ results: q.length < 2 ? [] : searchItems(CATALOG, q) });
});

function findItem(req) {
  const id = String(req.query.id || '');
  return CATALOG.find((it) => it.id === id);
}

app.get('/api/item-prices', async (req, res) => {
  if (!catalogReady) return res.status(503).json({ status: 'catalog_not_ready' });
  const item = findItem(req);
  if (!item) return res.status(404).json({ status: 'unknown_item' });

  const region = parseRegion(req);
  const options = parseTradeOptions(req);
  const qualities = req.query.qualities === 'true' ? [1, 2, 3, 4, 5] : [1];
  const { data, failed } = await aodp.getPrices([item.id], qualities, region);
  if (failed) return res.json({ status: 'api_unavailable', item, prices: [], routes: [] });

  const quotes = data.get(item.id);
  const prices = [];
  const routes = [];
  qualities.forEach((quality) => {
    ALL_LOCATIONS.forEach((city) => {
      const quote = quotes.get(quoteKey(city, quality));
      if (quote) prices.push({ city, quality, ...quote });
      if (city === BLACK_MARKET) return;
      ALL_LOCATIONS.forEach((dest) => {
        const route = evaluateRoute(quote, quotes.get(quoteKey(dest, quality)), city, dest, options);
        if (route && route.profit > 0) routes.push({ quality, ...route });
      });
    });
  });
  routes.sort((a, b) => b.profit - a.profit);
  res.json({ status: prices.length ? 'ok' : 'no_data', item, prices, routes: routes.slice(0, 5) });
});

app.get('/api/opportunities', async (req, res) => {
  if (!catalogReady) return res.status(503).json({ status: 'catalog_not_ready' });

  const buyCity = String(req.query.buyCity || '');
  const buyCities = buyCity === 'ALL' ? CITIES : [buyCity];
  if (!buyCities.every((c) => CITIES.includes(c))) return res.status(400).json({ status: 'invalid_buy_city' });
  const sellCities = parseSellCities(req, buyCity);
  if (sellCities.error) return res.status(400).json({ status: 'invalid_sell_city', invalid: sellCities.error });
  if (sellCities.length === 0) return res.status(400).json({ status: 'no_sell_cities' });
  const categories = parseCategories(req);
  if (categories.error) return res.status(400).json({ status: 'invalid_category', invalid: categories.error });

  const region = parseRegion(req);
  const options = parseTradeOptions(req);
  const qualities = req.query.qualities === 'true' ? [1, 2, 3, 4, 5] : [1];
  const useLive = USE_NATS && req.query.liveNats === 'true';
  const maxAgeMs = parseNumber(req.query.maxAge, 24) * HOUR;
  const minProfit = parseNumber(req.query.minProfit, 1e9);
  const minVolume = parseNumber(req.query.minVolume, 1e6);
  const sortBy = ['pct', 'daily'].includes(req.query.sort) ? req.query.sort : 'profit';

  const items = buildItemList({ categories, includeEnchanted: req.query.enchanted === 'true', tiers: parseTiers(req) });
  if (items.length === 0) return res.json({ status: 'no_items', opportunities: [] });

  const { data, failed } = await aodp.getPrices(items.map((it) => it.id), qualities, region);
  if (failed === items.length) return res.json({ status: 'api_unavailable', opportunities: [] });

  let priceCount = 0;
  const routes = [];
  items.forEach((it) => {
    const quotes = data.get(it.id) || new Map();
    priceCount += quotes.size;
    qualities.forEach((quality) => {
      const quoteAt = new Map(ALL_LOCATIONS.map((city) => {
        const rest = quotes.get(quoteKey(city, quality));
        return [city, useLive ? natsClient.mergeQuotes(rest, natsClient.liveQuote(it.id, city, quality, region)) : rest];
      }));
      buyCities.forEach((from) => sellCities.forEach((to) => {
        const route = evaluateRoute(quoteAt.get(from), quoteAt.get(to), from, to, options);
        if (!route || route.profit <= 0 || route.profit < minProfit) return;
        if (maxAgeMs && !(route.ageMs !== null && route.ageMs <= maxAgeMs)) return;
        routes.push({ id: it.id, tier: it.tier, ench: it.ench, en: it.en, pt: it.pt, quality, ...route });
      }));
    });
  });

  let top = pickCandidates(routes, sortBy);
  if (top.length) await attachSales(top, region);
  const beforeOdd = top.length;
  if (req.query.showOdd !== 'true') top = top.filter((r) => !r.oddSell && !r.oddBuy);
  const oddHidden = beforeOdd - top.length;
  if (minVolume) top = top.filter((r) => r.volumeWeek && r.volumeWeek.perDay >= minVolume);
  top.sort((a, b) => b[sortBy] - a[sortBy]);

  res.json({
    status: top.length ? 'ok' : (priceCount ? 'no_opportunities' : 'no_data'),
    dataCount: priceCount,
    totalRoutes: routes.length,
    oddHidden,
    failedItems: failed,
    itemCount: items.length,
    opportunities: top.slice(0, MAX_ROUTES)
  });
});

app.get('/api/item-history', async (req, res) => {
  if (!catalogReady) return res.status(503).json({ status: 'catalog_not_ready' });
  const item = findItem(req);
  if (!item) return res.status(404).json({ status: 'unknown_item' });

  const days = Math.min(30, Math.max(1, parseInt(req.query.days, 10) || 7));
  const { data, failed } = await aodp.getHistory([item.id], [1], parseRegion(req), days);
  if (failed) return res.json({ status: 'error', cities: [] });
  const since = Date.now() - days * DAY;
  const cities = ALL_LOCATIONS.map((city) => {
    const points = (data.get(item.id).get(quoteKey(city, 1)) || []).filter((p) => p.at >= since);
    return { city, points, ...summarize(points, since) };
  }).filter((c) => c.qty);
  res.json({ status: cities.length ? 'ok' : 'no_data', cities });
});

// The 5 base refined materials get a genuinely different name per tier (not
// just an honorific prefix like equipment/artifacts do), so they need their
// own per-tier lookup instead of reusing one static label.
const MATERIAL_NAMES = {
  METALBAR: {
    2: ['Copper Bar', 'Barra de Cobre'], 3: ['Bronze Bar', 'Barra de Bronze'], 4: ['Steel Bar', 'Barra de Aço'],
    5: ['Titanium Steel Bar', 'Barra de Aço Titânio'], 6: ['Runite Steel Bar', 'Barra de Aço Runita'],
    7: ['Meteorite Steel Bar', 'Barra de Aço Meteorito'], 8: ['Adamantium Steel Bar', 'Barra de Aço de Adamante']
  },
  PLANKS: {
    2: ['Birch Planks', 'Tábuas de Bétula'], 3: ['Chestnut Planks', 'Tábuas de Castanheira'], 4: ['Pine Planks', 'Tábuas de Pinho'],
    5: ['Cedar Planks', 'Tábuas de Cedro'], 6: ['Bloodoak Planks', 'Tábuas de Carvalho-sangue'],
    7: ['Ashenbark Planks', 'Tábuas de Freixo'], 8: ['Whitewood Planks', 'Tábuas de Pau-branco']
  },
  CLOTH: {
    2: ['Simple Cloth', 'Tecido Simples'], 3: ['Neat Cloth', 'Tecido Limpo'], 4: ['Fine Cloth', 'Tecido Fino'],
    5: ['Ornate Cloth', 'Tecido Ornado'], 6: ['Lavish Cloth', 'Tecido Rico'],
    7: ['Opulent Cloth', 'Tecido Opulento'], 8: ['Baroque Cloth', 'Tecido Barroco']
  },
  LEATHER: {
    2: ['Stiff Leather', 'Couro Esticado'], 3: ['Thick Leather', 'Couro Grosso'], 4: ['Worked Leather', 'Couro Trabalhado'],
    5: ['Cured Leather', 'Couro Curtido'], 6: ['Hardened Leather', 'Couro Endurecido'],
    7: ['Reinforced Leather', 'Couro Reforçado'], 8: ['Fortified Leather', 'Couro Fortificado']
  },
  STONEBLOCK: {
    2: ['Limestone Block', 'Bloco de Calcário'], 3: ['Sandstone Block', 'Bloco de Arenito'], 4: ['Travertine Block', 'Bloco de Travertino'],
    5: ['Granite Block', 'Bloco de Granito'], 6: ['Slate Block', 'Bloco de Ardósia'],
    7: ['Basalt Block', 'Bloco de Basalto'], 8: ['Marble Block', 'Bloco de Mármore']
  }
};

function resourceNameForTier(code, tier, fallbackEn, fallbackPt) {
  const perTier = MATERIAL_NAMES[code] && MATERIAL_NAMES[code][tier];
  if (perTier) return { en: perTier[0], pt: perTier[1] };
  return { en: fallbackEn, pt: fallbackPt };
}

app.get('/api/craft-families', (req, res) => {
  res.json({
    groups: CRAFT_GROUPS.map((g) => ({
      group: g.group, label: g.label, city: g.city,
      variants: g.variants.map((v) => ({ family: v.family, en: v.en, pt: v.pt, tierMin: v.tierMin, tierMax: v.tierMax }))
    }))
  });
});

app.get('/api/craft-info', (req, res) => {
  const family = String(req.query.family || '');
  let variant = null;
  let group = null;
  for (const g of CRAFT_GROUPS) {
    const v = g.variants.find((x) => x.family === family);
    if (v) { variant = v; group = g; break; }
  }
  if (!variant) return res.status(404).json({ status: 'unknown_family' });

  const tier = parseInt(req.query.tier, 10);
  if (!tier || tier < variant.tierMin || tier > variant.tierMax) {
    return res.status(400).json({ status: 'invalid_tier', tierMin: variant.tierMin, tierMax: variant.tierMax });
  }

  const itemId = 'T' + tier + '_' + family;
  const resources = variant.res.map((r) => {
    const names = resourceNameForTier(r.code, tier, r.en, r.pt);
    return { code: r.code, id: 'T' + tier + '_' + r.code, en: names.en, pt: names.pt, qty: r.qty };
  });

  res.json({
    status: 'ok',
    family, tier, itemId, en: variant.en, pt: variant.pt,
    group: group.group, groupLabel: group.label, city: group.city,
    resources
  });
});

app.get('/api/nats-status', (req, res) => {
  res.json({ enabled: USE_NATS, regions: natsClient.status() });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('Albion market backend listening on port ' + PORT);
    loadCatalog();
    if (USE_NATS) natsClient.start();
  });
}

module.exports = { app, loadCatalog };
