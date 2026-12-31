const test = require('node:test');
const assert = require('node:assert/strict');
const { netTrade, evaluateRoute, routeAge, oddPrices } = require('../trade');

test('instant trade with premium pays only the 4% sales tax', () => {
  const r = netTrade({ buyPrice: 1000, sellPrice: 1500, premium: true });
  assert.equal(r.fees, 60);
  assert.equal(r.cost, 1000);
  assert.equal(r.profit, 440);
  assert.equal(r.pct, 44);
});

test('without premium the tax is 8%', () => {
  const r = netTrade({ buyPrice: 1000, sellPrice: 1500, premium: false });
  assert.equal(r.fees, 120);
  assert.equal(r.profit, 380);
});

test('sell order adds the 2.5% setup fee: 6.5% with premium, 10.5% without', () => {
  assert.equal(netTrade({ buyPrice: 0, sellPrice: 10000, premium: true, sellMode: 'order' }).fees, 650);
  assert.equal(netTrade({ buyPrice: 0, sellPrice: 10000, premium: false, sellMode: 'order' }).fees, 1050);
});

test('buy order pays the setup fee on the buy price and it counts as cost', () => {
  const r = netTrade({ buyPrice: 10000, sellPrice: 12000, premium: true, buyMode: 'order' });
  assert.equal(r.cost, 10250);
  assert.equal(r.fees, 250 + 480);
  assert.equal(r.profit, 12000 - 480 - 10250);
});

test('transport is a percentage of the buy price', () => {
  const r = netTrade({ buyPrice: 10000, sellPrice: 12000, premium: true, transportPct: 5 });
  assert.equal(r.transport, 500);
  assert.equal(r.profit, 12000 - 480 - 10500);
  assert.ok(Math.abs(r.pct - 1020 / 10500 * 100) < 1e-9);
});

test('a gross gain smaller than the tax is a loss', () => {
  assert.ok(netTrade({ buyPrice: 1000, sellPrice: 1030, premium: true }).profit < 0);
});

const D1 = '2026-12-31T10:00:00Z';
const D2 = '2026-12-31T12:00:00Z';
const origin = { sellMin: 100, sellMinDate: D1, buyMax: 80, buyMaxDate: D2 };
const dest = { sellMin: 200, sellMinDate: D2, buyMax: 150, buyMaxDate: D2 };

test('order modes read the opposite side of the book', () => {
  const instant = evaluateRoute(origin, dest, 'Martlock', 'Lymhurst', { buyMode: 'instant', sellMode: 'instant' });
  assert.deepEqual([instant.buyCost, instant.sellPrice], [100, 150]);
  const order = evaluateRoute(origin, dest, 'Martlock', 'Lymhurst', { buyMode: 'order', sellMode: 'order' });
  assert.deepEqual([order.buyCost, order.sellPrice], [80, 200]);
});

test('selling to the Black Market is always instant, without setup fee', () => {
  const r = evaluateRoute(origin, dest, 'Martlock', 'Black Market', { buyMode: 'instant', sellMode: 'order', premium: true });
  assert.equal(r.sellPrice, 150);
  assert.equal(r.sellMode, 'instant');
  assert.equal(r.fees, 6);
});

test('routes with a missing price or the same city are dropped', () => {
  const opt = { buyMode: 'instant', sellMode: 'instant' };
  assert.equal(evaluateRoute({ sellMin: 0 }, dest, 'Martlock', 'Lymhurst', opt), null);
  assert.equal(evaluateRoute(origin, undefined, 'Martlock', 'Lymhurst', opt), null);
  assert.equal(evaluateRoute(origin, dest, 'Martlock', 'Martlock', opt), null);
});

test('a route is as old as its oldest price', () => {
  assert.equal(routeAge(D1, D2, Date.parse('2026-12-31T13:00:00Z')), 3 * 3600 * 1000);
  assert.equal(routeAge(null, D2), null);
});

test('prices far from the 7 day average are flagged on both sides', () => {
  assert.deepEqual(oddPrices({ buyPrice: 100, sellPrice: 250, sellMode: 'instant', usualSell: 120, usualBuy: 100 }), { oddSell: true, oddBuy: false });
  assert.deepEqual(oddPrices({ buyPrice: 40, sellPrice: 110, sellMode: 'instant', usualSell: 120, usualBuy: 100 }), { oddSell: false, oddBuy: true });
});

test('without sales history only sell orders with a huge gap are distrusted', () => {
  assert.equal(oddPrices({ buyPrice: 388, sellPrice: 1000000, sellMode: 'order' }).oddSell, true);
  assert.equal(oddPrices({ buyPrice: 1000, sellPrice: 1500, sellMode: 'order' }).oddSell, false);
  assert.equal(oddPrices({ buyPrice: 500, sellPrice: 5000, sellMode: 'instant' }).oddSell, false);
  assert.equal(oddPrices({ buyPrice: 100, sellPrice: 900, sellMode: 'order', usualBuy: 110 }).oddSell, true);
});
