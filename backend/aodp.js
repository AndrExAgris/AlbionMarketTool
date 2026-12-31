// Albion Online Data Project REST client: batching, rate limiting, caching.
const { BLACK_MARKET } = require('./trade');

const CITIES = ['Caerleon', 'Bridgewatch', 'Fort Sterling', 'Lymhurst', 'Martlock', 'Thetford', 'Brecilien'];
// The Black Market is its own location, separate from Caerleon. It only has
// BUY orders (NPCs buying loot), so it is a sell destination, never a buy source.
const SELL_ONLY_LOCATIONS = [BLACK_MARKET];
const ALL_LOCATIONS = CITIES.concat(SELL_ONLY_LOCATIONS);

const MAX_URL = 4000; // the API rejects URLs over 4096 characters
const MAX_IDS = 150;
const CONCURRENCY = 6;
const TIMEOUT_MS = 20 * 1000;
const PRICE_TTL_MS = 3 * 60 * 1000; // the API itself groups prices in 5 minute bins
const HISTORY_TTL_MS = 15 * 60 * 1000;
// Published limits are 180/min and 300/5min; stay a little below them.
const LIMITS = [{ max: 170, windowMs: 60 * 1000 }, { max: 290, windowMs: 5 * 60 * 1000 }];
// Calls that big searches leave free, so that opening one item always works.
const BULK_RESERVE = 25;
const MAX_WAIT_MS = 25 * 1000;
// When the API refuses, older answers are better than none: every price shows its own age.
const STALE_MS = 30 * 60 * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function createLimiter(limits, now = Date.now) {
  let sent = [];
  let blockedUntil = 0;
  return {
    // Reserves a slot and returns 0, or returns how many ms to wait.
    tryAcquire(reserve = 0) {
      const t = now();
      const longest = Math.max(...limits.map((l) => l.windowMs));
      sent = sent.filter((s) => t - s < longest);
      let wait = Math.max(0, blockedUntil - t);
      limits.forEach((l) => {
        const inWindow = sent.filter((s) => t - s < l.windowMs);
        const max = l.max - reserve;
        if (inWindow.length >= max) wait = Math.max(wait, inWindow[inWindow.length - max] + l.windowMs - t);
      });
      if (wait === 0) sent.push(t);
      return wait;
    },
    blockUntil(time) { blockedUntil = Math.max(blockedUntil, time); }
  };
}

function chunkIds(ids, baseLength, maxUrl = MAX_URL, maxIds = MAX_IDS) {
  const chunks = [];
  let current = [];
  let length = baseLength;
  ids.forEach((id) => {
    const size = encodeURIComponent(id).length + 1;
    if (current.length && (length + size > maxUrl || current.length >= maxIds)) {
      chunks.push(current);
      current = [];
      length = baseLength;
    }
    current.push(id);
    length += size;
  });
  if (current.length) chunks.push(current);
  return chunks;
}

// API dates are UTC but come without a timezone; year 1 means "no data".
function toUtc(date) {
  if (!date || date.startsWith('0001')) return null;
  return /(Z|[+-]\d\d:\d\d)$/.test(date) ? date : date + 'Z';
}

function rowToQuote(row) {
  return {
    sellMin: row.sell_price_min || 0, sellMinDate: toUtc(row.sell_price_min_date),
    buyMax: row.buy_price_max || 0, buyMaxDate: toUtc(row.buy_price_max_date)
  };
}

const quoteKey = (city, quality) => city + '|' + quality;

