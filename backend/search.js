// Item name search in Portuguese and English: ignores accents and word order, and
// understands tiers ("t6 arco", "6.2 tabuas").

const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const indexed = new WeakMap(); // catalog item -> its searchable names
function namesOf(item) {
  if (!indexed.has(item)) indexed.set(item, { en: plain(item.en), pt: plain(item.pt), id: item.id.toLowerCase() });
  return indexed.get(item);
}

function parseQuery(query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  let tier = null;
  let ench = null;
  const text = words.filter((w) => {
    const m = w.match(/^t([1-8])(?:\.([0-4]))?$/) || w.match(/^([1-8])\.([0-4])$/);
    if (!m) return true;
    tier = Number(m[1]);
    if (m[2] !== undefined) ench = Number(m[2]);
    return false;
  });
  return { text, tier, ench };
}

function searchItems(catalog, query, limit = 25) {
  const { text, tier, ench } = parseQuery(query);
  if (!text.length && tier === null) return [];
  const phrase = text.join(' ');
  const scored = [];
  for (const it of catalog) {
    if (tier !== null && it.tier !== tier) continue;
    if (ench !== null && it.ench !== ench) continue;
    const n = namesOf(it);
    let score;
    if (n.en.startsWith(phrase) || n.pt.startsWith(phrase)) score = 0;
    else if (n.en.includes(phrase) || n.pt.includes(phrase)) score = 1;
    else if (text.every((w) => n.en.includes(w)) || text.every((w) => n.pt.includes(w))) score = 2;
    else if (n.id.includes(phrase)) score = 3;
    else continue;
    scored.push({ it, score });
  }
  scored.sort((a, b) => a.score - b.score || a.it.ench - b.it.ench || a.it.tier - b.it.tier || a.it.en.localeCompare(b.it.en));
  return scored.slice(0, limit).map((s) => s.it);
}

module.exports = { searchItems, parseQuery };
