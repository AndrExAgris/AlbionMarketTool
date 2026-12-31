const test = require('node:test');
const assert = require('node:assert/strict');
const { createClient, createLimiter, chunkIds, toUtc, summarize } = require('../aodp');

test('limiter blocks when the window is full and frees up later', () => {
  let t = 0;
  const l = createLimiter([{ max: 2, windowMs: 1000 }], () => t);
  assert.equal(l.tryAcquire(), 0);
  t = 100;
  assert.equal(l.tryAcquire(), 0);
  assert.equal(l.tryAcquire(), 900);
  t = 1000;
  assert.equal(l.tryAcquire(), 0);
  l.blockUntil(5000);
  assert.equal(l.tryAcquire(), 4000);
});

test('chunks respect the URL length and keep every id once', () => {
  const ids = Array.from({ length: 500 }, (_, i) => 'T8_SOME_LONG_ITEM_NAME_' + i + '@4');
  const chunks = chunkIds(ids, 200, 4000);
  assert.deepEqual(chunks.flat(), ids);
  chunks.forEach((c) => assert.ok(200 + c.map(encodeURIComponent).join(',').length <= 4000));
});

test('API dates are read as UTC and year 1 is "no data"', () => {
  assert.equal(toUtc('2026-12-31T00:35:00'), '2026-12-31T00:35:00Z');
  assert.equal(toUtc('0001-01-01T00:00:00'), null);
});

const row = (id, city, sell, buy) => ({ item_id: id, city, quality: 1, sell_price_min: sell, sell_price_min_date: '2026-12-31T00:00:00', buy_price_max: buy, buy_price_max_date: '2026-12-31T00:00:00' });
const okRes = (rows) => ({ ok: true, json: async () => rows });

test('prices are cached, including items without any price', async () => {
  let calls = 0;
  const c = createClient({ fetchImpl: async () => { calls++; return okRes([row('A', 'Martlock', 10, 5), row('B', 'Martlock', 0, 0)]); } });
  const first = await c.getPrices(['A', 'B'], [1], 'west');
  assert.equal(first.data.get('A').get('Martlock|1').sellMin, 10);
  assert.equal(first.data.get('B').size, 0);
  await c.getPrices(['B', 'A'], [1], 'west');
  assert.equal(calls, 1);
  await c.getPrices(['A'], [1, 2], 'west');
  assert.equal(calls, 2, 'a wider quality set must be fetched');
  await c.getPrices(['A'], [1], 'europe');
  assert.equal(calls, 3, 'regions do not share prices');
});

test('failed batches are counted instead of silently dropped', async () => {
  const c = createClient({ fetchImpl: async () => ({ ok: false, status: 404, headers: new Headers() }) });
  const r = await c.getPrices(['A', 'B'], [1], 'west');
  assert.equal(r.failed, 2);
  assert.equal(r.data.size, 0);
});

test('a 429 blocks the limiter and gives up at the deadline', async () => {
  let calls = 0;
  const c = createClient({ maxWaitMs: 50, fetchImpl: async () => { calls++; return { ok: false, status: 429, headers: new Headers() }; } });
  assert.equal((await c.getPrices(['A'], [1], 'west')).failed, 1);
  assert.equal(calls, 1);
});

test('history summary weights the price by quantity and respects the window', () => {
  const points = [{ at: 1, qty: 100, avgPrice: 1 }, { at: 10, qty: 1, avgPrice: 100 }, { at: 20, qty: 3, avgPrice: 200 }];
  assert.deepEqual(summarize(points, 10), { qty: 4, avgPrice: 175 });
  assert.equal(summarize(points, 30), null);
  assert.equal(summarize(undefined, 0), null);
});

test('bulk searches leave room for single item requests', () => {
  const l = createLimiter([{ max: 3, windowMs: 1000 }], () => 0);
  assert.equal(l.tryAcquire(2), 0);
  assert.ok(l.tryAcquire(2) > 0);
  assert.equal(l.tryAcquire(), 0);
});

test('when the API refuses, recent answers are reused and old ones are not', async () => {
  let t = 0;
  let up = true;
  const c = createClient({ now: () => t, fetchImpl: async () => (up ? okRes([row('A', 'Martlock', 10, 5)]) : { ok: false, status: 404, headers: new Headers() }) });
  await c.getPrices(['A'], [1], 'west');
  up = false;
  t = 10 * 60 * 1000;
  const reused = await c.getPrices(['A'], [1], 'west');
  assert.equal(reused.failed, 0);
  assert.equal(reused.data.get('A').get('Martlock|1').sellMin, 10);
  t = 40 * 60 * 1000;
  assert.equal((await c.getPrices(['A'], [1], 'west')).failed, 1);
});

test('simultaneous searches share the calls on the way', async () => {
  let calls = 0;
  const c = createClient({ fetchImpl: async () => { calls++; await new Promise((r) => setTimeout(r, 30)); return okRes([row('A', 'Martlock', 10, 5), row('B', 'Martlock', 20, 5)]); } });
  const [one, two] = await Promise.all([c.getPrices(['A', 'B'], [1], 'west'), c.getPrices(['B'], [1], 'west')]);
  assert.equal(calls, 1);
  assert.equal(two.failed, 0);
  assert.equal(two.data.get('B').get('Martlock|1').sellMin, 20);
  assert.equal(one.data.size, 2);
});