function createClient({ fetchImpl = (...a) => fetch(...a), limiter = createLimiter(LIMITS), maxWaitMs = MAX_WAIT_MS, now: clock = Date.now } = {}) {
  // region -> itemId -> { at, qualities, value }
  const prices = new Map();
  const histories = new Map();
  const pending = new Map(); // cache -> Map(itemId -> { qualities, promise }), requests on the way

  async function getJson(url, deadline, reserve) {
    for (let attempt = 0; attempt < 3; attempt++) {
      let wait;
      while ((wait = limiter.tryAcquire(reserve)) > 0) {
        if (Date.now() + wait > deadline) throw new Error('rate limit');
        await sleep(Math.min(wait, 1000));
      }
      try {
        const res = await fetchImpl(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (res.ok) return await res.json();
        if (res.status === 429) {
          const reset = Number(res.headers.get('ratelimit-reset')) * 1000;
          limiter.blockUntil(reset > Date.now() ? reset : Date.now() + 10 * 1000);
        } else if (res.status < 500) {
          throw Object.assign(new Error('HTTP ' + res.status), { fatal: true });
        }
      } catch (e) {
        if (e.fatal || attempt === 2) throw e;
      }
      await sleep(300 * (attempt + 1));
    }
    throw new Error('API unavailable');
  }

  // Serves fresh items from the cache and fetches the rest in batches.
  // Returns { data: Map(itemId -> value), failed: number of items without any answer }.
  async function cached(store, ttl, region, ids, qualities, buildUrl, parse) {
    if (!store.has(region)) store.set(region, new Map());
    const cache = store.get(region);
    const now = clock();
    const isFresh = (id) => {
      const hit = cache.get(id);
      return hit && now - hit.at < ttl && qualities.every((q) => hit.qualities.includes(q));
    };
    if (!pending.has(cache)) pending.set(cache, new Map());
    const onTheWay = pending.get(cache);
    // Two searches at the same time share the same calls
    const shared = new Set();
    const waited = [];
    const missing = ids.filter((id) => {
      if (isFresh(id)) return false;
      const p = onTheWay.get(id);
      if (!p || !qualities.every((q) => p.qualities.includes(q))) return true;
      shared.add(p.promise);
      waited.push(id);
      return false;
    });
    const chunks = chunkIds(missing, buildUrl([]).length);
    const deadline = Date.now() + maxWaitMs;
    const reserve = chunks.length > 2 ? BULK_RESERVE : 0;
    const usable = (id) => cache.has(id) && now - cache.get(id).at < STALE_MS;
    let failed = 0;
    let next = 0;
    async function worker() {
      while (next < chunks.length) {
        const chunk = chunks[next++];
        try {
          const parsed = parse(await getJson(buildUrl(chunk), deadline, reserve));
          const at = clock();
          chunk.forEach((id) => cache.set(id, { at, qualities, value: parsed.get(id) || new Map() }));
        } catch (e) {
          failed += chunk.filter((id) => !usable(id)).length;
          console.warn('AODP batch failed (' + region + '):', e.message);
        }
      }
    }
    const work = Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, worker));
    const mine = { qualities, promise: work };
    missing.forEach((id) => onTheWay.set(id, mine));
    await work;
    missing.forEach((id) => { if (onTheWay.get(id) === mine) onTheWay.delete(id); });
    await Promise.all(shared);
    failed += waited.filter((id) => !usable(id)).length;
    const data = new Map();
    ids.forEach((id) => { if (usable(id)) data.set(id, cache.get(id).value); });
    return { data, failed };
  }

  const base = (region) => 'https://' + region + '.albion-online-data.com/api/v2/stats/';
  const locations = encodeURIComponent(ALL_LOCATIONS.join(','));

  // data: itemId -> Map("city|quality" -> quote)
  function getPrices(ids, qualities, region) {
    const url = (chunk) => base(region) + 'prices/' + chunk.map(encodeURIComponent).join(',') +
      '.json?locations=' + locations + '&qualities=' + qualities.join(',');
    return cached(prices, PRICE_TTL_MS, region, ids, qualities, url, (rows) => {
      const out = new Map();
      rows.forEach((row) => {
        if (!row.sell_price_min && !row.buy_price_max) return;
        if (!out.has(row.item_id)) out.set(row.item_id, new Map());
        out.get(row.item_id).set(quoteKey(row.city, row.quality), rowToQuote(row));
      });
      return out;
    });
  }

  // data: itemId -> Map("city|quality" -> [{ at, qty, avgPrice }]) for the last `days` days, in 6 hour blocks
  function getHistory(ids, qualities, region, days) {
    const day = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
    // end_date is midnight at the start of that day, so ask for tomorrow to include today
    const url = (chunk) => base(region) + 'history/' + chunk.map(encodeURIComponent).join(',') + '.json?locations=' + locations +
      '&qualities=' + qualities.join(',') + '&time-scale=6&date=' + day(-days) + '&end_date=' + day(1);
    if (!histories.has(days)) histories.set(days, new Map());
    return cached(histories.get(days), HISTORY_TTL_MS, region, ids, qualities, url, (rows) => {
      const out = new Map();
      rows.forEach((row) => {
        if (!row.data || !row.data.length) return;
        if (!out.has(row.item_id)) out.set(row.item_id, new Map());
        out.get(row.item_id).set(quoteKey(row.location, row.quality),
          row.data.map((d) => ({ at: Date.parse(toUtc(d.timestamp)), qty: d.item_count, avgPrice: d.avg_price })));
      });
      return out;
    });
  }

  return { getPrices, getHistory };
}

// Totals of a history series since `sinceMs`: { qty, avgPrice } or null when nothing sold.
function summarize(points, sinceMs) {
  let qty = 0;
  let silver = 0;
  (points || []).forEach((p) => {
    if (p.at < sinceMs) return;
    qty += p.qty;
    silver += p.avgPrice * p.qty;
  });
  return qty ? { qty, avgPrice: Math.round(silver / qty) } : null;
}

module.exports = { CITIES, SELL_ONLY_LOCATIONS, ALL_LOCATIONS, createClient, createLimiter, chunkIds, toUtc, quoteKey, summarize };
