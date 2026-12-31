const test = require('node:test');
const assert = require('node:assert/strict');
const { searchItems, parseQuery } = require('../search');

const item = (id, tier, ench, en, pt) => ({ id, tier, ench, en, pt });
const catalog = [
  item('T4_POTION_HEAL', 4, 0, 'Healing Potion', 'Poção de Cura'),
  item('T6_2H_BOW', 6, 0, "Master's Bow", 'Arco do Mestre'),
  item('T6_2H_BOW@2', 6, 2, "Master's Bow", 'Arco do Mestre'),
  item('T4_2H_BOW', 4, 0, "Adept's Bow", 'Arco do Adepto'),
  item('T4_ARTEFACT_2H_BOW_HELL', 4, 0, 'Demonic Grip', 'Punho Demoníaco')
];
const ids = (q) => searchItems(catalog, q).map((i) => i.id);

test('accents do not matter', () => assert.deepEqual(ids('pocao'), ['T4_POTION_HEAL']));
test('words match in any order', () => assert.deepEqual(ids('mestre arco'), ['T6_2H_BOW', 'T6_2H_BOW@2']));
test('names come before internal ids', () => assert.deepEqual(ids('bow'), ['T4_2H_BOW', 'T6_2H_BOW', 'T6_2H_BOW@2', 'T4_ARTEFACT_2H_BOW_HELL']));
test('tier and enchantment narrow the search', () => {
  assert.deepEqual(ids('arco t6'), ['T6_2H_BOW', 'T6_2H_BOW@2']);
  assert.deepEqual(ids('6.2 arco'), ['T6_2H_BOW@2']);
  assert.deepEqual(parseQuery('T5.1'), { text: [], tier: 5, ench: 1 });
});
test('an empty search returns nothing', () => assert.deepEqual(ids('  '), []));
