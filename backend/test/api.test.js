// Runs the real routes against a fake AODP.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'amt-'));
process.env.DATA_DIR = dataDir;

const name = (id, en, pt) => ({ UniqueName: id, LocalizedNames: { 'EN-US': en, 'PT-BR': pt } });
const ITEMS = [name('T4_BAG', "Adept's Bag", 'Bolsa do Adepto'), name('T5_PLANKS_LEVEL1@1', 'Uncommon Planks', 'Tábuas Incomuns'),
  name('T4_CAPE', 'Cape', 'Capa'), name('T4_QUESTITEM_X', 'Quest', 'Missão')];
const iso = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString().slice(0, 19);
const price = (id, city, sell, buy, age = 1) => ({ item_id: id, city, quality: 1, sell_price_min: sell, sell_price_min_date: iso(age), buy_price_max: buy, buy_price_max_date: iso(age) });
const PRICES = [
  price('T4_BAG', 'Martlock', 1000, 900), price('T4_BAG', 'Lymhurst', 2000, 1500), price('T4_BAG', 'Black Market', 0, 1800, 10),
  price('T5_PLANKS_LEVEL1@1', 'Martlock', 100, 90), price('T5_PLANKS_LEVEL1@1', 'Lymhurst', 140, 130),
  price('T4_CAPE', 'Martlock', 100, 90), price('T4_CAPE', 'Lymhurst', 95000, 90000)
];
const sold = (id, avg, qty) => ({ location: 'Lymhurst', item_id: id, quality: 1, data: [{ item_count: qty, avg_price: avg, timestamp: iso(5) }, { item_count: qty, avg_price: avg, timestamp: iso(50) }] });
const HISTORY = [sold('T4_BAG', 1600, 70), sold('T4_CAPE', 120, 7)];

const realFetch = global.fetch;
global.fetch = async (url, options) => {
  if (String(url).startsWith('http://127.0.0.1')) return realFetch(url, options);
  const body = url.includes('items.json') ? ITEMS : url.includes('/history/') ? HISTORY : PRICES;
  return { ok: true, json: async () => body };
};

const { app, loadCatalog } = require('../server');
let server;
const get = async (p) => (await realFetch('http://127.0.0.1:' + server.address().port + p)).json();
const search = (extra = '') => get('/api/opportunities?buyCity=Martlock&enchanted=true' + extra);

test.before(async () => {
  await loadCatalog();
  await new Promise((r) => { server = app.listen(0, '127.0.0.1', r); });
});
test.after(() => { server.close(); fs.rmSync(dataDir, { recursive: true }); });

test('the catalog skips quest items, groups enchanted resources and is saved to disk', async () => {
  const { counts } = await get('/api/categories');
  assert.deepEqual(counts, { all: 3, bagcape: 2, resources: 1 });
  assert.equal(JSON.parse(fs.readFileSync(path.join(dataDir, 'catalog_v2.json'))).length, 3);
});

test('opportunities come net of tax, sorted by profit, without bait prices', async () => {
  const r = await search();
  assert.deepEqual(r.opportunities.map((o) => [o.id, o.destCity, o.profit]), [
    ['T4_BAG', 'Black Market', 728], ['T4_BAG', 'Lymhurst', 440], ['T5_PLANKS_LEVEL1@1', 'Lymhurst', 25]]);
  assert.equal(r.oddHidden, 1);
  assert.deepEqual(r.opportunities[1].volume24h, { qty: 70, avgPrice: 1600 });
  assert.deepEqual(r.opportunities[1].volumeWeek, { perDay: 20, avgPrice: 1600 });
});

test('filters: odd prices, age, volume, profit, tier, cities and category', async () => {
  const ids = async (q) => (await search(q)).opportunities.map((o) => o.id + '>' + o.destCity);
  assert.equal((await ids('&showOdd=true'))[0], 'T4_CAPE>Lymhurst');
  assert.deepEqual(await ids('&maxAge=3'), ['T4_BAG>Lymhurst', 'T5_PLANKS_LEVEL1@1>Lymhurst']);
  assert.deepEqual(await ids('&minVolume=10'), ['T4_BAG>Lymhurst']);
  assert.deepEqual(await ids('&minProfit=500'), ['T4_BAG>Black Market']);
  assert.deepEqual(await ids('&tiers=5'), ['T5_PLANKS_LEVEL1@1>Lymhurst']);
  assert.deepEqual(await ids('&sellCities=Lymhurst&categories=bagcape'), ['T4_BAG>Lymhurst']);
  assert.deepEqual(await ids('&transport=30'), ['T4_BAG>Black Market', 'T4_BAG>Lymhurst']);
});

test('buying anywhere compares every origin, and daily profit counts the sales', async () => {
  const all = await get('/api/opportunities?buyCity=ALL&enchanted=true');
  assert.ok(all.opportunities.every((o) => o.buyCity !== o.destCity && o.buyCity !== 'Black Market'));
  assert.equal(all.opportunities[0].buyCity, 'Martlock');
  const daily = await search('&sort=daily');
  assert.deepEqual([daily.opportunities[0].destCity, daily.opportunities[0].daily], ['Lymhurst', 440 * 20]);
});

test('item page: prices, best routes and history', async () => {
  const r = await get('/api/item-prices?id=T4_BAG&premium=false');
  assert.equal(r.prices.length, 3);
  assert.deepEqual([r.routes[0].buyCity, r.routes[0].destCity, r.routes[0].profit], ['Martlock', 'Black Market', 1800 - 144 - 1000]);
  const h = await get('/api/item-history?id=T4_BAG&days=1');
  assert.deepEqual(h.cities.map((c) => [c.city, c.qty]), [['Lymhurst', 70]]);
  assert.equal((await get('/api/item-prices?id=NOPE')).status, 'unknown_item');
});

test('bad parameters are refused', async () => {
  assert.equal((await get('/api/opportunities?buyCity=Black%20Market')).status, 'invalid_buy_city');
  assert.equal((await search('&sellCities=Nowhere')).status, 'invalid_sell_city');
});

test('every craft recipe is served for its whole tier range', async () => {
  const { groups } = await get('/api/craft-families');
  const cityOf = (name) => groups.find((g) => g.group === name).city;
  assert.deepEqual(['knuckles', 'tools', 'sword', 'furniture'].map(cityOf), ['Caerleon', 'Caerleon', 'Lymhurst', null]);
  for (const v of groups.flatMap((g) => g.variants)) {
    for (const tier of [v.tierMin, v.tierMax]) {
      const r = await get('/api/craft-info?family=' + encodeURIComponent(v.family) + '&tier=' + tier);
      assert.equal(r.status, 'ok', v.family);
      assert.ok(r.resources.length > 0, v.family);
    }
  }
});

test('recipes that change with the tier use the exact amounts', async () => {
  const tokens = async (tier) => (await get('/api/craft-info?family=2H_TOOL_AXE_AVALON&tier=' + tier)).resources.find((r) => r.id === 'QUESTITEM_TOKEN_AVALON').qty;
  assert.deepEqual([await tokens(4), await tokens(8)], [20, 300]);
  const sword = await get('/api/craft-info?family=MAIN_SWORD&tier=1');
  assert.deepEqual(sword.resources.map((r) => r.id).sort(), ['T1_ROCK', 'T1_WOOD']);
});
