// Pure trading math: no I/O, so every rule here is covered by test/trade.test.js.

// Market rules: the seller pays a sales tax (4% with premium, 8% without) on
// every sale, and whoever places an order pays a 2.5% setup fee. Instant
// trades (taking an existing order) never pay the setup fee.
const SALES_TAX = { premium: 0.04, regular: 0.08 };
const SETUP_FEE = 0.025;

const BLACK_MARKET = 'Black Market';

// mode: 'instant' takes the best existing order, 'order' places a new one.
// transportPct is the cost of hauling, as a % of the buy price (risk, mount, helpers).
function netTrade({ buyPrice, sellPrice, premium = true, buyMode = 'instant', sellMode = 'instant', transportPct = 0 }) {
  const buyFee = buyMode === 'order' ? buyPrice * SETUP_FEE : 0;
  const sellFee = sellMode === 'order' ? sellPrice * SETUP_FEE : 0;
  const tax = sellPrice * (premium ? SALES_TAX.premium : SALES_TAX.regular);
  const transport = buyPrice * transportPct / 100;
  const cost = buyPrice + buyFee + transport;
  const profit = sellPrice - tax - sellFee - cost;
  return {
    fees: Math.round(buyFee + sellFee + tax),
    transport: Math.round(transport),
    cost: Math.round(cost),
    profit: Math.round(profit),
    pct: cost > 0 ? profit / cost * 100 : 0
  };
}

function side(quote, name) {
  return quote[name] > 0 ? { price: quote[name], date: quote[name + 'Date'], live: !!quote[name + 'Live'] } : null;
}

// quote: { sellMin, sellMinDate, buyMax, buyMaxDate } for one item+city+quality.
function buyQuote(quote, buyMode) {
  if (!quote) return null;
  return side(quote, buyMode === 'order' ? 'buyMax' : 'sellMin');
}

// The Black Market only has buy orders, so selling there is always instant.
function sellModeFor(city, sellMode) {
  return city === BLACK_MARKET ? 'instant' : sellMode;
}

function sellQuote(quote, city, sellMode) {
  if (!quote) return null;
  return side(quote, sellModeFor(city, sellMode) === 'order' ? 'sellMin' : 'buyMax');
}

// Age in ms of the older of the two prices: a route is only as fresh as its stalest side.
function routeAge(buyDate, sellDate, now = Date.now()) {
  const oldest = Math.min(Date.parse(buyDate), Date.parse(sellDate));
  return Number.isNaN(oldest) ? null : Math.max(0, now - oldest);
}

function evaluateRoute(origin, dest, buyCity, sellCity, options, now) {
  const buy = buyQuote(origin, options.buyMode);
  const sell = sellQuote(dest, sellCity, options.sellMode);
  if (!buy || !sell || buyCity === sellCity) return null;
  const sellMode = sellModeFor(sellCity, options.sellMode);
  return {
    buyCity, destCity: sellCity,
    buyCost: buy.price, buyCostDate: buy.date, buyLive: buy.live,
    sellPrice: sell.price, sellPriceDate: sell.date, sellLive: sell.live, sellMode,
    ageMs: routeAge(buy.date, sell.date, now),
    ...netTrade({ ...options, buyPrice: buy.price, sellPrice: sell.price, sellMode })
  };
}

// Flags prices that are probably bait or a typo. usualSell / usualBuy are the 7 day
// averages at the destination / origin (0 when nothing sold there).
const ODD_FACTOR = 2;
const ODD_FACTOR_UNKNOWN = 5;
function oddPrices({ buyPrice, sellPrice, sellMode, usualSell = 0, usualBuy = 0 }) {
  const reference = usualSell || usualBuy;
  // An instant sale takes a real buy order; a sell order at a price nobody ever paid
  // is only a wish, so without any sales history a huge gap is enough to distrust it.
  const oddSell = reference
    ? sellPrice > reference * ODD_FACTOR && (usualSell > 0 || sellMode === 'order')
    : sellMode === 'order' && sellPrice > buyPrice * ODD_FACTOR_UNKNOWN;
  return { oddSell, oddBuy: usualBuy > 0 && buyPrice * ODD_FACTOR < usualBuy };
}

module.exports = { SALES_TAX, SETUP_FEE, BLACK_MARKET, netTrade, buyQuote, sellQuote, sellModeFor, routeAge, evaluateRoute, oddPrices };
