// Optional live feed of market orders (NATS), one connection per region.
const { connect } = require('nats');
const { BLACK_MARKET } = require('./trade');

const REGION_PORTS = { west: 4222, east: 24222, europe: 34222 };
const REGIONS = Object.keys(REGION_PORTS);

// Market ids as mapped by AODP itself (lib/location.rb in ao-data/albiondata-server-rails),
// portal markets included, plus each city's zone id. 3003 is the BLACK MARKET, not
// Caerleon: Caerleon's market is 3005 (and 3013).
const LOCATION_MAP = {
  0: 'Thetford', 7: 'Thetford', 301: 'Thetford',
  1000: 'Lymhurst', 1002: 'Lymhurst', 1301: 'Lymhurst',
  2000: 'Bridgewatch', 2004: 'Bridgewatch', 2301: 'Bridgewatch',
  3003: BLACK_MARKET,
  3005: 'Caerleon', 3013: 'Caerleon',
  3004: 'Martlock', 3008: 'Martlock', 3301: 'Martlock',
  4000: 'Fort Sterling', 4002: 'Fort Sterling', 4301: 'Fort Sterling',
  5000: 'Brecilien', 5001: 'Brecilien', 5003: 'Brecilien'
};

const MAX_RETENTION_MS = 6 * 60 * 60 * 1000;
// The feed never says when an order is filled. Only orders seen close to the
// newest one describe the current book, so older ones are ignored (AODP does the same).
const SAME_SCAN_MS = 5 * 60 * 1000;

function createBook() {
  return {
    orders: new Map(), // orderId -> order
    byKey: new Map() // "itemId|city|quality" -> Map(orderId -> order)
  };
}

const keyOf = (o) => o.itemId + '|' + o.city + '|' + o.quality;

function removeOrder(book, id) {
  const old = book.orders.get(id);
  if (!old) return;
  book.orders.delete(id);
  const bucket = book.byKey.get(keyOf(old));
  bucket.delete(id);
  if (bucket.size === 0) book.byKey.delete(keyOf(old));
}

function auctionSide(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('offer')) return 'offer'; // someone selling
  if (s.includes('request')) return 'request'; // someone buying
  return null;
}

function ingestOrder(book, o, now = Date.now()) {
  if (!o || !o.ItemTypeId || !(o.UnitPriceSilver > 0)) return;
  const city = LOCATION_MAP[o.LocationId];
  const side = auctionSide(o.AuctionType);
  if (!city || !side || (city === BLACK_MARKET && side === 'offer')) return;
  const expires = Date.parse(o.Expires);
  const order = {
    itemId: o.ItemTypeId, city, quality: o.QualityLevel || 1, price: o.UnitPriceSilver, side,
    seenAt: now,
    expiresAt: Math.min(Number.isNaN(expires) ? Infinity : expires, now + MAX_RETENTION_MS)
  };
  removeOrder(book, o.Id);
  book.orders.set(o.Id, order);
  const key = keyOf(order);
  if (!book.byKey.has(key)) book.byKey.set(key, new Map());
  book.byKey.get(key).set(o.Id, order);
}

function pruneExpired(book, now = Date.now()) {
  for (const [id, order] of book.orders) if (order.expiresAt < now) removeOrder(book, id);
}

// Same shape as a REST quote, or null when the feed has nothing for it.
function quoteFrom(book, itemId, city, quality, now = Date.now()) {
  const bucket = book.byKey.get(itemId + '|' + city + '|' + quality);
  if (!bucket) return null;
  const best = (side, pick) => {
    const orders = [...bucket.values()].filter((o) => o.side === side && o.expiresAt >= now);
    if (!orders.length) return { price: 0, date: null };
    const newest = Math.max(...orders.map((o) => o.seenAt));
    const current = orders.filter((o) => newest - o.seenAt <= SAME_SCAN_MS);
    return { price: pick(...current.map((o) => o.price)), date: new Date(newest).toISOString() };
  };
  const sell = best('offer', Math.min);
  const buy = best('request', Math.max);
  return { sellMin: sell.price, sellMinDate: sell.date, buyMax: buy.price, buyMaxDate: buy.date };
}

// Picks, for each side, whichever source saw the price last.
function mergeQuotes(rest, live) {
  if (!live) return rest;
  const side = (price, date) => {
    const r = { price: rest ? rest[price] : 0, date: rest ? rest[date] : null };
    const useLive = live[price] > 0 && (!r.price || !r.date || Date.parse(live[date]) >= Date.parse(r.date));
    return useLive ? { price: live[price], date: live[date], live: true } : { ...r, live: false };
  };
  const s = side('sellMin', 'sellMinDate');
  const b = side('buyMax', 'buyMaxDate');
  return { sellMin: s.price, sellMinDate: s.date, sellMinLive: s.live, buyMax: b.price, buyMaxDate: b.date, buyMaxLive: b.live };
}

const state = {};
REGIONS.forEach((r) => { state[r] = { connected: false, book: createBook(), lastMessageAt: null }; });

async function startRegion(region) {
  const s = state[region];
  const nc = await connect({
    servers: 'nats.albion-online-data.com:' + REGION_PORTS[region],
    user: 'public', pass: 'thenewalbiondata',
    maxReconnectAttempts: -1, waitOnFirstConnect: true, reconnectTimeWait: 5000
  });
  s.connected = true;
  console.log('Connected to AODP NATS (' + region + ')');
  setInterval(() => pruneExpired(s.book), 5 * 60 * 1000).unref();
  (async () => {
    for await (const event of nc.status()) {
      if (event.type === 'disconnect') s.connected = false;
      if (event.type === 'reconnect') s.connected = true;
    }
  })();
  for await (const msg of nc.subscribe('marketorders.deduped')) {
    try {
      const payload = msg.json();
      const orders = Array.isArray(payload) ? payload : payload.Orders || [payload];
      orders.forEach((o) => ingestOrder(s.book, o));
      s.lastMessageAt = new Date();
    } catch (e) { /* unexpected message shape */ }
  }
  s.connected = false;
}

function start() {
  REGIONS.forEach((r) => startRegion(r).catch((e) => console.error('NATS failed (' + r + '):', e.message)));
}

const liveQuote = (itemId, city, quality, region) => quoteFrom(state[region].book, itemId, city, quality);

function status() {
  return Object.fromEntries(REGIONS.map((r) => [r, {
    connected: state[r].connected, orderCount: state[r].book.orders.size, lastMessageAt: state[r].lastMessageAt
  }]));
}

module.exports = { start, liveQuote, mergeQuotes, status, createBook, ingestOrder, pruneExpired, quoteFrom };
