const test = require('node:test');
const assert = require('node:assert/strict');
const { createBook, ingestOrder, quoteFrom, pruneExpired, mergeQuotes } = require('../natsClient');

const MIN = 60 * 1000;
const order = (Id, LocationId, AuctionType, UnitPriceSilver) => ({ Id, ItemTypeId: 'T4_BAG', QualityLevel: 1, LocationId, AuctionType, UnitPriceSilver, Expires: '3016-01-01T00:00:00' });

test('location 3003 is the Black Market, 3005 is Caerleon', () => {
  const book = createBook();
  ingestOrder(book, order(1, 3003, 'request', 500), 0);
  ingestOrder(book, order(2, 3003, 'offer', 100), 0);
  ingestOrder(book, order(3, 3005, 'request', 300), 0);
  assert.equal(quoteFrom(book, 'T4_BAG', 'Black Market', 1, 0).buyMax, 500);
  assert.equal(quoteFrom(book, 'T4_BAG', 'Black Market', 1, 0).sellMin, 0, 'the Black Market never sells');
  assert.equal(quoteFrom(book, 'T4_BAG', 'Caerleon', 1, 0).buyMax, 300);
});

test('orders from an older scan do not count as the current price', () => {
  const book = createBook();
  ingestOrder(book, order(1, 7, 'offer', 10), 0);
  ingestOrder(book, order(2, 7, 'offer', 90), 60 * MIN);
  ingestOrder(book, order(3, 7, 'offer', 80), 62 * MIN);
  assert.equal(quoteFrom(book, 'T4_BAG', 'Thetford', 1, 62 * MIN).sellMin, 80);
});

test('an updated order replaces the old one and expired orders are pruned', () => {
  const book = createBook();
  ingestOrder(book, order(1, 7, 'offer', 10), 0);
  ingestOrder(book, order(1, 7, 'offer', 20), 1);
  assert.equal(book.orders.size, 1);
  assert.equal(quoteFrom(book, 'T4_BAG', 'Thetford', 1, 1).sellMin, 20);
  pruneExpired(book, 7 * 60 * MIN);
  assert.equal(book.orders.size, 0);
  assert.equal(book.byKey.size, 0);
});

test('merging keeps the most recent price of each side', () => {
  const rest = { sellMin: 100, sellMinDate: '2026-12-31T10:00:00Z', buyMax: 50, buyMaxDate: '2026-12-31T12:00:00Z' };
  const live = { sellMin: 110, sellMinDate: '2026-12-31T11:00:00Z', buyMax: 60, buyMaxDate: '2026-12-31T11:00:00Z' };
  const m = mergeQuotes(rest, live);
  assert.deepEqual([m.sellMin, m.sellMinLive, m.buyMax, m.buyMaxLive], [110, true, 50, false]);
  assert.equal(mergeQuotes(rest, null), rest);
  assert.equal(mergeQuotes(undefined, live).buyMax, 60);
});
