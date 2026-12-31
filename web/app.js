/* Ícones Tabler 3.50.0 (MIT), traço, embutidos: só os que a página usa */
const ICO = {"alert-triangle":"<path d=\"M12 9v4\"/><path d=\"M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0\"/><path d=\"M12 16h.01\"/>",
  "antenna-bars-5":"<path d=\"M6 18l0 -3\"/><path d=\"M10 18l0 -6\"/><path d=\"M14 18l0 -9\"/><path d=\"M18 18l0 -12\"/>",
  "antenna-bars-off":"<path d=\"M6 18v-3\"/><path d=\"M10 18v-6\"/><path d=\"M14 18v-4\"/><path d=\"M14 10v-1\"/><path d=\"M18 14v-8\"/><path d=\"M3 3l18 18\"/>",
  "building":"<path d=\"M3 21l18 0\"/><path d=\"M9 8l1 0\"/><path d=\"M9 12l1 0\"/><path d=\"M9 16l1 0\"/><path d=\"M14 8l1 0\"/><path d=\"M14 12l1 0\"/><path d=\"M14 16l1 0\"/><path d=\"M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16\"/>",
  "chart-dots":"<path d=\"M3 3v18h18\"/><path d=\"M7 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M17 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M12 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M10.16 10.62l2.34 2.88\"/><path d=\"M15.088 13.328l2.837 -4.586\"/>",
  "circle-check":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\"/><path d=\"M9 12l2 2l4 -4\"/>",
  "circle-x":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\"/><path d=\"M10 10l4 4m0 -4l-4 4\"/>",
  "coin":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\"/><path d=\"M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1\"/><path d=\"M12 7v10\"/>",
  "filter-off":"<path d=\"M8 4h12v2.172a2 2 0 0 1 -.586 1.414l-3.914 3.914m-.5 3.5v4l-6 2v-8.5l-4.48 -4.928a2 2 0 0 1 -.52 -1.345v-2.227\"/><path d=\"M3 3l18 18\"/>",
  "hand-finger":"<path d=\"M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5\"/><path d=\"M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5\"/><path d=\"M14 10.5a1.5 1.5 0 0 1 3 0v1.5\"/><path d=\"M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47\"/>",
  "info-circle":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 9h.01\"/><path d=\"M11 12h1v4h1\"/>",
  "loader-2":"<path d=\"M12 3a9 9 0 1 0 9 9\"/>",
  "package":"<path d=\"M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5\"/><path d=\"M12 12l8 -4.5\"/><path d=\"M12 12l0 9\"/><path d=\"M12 12l-8 -4.5\"/><path d=\"M16 5.25l-8 4.5\"/>",
  "search":"<path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\"/><path d=\"M21 21l-6 -6\"/>",
  "search-off":"<path d=\"M5.039 5.062a7 7 0 0 0 9.91 9.89m1.584 -2.434a7 7 0 0 0 -9.038 -9.057\"/><path d=\"M3 3l18 18\"/>",
  "trending-up":"<path d=\"M3 17l6 -6l4 4l8 -8\"/><path d=\"M14 7l7 0l0 7\"/>",
  "world-search":"<path d=\"M21 12a9 9 0 1 0 -9 9\"/><path d=\"M3.6 9h16.8\"/><path d=\"M3.6 15h7.9\"/><path d=\"M11.5 3a17 17 0 0 0 0 18\"/><path d=\"M12.5 3a16.984 16.984 0 0 1 2.574 8.62\"/><path d=\"M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\"/><path d=\"M20.2 20.2l1.8 1.8\"/>"};
function ico(n, extra) { return '<svg class="icone' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICO[n] || '') + '</svg>'; }

const CITIES = ['Caerleon', 'Bridgewatch', 'Fort Sterling', 'Lymhurst', 'Martlock', 'Thetford', 'Brecilien'];
const SELL_ONLY_LOCATIONS = ['Black Market'];
const CATEGORY_ORDER = ['resources','food','weapons','armor','artifacts','bagcape','journals','furniture','other'];
const PERIODS = [1, 7, 30];
const VISTAS = ['explorador', 'item', 'craft', 'ilhas'];

const CAT_LABELS = {
  pt: { resources: 'Recursos', food: 'Comida e poções', weapons: 'Armas e ferramentas',
    armor: 'Armaduras', artifacts: 'Artefatos', bagcape: 'Bolsas e capas',
    journals: 'Diários de trabalhador', furniture: 'Móveis e troféus', other: 'Outros' },
  en: { resources: 'Resources', food: 'Food and potions', weapons: 'Weapons and tools',
    armor: 'Armor', artifacts: 'Artifacts', bagcape: 'Bags and capes',
    journals: 'Laborer journals', furniture: 'Furniture and trophies', other: 'Other' }
};

const QUALITY_LABELS = {
  pt: { 1: 'Normal', 2: 'Bom', 3: 'Excepcional', 4: 'Excelente', 5: 'Obra-prima' },
  en: { 1: 'Normal', 2: 'Good', 3: 'Outstanding', 4: 'Excellent', 5: 'Masterpiece' }
};

// Refining and gear crafting bonuses per royal city (+15% specialty bonus,
// confirmed by multiple independent sources). Note: the bonus city for
// refining a resource does NOT match the resource that naturally spawns
// around that city; this cross-wiring is intentional game design, forcing
// resources to be transported between cities.
const CITY_BONUSES = [
  { city: 'Fort Sterling', refine: { en: 'Wood → Planks', pt: 'Madeira → Tábuas' }, gear: { en: 'Hammer, Spear, Holy Staff, Plate Helmet, Cloth Armor', pt: 'Martelo, Lança, Cajado Sagrado, Elmo de Placas, Armadura de Tecido' } },
  { city: 'Lymhurst', refine: { en: 'Fiber → Cloth', pt: 'Fibra → Tecido' }, gear: { en: 'Sword, Bow, Arcane Staff, Leather Helmet, Leather Shoes', pt: 'Espada, Arco, Cajado Arcano, Capuz de Couro, Sapatos de Couro' } },
  { city: 'Bridgewatch', refine: { en: 'Rock → Stone Blocks', pt: 'Pedra → Blocos de Pedra' }, gear: { en: 'Crossbow, Dagger, Cursed Staff, Plate Armor, Cloth Shoes', pt: 'Besta, Adaga, Cajado Amaldiçoado, Armadura de Placas, Sandálias de Tecido' } },
  { city: 'Martlock', refine: { en: 'Hide → Leather', pt: 'Couro cru → Couro' }, gear: { en: 'Axe, Quarterstaff, Frost Staff, Plate Boots, all Off-hands', pt: 'Machado, Bo, Cajado de Gelo, Botas de Placas, todos os Off-hands' } },
  { city: 'Thetford', refine: { en: 'Ore → Metal Bars', pt: 'Minério → Barras de Metal' }, gear: { en: 'Mace, Nature Staff, Fire Staff, Leather Armor, Cloth Helmet', pt: 'Maça, Cajado da Natureza, Cajado de Fogo, Armadura de Couro, Capuz de Tecido' } },
  { city: 'Caerleon', refine: { en: 'No single specialty (central trade hub)', pt: 'Sem especialidade única (centro comercial)' }, gear: { en: 'Gathering gear, tools, food, war gloves', pt: 'Equipamento de coleta, ferramentas, comida, luvas de guerra' } },
  { city: 'Brecilien', refine: { en: 'Refines everything, no single specialty', pt: 'Refina tudo, sem especialidade única' }, gear: { en: 'Capes, Bags, Potions', pt: 'Capas, Bolsas, Poções' } }
];

// Island farming/animal husbandry bonuses (+10% yield), introduced in the
// Wild Blood update. Each city gets a bonus crop, herb and farm animal, plus
// one extra bonus in one of those categories (which is why some cells list
// two items). Caerleon gets 3 herbs instead (no crop/animal bonus), and
// Brecilien gets all crops instead of a single one. NONE marks "no bonus".
const NONE = { key: 'none' };
const FARM_BONUSES = [
  { city: 'Lymhurst', crop: 'Carrot, Pumpkin', herb: 'Crenellated Burdock', animal: { en: 'Goose (meat & eggs)', pt: 'Ganso (carne e ovos)' } },
  { city: 'Bridgewatch', crop: 'Bean, Corn', herb: 'Dragon Teasel', animal: { en: 'Goat (meat & milk)', pt: 'Cabra (carne e leite)' } },
  { city: 'Martlock', crop: 'Wheat, Potato', herb: 'Elusive Foxglove', animal: { en: 'Cow (meat & milk)', pt: 'Vaca (carne e leite)' } },
  { city: 'Thetford', crop: 'Cabbage', herb: 'Arcane Agaric, Firetouched Mullein', animal: { en: 'Pork (meat)', pt: 'Porco (carne)' } },
  { city: 'Fort Sterling', crop: 'Turnip', herb: 'Ghoul Yarrow', animal: { en: 'Chicken (meat & eggs), Sheep (meat & milk)', pt: 'Galinha (carne e ovos), Ovelha (carne e leite)' } },
  { city: 'Caerleon', crop: NONE, herb: 'Brightleaf Comfrey, Dragon Teasel, Firetouched Mullein', animal: NONE },
  { city: 'Brecilien', crop: { key: 'allCrops' }, herb: NONE, animal: NONE }
];

// Island upgrade costs: Personal (first island discount + regular) and
// Guild, pulled from a community-maintained cost table (albiononlinegrind.com),
// current as of the site's last update. Prices are set by the game and can
// change with balance patches, so treat as a reference, not gospel.
const ISLAND_COSTS = {
  firstPersonal: [
    [1, 20000, 20000], [2, 500000, 520000], [3, 1125000, 1654000],
    [4, 1312500, 2957500], [5, 1500000, 4457500], [6, 2000000, 6457500]
  ],
  personal: [
    [1, 1000000, 1000000], [2, 2500000, 3500000], [3, 4000000, 7500000],
    [4, 5000000, 12500000], [5, 6000000, 18500000], [6, 8000000, 26500000]
  ],
  guild: [
    [1, 5000000, 5000000], [2, 3750000, 8750000], [3, 4000000, 12750000],
    [4, 5000000, 17750000], [5, 6000000, 23750000], [6, 8000000, 31750000]
  ]
};

/* ---------- Preferências do projeto (idioma e servidor) ---------- */
const CHAVE_PREFS = 'amt:preferencias';
function lerPrefs() {
  try { return JSON.parse(localStorage.getItem(CHAVE_PREFS) || '{}'); } catch (e) { return {}; }
}
function gravarPrefs() {
  try { localStorage.setItem(CHAVE_PREFS, JSON.stringify({ lang: lang, region: region })); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
}
const prefsSalvas = lerPrefs();
let lang = (prefsSalvas.lang === 'en' || prefsSalvas.lang === 'pt') ? prefsSalvas.lang : 'pt';
let region = ['west', 'europe', 'east'].includes(prefsSalvas.region) ? prefsSalvas.region : 'west';

let CRAFT_GROUPS_DATA = [];
let craftFamiliesFailed = false;
let pickerLevel = 'group'; // 'group' | 'variant'
let selectedGroup = null;
let selectedFamily = null;
let lastAllOpportunities = [];
let lastFoundCity = '';
let ultimaResposta = {};
let lastCategoryCounts = null;
let searchDebounce = null;
let selectedItem = null;
let historyPeriod = 7;
let buscando = false;
let vistaAtual = null;

/* ---------- Utilitários ---------- */
function t(key, vars) {
  let s = (I18N[lang][key] !== undefined) ? I18N[lang][key] : key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
function textOf(v) {
  if (typeof v === 'string') return v;
  if (v && v.key) return t(v.key);
  return v[lang];
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}
function locale() { return lang === 'pt' ? 'pt-BR' : 'en-US'; }
function fmt(n) { return Number(n).toLocaleString(locale()); }
function fmtPct(n) { return Number(n).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%'; }

function itemIconUrl(id, quality, size) {
  return 'https://render.albiononline.com/v1/item/' + encodeURIComponent(id) + '.png?size=' + (size || 64) + '&quality=' + (quality || 1);
}
function imgItem(id, quality, classe, size) {
  return '<img class="' + classe + '" src="' + itemIconUrl(id, quality, size) + '" loading="lazy" onerror="this.style.visibility=\'hidden\'" alt="">';
}

function dataHora(iso) {
  return new Date(iso).toLocaleString(locale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Sao_Paulo' }) + ' (UTC-3)';
}
/* Idade do preço: "há 25 min", com cor que piora com o tempo e a hora exata ao passar o mouse */
const HORA = 3600 * 1000;
function idadeHtml(iso, aoVivo) {
  const ms = Date.now() - Date.parse(iso);
  if (!iso || isNaN(ms)) return '';
  const minutos = Math.max(0, Math.round(ms / 60000));
  const texto = minutos < 60 ? t('ageMin', { n: minutos }) : t('ageHour', { n: Math.round(minutos / 60) });
  const nivel = ms < 3 * HORA ? 'nova' : (ms < 12 * HORA ? 'media' : 'velha');
  return '<span class="amt-data" data-idade="' + nivel + '" title="' + esc(dataHora(iso)) + '">' + (aoVivo ? ico('antenna-bars-5') + ' ' : '') + esc(texto) + '</span>';
}

function tabelaHtml(headers, rows) {
  let html = '<div class="tabela-envolucro"><table class="tabela"><thead><tr>';
  headers.forEach(function (h) {
    html += '<th' + (h.num ? ' class="numero"' : (h.icon ? ' class="amt-icone-celula"' : '')) + '>' + (h.label ? esc(h.label) : '<span class="sr-only">' + t('colItem') + '</span>') + '</th>';
  });
  html += '</tr></thead><tbody>';
  rows.forEach(function (r) { html += '<tr>' + r + '</tr>'; });
  html += '</tbody></table></div>';
  return html;
}

function esqueletoTabela(colunas, linhas) {
  let html = '<div class="tabela-envolucro" aria-hidden="true"><table class="tabela"><tbody>';
  for (let i = 0; i < linhas; i++) {
    html += '<tr class="amt-esqueleto-linha">';
    for (let c = 0; c < colunas; c++) html += '<td><span class="esqueleto esqueleto-texto" style="width:' + (c === 0 ? 85 : 55) + '%"></span></td>';
    html += '</tr>';
  }
  return html + '</tbody></table></div>';
}

/* Estados: linha simples, alerta (com título e o que fazer) e vazio */
function linhaStatus(nomeIcone, texto, girando) {
  return '<p class="amt-status-linha">' + ico(nomeIcone, girando ? 'girando' : '') + ' ' + esc(texto) + '</p>';
}
function alertaHtml(tipo, titulo, texto) {
  const icones = { erro: 'circle-x', aviso: 'alert-triangle', sucesso: 'circle-check', info: 'info-circle' };
  const papel = tipo === 'erro' ? ' role="alert"' : '';
  return '<div class="aviso"' + (tipo !== 'info' ? ' data-tipo="' + tipo + '"' : '') + papel + '>' + ico(icones[tipo]) +
    '<div><p class="aviso-titulo">' + esc(titulo) + '</p><p>' + esc(texto) + '</p></div></div>';
}
function vazioHtml(nomeIcone, titulo, texto) {
  return '<div class="vazio">' + ico(nomeIcone) + '<strong>' + esc(titulo) + '</strong><span class="pequeno">' + esc(texto) + '</span></div>';
}

/* ---------- Navegação entre as vistas (#explorador, #item...) ---------- */
function mostrarVista() {
  let v = location.hash.slice(1);
  if (!VISTAS.includes(v)) v = vistaAtual || 'explorador';
  vistaAtual = v;
  document.querySelectorAll('.amt-vista').forEach(function (s) { s.hidden = s.dataset.vista !== v; });
  document.querySelectorAll('#navPrincipal .aba').forEach(function (a) {
    if (a.dataset.vista === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const nomes = { explorador: 'marketExplorer', item: 'itemSearch', craft: 'craftingGuide', ilhas: 'islandsTab' };
  document.title = t(nomes[v]) + ' · Albion Market Tool';
  if (v === 'craft') renderCraftGuide();
  if (v === 'ilhas') renderIslandsGuide();
}
window.addEventListener('hashchange', function () { mostrarVista(); window.scrollTo(0, 0); });

document.getElementById('pularConteudo').addEventListener('click', function (e) {
  e.preventDefault();
  document.getElementById('conteudo').focus();
});

/* Atalho "/" para a busca de item */
document.addEventListener('keydown', function (e) {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const alvo = e.target;
  if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.tagName === 'SELECT' || alvo.isContentEditable)) return;
  e.preventDefault();
  if (vistaAtual !== 'item') location.hash = 'item';
  setTimeout(function () { document.getElementById('searchInput').focus(); }, 0);
});

/* ---------- Idioma ---------- */
function applyLanguage() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  /* A tela de Aparência do Open Design segue o idioma do <html> */
  const telaInicio = document.querySelector('[data-od-tela="cfg-inicio"]');
  if (telaInicio) telaInicio.setAttribute('data-od-titulo', t('settingsTab'));
  const telaAparencia = document.querySelector('[data-od-tela="cfg-aparencia"]');
  if (telaAparencia) telaAparencia.setAttribute('data-od-titulo', lang === 'pt' ? 'Aparência' : 'Appearance');
  if (window.OpenDesign && OpenDesign.montarAparencia) OpenDesign.montarAparencia(true);
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  /* O título do menu é o da tela aberta (Configurações ou Aparência), já no idioma novo */
  const tituloMenu = document.querySelector('[data-od-titulo-tela]');
  const telaAberta = tituloMenu && (tituloMenu.closest('[data-od-telas]') || document).querySelector('[data-od-tela]:not([hidden])');
  if (tituloMenu && telaAberta) tituloMenu.textContent = telaAberta.getAttribute('data-od-titulo');
  const searchInput = document.getElementById('searchInput');
  searchInput.placeholder = t('searchPlaceholder');
  searchInput.setAttribute('aria-label', t('searchLabel'));
  document.getElementById('navPrincipal').setAttribute('aria-label', lang === 'pt' ? 'Principal' : 'Main');
  document.getElementById('craftBreadcrumb').setAttribute('aria-label', lang === 'pt' ? 'Você está em' : 'You are here');
  atualizarServidor();
  buildSellCityCheckboxes();
  if (lastCategoryCounts) buildCategoryCheckboxes(lastCategoryCounts);
  if (lastAllOpportunities.length) mostrarOportunidades();
  if (!selectedItem) renderItemVazio(); else renderItemSearchResult();
  if (vistaAtual) mostrarVista();
  pollNatsStatus();
  mostrarVersao();
}

function atualizarServidor() {
  document.getElementById('servidorNome').textContent = t('region_' + region);
  document.getElementById('servidorAtual').title = t('serverLabel', { r: t('region_' + region) });
  document.querySelectorAll('input[name="regiao"]').forEach(function (r) { r.checked = r.value === region; });
  document.querySelectorAll('input[name="idioma"]').forEach(function (r) { r.checked = r.value === lang; });
}

document.querySelectorAll('input[name="idioma"]').forEach(function (r) {
  r.addEventListener('change', function () { lang = this.value; gravarPrefs(); applyLanguage(); });
});
document.querySelectorAll('input[name="regiao"]').forEach(function (r) {
  r.addEventListener('change', function () {
    region = this.value; gravarPrefs(); atualizarServidor();
    connectToBackend();
    pollNatsStatus();
    if (selectedItem) renderItemSearchResult();
  });
});

/* ---------- Filtros do explorador ---------- */
function buildSellCityCheckboxes() {
  const box = document.getElementById('sellCitiesBox');
  const buyCity = document.getElementById('cidadeCompra').value;
  const anteriores = Array.from(box.querySelectorAll('input[data-city]')).reduce(function (m, cb) { m[cb.dataset.city] = cb.checked; return m; }, {});
  box.innerHTML = '<label class="escolha amt-todas"><input type="checkbox" id="sellAll"> <span>' + esc(t('selectAll')) + '</span></label><div class="amt-separador"></div>';
  CITIES.concat(SELL_ONLY_LOCATIONS).forEach(function (city) {
    if (city === buyCity) return;
    const checked = (city in anteriores) ? anteriores[city] : true;
    const row = document.createElement('label');
    row.className = 'escolha';
    row.innerHTML = '<input type="checkbox" data-city="' + esc(city) + '"' + (checked ? ' checked' : '') + '> <span>' + esc(city) + '</span>';
    box.appendChild(row);
  });
  const sellAll = document.getElementById('sellAll');
  function sincronizarTodas() {
    sellAll.checked = Array.from(box.querySelectorAll('input[data-city]')).every(function (c) { return c.checked; });
  }
  sincronizarTodas();
  sellAll.addEventListener('change', function () {
    const checked = this.checked;
    box.querySelectorAll('input[data-city]').forEach(function (cb) { cb.checked = checked; });
  });
  box.querySelectorAll('input[data-city]').forEach(function (cb) { cb.addEventListener('change', sincronizarTodas); });
}

document.getElementById('cidadeCompra').addEventListener('change', buildSellCityCheckboxes);

function getSelectedSellCities() {
  return Array.from(document.querySelectorAll('#sellCitiesBox input[data-city]:checked')).map(function (cb) { return cb.dataset.city; });
}

function buildCategoryCheckboxes(counts) {
  const box = document.getElementById('categoryBox');
  const previouslyChecked = Array.from(box.querySelectorAll('input[data-cat]:checked')).map(function (cb) { return cb.dataset.cat; });
  const firstRun = !box.querySelector('input[data-cat]');

  box.innerHTML = '<label class="escolha amt-todas"><input type="checkbox" id="catAll" checked> <span>' + esc(t('selectAll')) + '</span></label><div class="amt-separador"></div>';
  CATEGORY_ORDER.forEach(function (cat) {
    if (!counts[cat]) return;
    const row = document.createElement('label');
    row.className = 'escolha';
    const checked = firstRun || previouslyChecked.includes(cat);
    row.innerHTML = '<input type="checkbox" data-cat="' + cat + '"' + (checked ? ' checked' : '') + '> <span>' + esc(CAT_LABELS[lang][cat]) + '</span><span class="amt-contagem">' + fmt(counts[cat]) + '</span>';
    box.appendChild(row);
  });

  const catAll = document.getElementById('catAll');
  function sincronizarTodas() {
    catAll.checked = Array.from(box.querySelectorAll('input[data-cat]')).every(function (c) { return c.checked; });
  }
  sincronizarTodas();
  catAll.addEventListener('change', function () {
    const checked = this.checked;
    box.querySelectorAll('input[data-cat]').forEach(function (cb) { cb.checked = checked; });
  });
  box.querySelectorAll('input[data-cat]').forEach(function (cb) { cb.addEventListener('change', sincronizarTodas); });
}

function getSelectedCategories() {
  return Array.from(document.querySelectorAll('#categoryBox input[data-cat]:checked')).map(function (cb) { return cb.dataset.cat; });
}

function sortMode() {
  const marcado = document.querySelector('input[name="ordenarPor"]:checked');
  return marcado ? marcado.value : 'profit';
}
document.querySelectorAll('input[name="ordenarPor"]').forEach(function (r) {
  r.addEventListener('change', function () { if (lastAllOpportunities.length) mostrarOportunidades(); });
});

/* ---------- Backend ---------- */
async function pollNatsStatus() {
  const el = document.getElementById('natsIndicator');
  try {
    const res = await fetch('/api/nats-status');
    const data = await res.json();
    const r = data.regions && data.regions[region];
    if (!r) { el.innerHTML = ''; el.removeAttribute('data-cor'); return; }
    if (r.connected) {
      el.dataset.cor = 'sucesso';
      el.innerHTML = ico('antenna-bars-5') + ' ' + esc(t('natsConnected', { n: fmt(r.orderCount) }));
    } else {
      el.removeAttribute('data-cor');
      el.innerHTML = ico('antenna-bars-off') + ' ' + esc(t('natsDisconnected'));
    }
  } catch (e) {
    el.innerHTML = ''; el.removeAttribute('data-cor');
  }
}

let conexaoId = 0;
async function mostrarVersao() {
  try {
    const data = await (await fetch('/api/health')).json();
    document.getElementById('versao').textContent = t('version', { v: data.version });
  } catch (e) { /* sem backend não há versão para mostrar */ }
}

async function connectToBackend() {
  const meuId = ++conexaoId;
  const statusEl = document.getElementById('status');
  const resultsEl = document.getElementById('results');
  statusEl.innerHTML = linhaStatus('loader-2', t('connecting'), true);
  for (let attempt = 0; attempt < 30; attempt++) {
    if (meuId !== conexaoId) return;
    try {
      const res = await fetch('/api/categories');
      if (res.status === 503) {
        statusEl.innerHTML = alertaHtml('info', t('catalogLoadingTitle'), t('catalogLoading'));
        await new Promise(function (r) { setTimeout(r, 3000); });
        continue;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if (meuId !== conexaoId) return;
      lastCategoryCounts = data.counts;
      buildCategoryCheckboxes(data.counts);
      statusEl.innerHTML = linhaStatus('circle-check', t('ready', { n: fmt(data.counts.all) }));
      if (!lastAllOpportunities.length && !buscando) resultsEl.innerHTML = vazioHtml('world-search', t('readyEmptyTitle'), t('readyEmpty'));
      return;
    } catch (e) {
      statusEl.innerHTML = alertaHtml('erro', t('backendErrorTitle'), t('backendError'));
      await new Promise(function (r) { setTimeout(r, 3000); });
    }
  }
}

/* ---------- Explorador: tabela de oportunidades ---------- */
function renderTable(opps) {
  const rows = opps.map(function (o) {
    const nameBase = lang === 'pt' ? o.pt : o.en;
    const qualLabel = o.quality > 1 ? '<span class="amt-qualidade">' + esc(QUALITY_LABELS[lang][o.quality]) + '</span>' : '';
    const volCell = o.volume24h
      ? fmt(o.volume24h.qty) + '<span class="amt-data">' + esc(t('avgShort', { v: fmt(o.volume24h.avgPrice) })) + '</span>'
      : '<span class="amt-vazio-celula">' + esc(t('noVolume')) + '</span>';
    return '<td class="amt-icone-celula">' + imgItem(o.id, o.quality, 'amt-icone-item') + '</td>' +
      '<td><span class="amt-nome-item">' + esc(nameBase) + '</span>' + qualLabel + '</td>' +
      '<td class="numero">' + fmt(o.buyCost) + idadeHtml(o.buyCostDate, o.buyLive) + '</td>' +
      '<td>' + esc(o.destCity) + '</td>' +
      '<td class="numero">' + fmt(o.sellPrice) + idadeHtml(o.sellPriceDate, o.sellLive) + '</td>' +
      '<td class="numero"><span class="amt-lucro">+' + fmt(o.profit) + '</span></td>' +
      '<td class="numero"><span class="amt-lucro">' + fmtPct(o.pct) + '</span></td>' +
      '<td class="numero">' + volCell + '</td>';
  });
  document.getElementById('results').innerHTML = tabelaHtml([
    { label: '', icon: true }, { label: t('colItem') }, { label: t('colBuy'), num: true }, { label: t('colSellAt') },
    { label: t('colSell'), num: true }, { label: t('colProfit'), num: true }, { label: t('colProfitPct'), num: true },
    { label: t('colVolume'), num: true }
  ], rows);
}

function mostrarOportunidades() {
  const modo = sortMode();
  const opps = lastAllOpportunities.slice().sort(function (a, b) { return modo === 'pct' ? b.pct - a.pct : b.profit - a.profit; }).slice(0, 80);
  document.getElementById('status').innerHTML = linhaStatus('trending-up', t('found', { n: fmt(opps.length), city: lastFoundCity })) +
    (ultimaResposta.failedItems ? alertaHtml('aviso', t('partialTitle'), t('partial', { n: fmt(ultimaResposta.failedItems), total: fmt(ultimaResposta.itemCount) })) : '');
  renderTable(opps);
}

function botaoBuscando(sim) {
  const btn = document.getElementById('goBtn');
  buscando = sim;
  btn.setAttribute('aria-disabled', sim ? 'true' : 'false');
  btn.innerHTML = sim
    ? ico('loader-2', 'girando') + ' <span>' + esc(t('searchingBtn')) + '</span>'
    : ico('search') + ' <span data-i18n="searchOpps">' + esc(t('searchOpps')) + '</span>';
}

document.getElementById('goBtn').addEventListener('click', async function () {
  if (buscando) return;
  const includeEnchanted = document.getElementById('encantados').checked;
  const includeQualities = document.getElementById('qualidades').checked;
  const cidadeCompra = document.getElementById('cidadeCompra').value;
  const sellCities = getSelectedSellCities();
  const categories = getSelectedCategories();
  const statusEl = document.getElementById('status');
  const resultsEl = document.getElementById('results');

  if (sellCities.length === 0) { statusEl.innerHTML = alertaHtml('aviso', t('chooseCitiesTitle'), t('chooseCities')); return; }
  if (categories.length === 0) { statusEl.innerHTML = alertaHtml('aviso', t('chooseCatsTitle'), t('chooseCats')); return; }

  botaoBuscando(true);
  lastAllOpportunities = [];
  statusEl.innerHTML = linhaStatus('loader-2', t('searching'), true);
  resultsEl.setAttribute('aria-busy', 'true');
  resultsEl.innerHTML = esqueletoTabela(8, 8);

  const sellAllChecked = document.getElementById('sellAll').checked;
  const catAllChecked = document.getElementById('catAll').checked;
  const params = new URLSearchParams({
    categories: catAllChecked ? 'ALL' : categories.join(','),
    enchanted: includeEnchanted, qualities: includeQualities,
    buyCity: cidadeCompra, sellCities: sellAllChecked ? 'ALL' : sellCities.join(','),
    region: region, liveNats: document.getElementById('usarNats').checked
  });

  try {
    const res = await fetch('/api/opportunities?' + params.toString());
    const data = await res.json();
    resultsEl.innerHTML = '';
    if (data.status === 'no_items') {
      statusEl.innerHTML = '';
      resultsEl.innerHTML = vazioHtml('filter-off', t('noneForFiltersTitle'), t('noneForFilters'));
    } else if (data.status === 'no_data' || data.status === 'api_unavailable') {
      statusEl.innerHTML = alertaHtml('aviso', t('noDataTitle'), t('noData'));
    } else if (data.status === 'no_opportunities') {
      statusEl.innerHTML = '';
      resultsEl.innerHTML = vazioHtml('search-off', t('noOppTitle'), t('noOpp', { n: fmt(data.dataCount || 0) }));
    } else if (data.status === 'ok') {
      lastAllOpportunities = data.opportunities;
      ultimaResposta = data;
      lastFoundCity = cidadeCompra;
      mostrarOportunidades();
    } else {
      statusEl.innerHTML = alertaHtml('erro', t('errorTitle'), t('errorStatus', { s: data.status }));
    }
  } catch (e) {
    resultsEl.innerHTML = '';
    statusEl.innerHTML = alertaHtml('erro', t('backendErrorTitle'), t('backendError'));
  }
  resultsEl.removeAttribute('aria-busy');
  botaoBuscando(false);
});

/* ---------- Buscar item ---------- */
const searchInput = document.getElementById('searchInput');
const searchDropdown = document.getElementById('searchDropdown');

function renderItemVazio() {
  document.getElementById('searchResultArea').innerHTML = vazioHtml('package', t('searchEmptyTitle'), t('searchEmpty'));
}

searchInput.addEventListener('input', function () {
  clearTimeout(searchDebounce);
  const q = this.value.trim();
  if (q.length < 2) { searchDropdown.hidden = true; return; }
  searchDebounce = setTimeout(async function () {
    try {
      const res = await fetch('/api/search-items?q=' + encodeURIComponent(q));
      const data = await res.json();
      renderSearchDropdown(data.results || []);
    } catch (e) { /* a próxima tecla tenta de novo */ }
  }, 300);
});

searchInput.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowDown') {
    const primeiro = searchDropdown.querySelector('.amt-sugestao');
    if (primeiro && !searchDropdown.hidden) { e.preventDefault(); primeiro.focus(); }
  } else if (e.key === 'Escape') {
    searchDropdown.hidden = true;
  }
});
searchDropdown.addEventListener('keydown', function (e) {
  const itens = Array.from(searchDropdown.querySelectorAll('.amt-sugestao'));
  const i = itens.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' && i < itens.length - 1) { e.preventDefault(); itens[i + 1].focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) itens[i - 1].focus(); else searchInput.focus(); }
  else if (e.key === 'Escape') { searchDropdown.hidden = true; searchInput.focus(); }
});

function tierLabel(it) { return 'T' + it.tier + (it.ench ? '.' + it.ench : ''); }

function renderSearchDropdown(results) {
  if (results.length === 0) {
    searchDropdown.innerHTML = '<p class="amt-sugestoes-vazio">' + esc(t('searchNoResults')) + '</p>';
    searchDropdown.hidden = false;
    return;
  }
  searchDropdown.innerHTML = results.map(function (it) {
    const name = lang === 'pt' ? it.pt : it.en;
    return '<button type="button" class="amt-sugestao" data-id="' + esc(it.id) + '">' + imgItem(it.id, 1, 'amt-icone-pequeno') +
      '<span>' + esc(name) + '</span><span class="etiqueta" data-cor="secundaria">' + tierLabel(it) + '</span></button>';
  }).join('');
  searchDropdown.hidden = false;
  searchDropdown.querySelectorAll('.amt-sugestao').forEach(function (row) {
    row.addEventListener('click', function () { selectItem(this.dataset.id, results); });
  });
}

async function selectItem(id, results) {
  selectedItem = results.find(function (r) { return r.id === id; }) || null;
  searchDropdown.hidden = true;
  searchInput.value = '';
  await renderItemSearchResult();
}

document.getElementById('searchQualities').addEventListener('change', function () { renderItemSearchResult(); });

function itemHeaderHtml() {
  const name = lang === 'pt' ? selectedItem.pt : selectedItem.en;
  return '<div class="amt-item-cabecalho">' + imgItem(selectedItem.id, 1, 'amt-icone-grande', 217) +
    '<div><h2>' + esc(name) + '</h2><div class="linha"><span class="etiqueta" data-cor="secundaria">' + tierLabel(selectedItem) + '</span>' +
    '<span class="pequeno mono texto-2">' + esc(selectedItem.id) + '</span></div></div></div>';
}

async function renderItemSearchResult() {
  if (!selectedItem) return;
  const area = document.getElementById('searchResultArea');
  const includeQualities = document.getElementById('searchQualities').checked;

  area.setAttribute('aria-busy', 'true');
  area.innerHTML = itemHeaderHtml() + '<h2>' + esc(t('priceTitle')) + '</h2>' + esqueletoTabela(4, 6);

  const params = new URLSearchParams({ id: selectedItem.id, region: region, qualities: includeQualities });
  try {
    const res = await fetch('/api/item-prices?' + params.toString());
    const data = await res.json();
    let priceHtml;
    const prices = data.prices || [];
    if (data.status === 'api_unavailable') {
      priceHtml = alertaHtml('aviso', t('noDataTitle'), t('noData'));
    } else if (!prices.length) {
      priceHtml = vazioHtml('coin', t('priceNoData'), t('priceNoDataHint'));
    } else {
      const nd = '<span class="amt-vazio-celula">' + esc(t('notAvailable')) + '</span>';
      const rows = prices
        .sort(function (a, b) { return a.city.localeCompare(b.city) || a.quality - b.quality; })
        .map(function (p) {
          const soCompra = p.city === 'Black Market';
          return '<td>' + esc(p.city) + (soCompra ? ' <span class="etiqueta">' + esc(t('buyOnly')) + '</span>' : '') + '</td>' +
            '<td>' + esc(QUALITY_LABELS[lang][p.quality]) + '</td>' +
            '<td class="numero">' + (p.sellMin && !soCompra ? fmt(p.sellMin) + idadeHtml(p.sellMinDate) : nd) + '</td>' +
            '<td class="numero">' + (p.buyMax ? fmt(p.buyMax) + idadeHtml(p.buyMaxDate) : nd) + '</td>';
        });
      priceHtml = tabelaHtml([
        { label: t('priceColCity') }, { label: t('priceColQuality') },
        { label: t('priceColBuy'), num: true }, { label: t('priceColSell'), num: true }
      ], rows);
    }

    const periodos = '<div class="segmentado amt-periodos" role="radiogroup" aria-label="' + esc(t('historyPeriod')) + '">' + PERIODS.map(function (d) {
      return '<label><input type="radio" name="periodo" value="' + d + '"' + (d === historyPeriod ? ' checked' : '') + '><span>' + esc(t('day' + d)) + '</span></label>';
    }).join('') + '</div>';

    area.innerHTML = itemHeaderHtml() + '<h2>' + esc(t('priceTitle')) + '</h2>' + priceHtml +
      '<h2>' + esc(t('historyTitle')) + '</h2>' + periodos + '<div id="historyArea"></div>';

    area.querySelectorAll('input[name="periodo"]').forEach(function (r) {
      r.addEventListener('change', function () { historyPeriod = parseInt(this.value, 10); loadHistory(); });
    });
    loadHistory();
  } catch (e) {
    area.innerHTML = itemHeaderHtml() + alertaHtml('erro', t('backendErrorTitle'), t('backendError'));
  }
  area.removeAttribute('aria-busy');
}

async function loadHistory() {
  const historyArea = document.getElementById('historyArea');
  if (!historyArea || !selectedItem) return;
  historyArea.setAttribute('aria-busy', 'true');
  historyArea.innerHTML = esqueletoTabela(3, 4);

  const params = new URLSearchParams({ id: selectedItem.id, region: region, days: historyPeriod });
  try {
    const res = await fetch('/api/item-history?' + params.toString());
    const data = await res.json();
    if (data.status === 'error') {
      historyArea.innerHTML = alertaHtml('aviso', t('noDataTitle'), t('noData'));
    } else if (!data.cities.length) {
      historyArea.innerHTML = vazioHtml('chart-dots', t('historyNoDataTitle'), t('historyNoData'));
    } else {
      historyArea.innerHTML = tabelaHtml([
        { label: t('historyColCity') }, { label: t('historyColSold'), num: true }, { label: t('historyColAvg'), num: true }
      ], data.cities.map(function (c) {
        return '<td>' + esc(c.city) + '</td><td class="numero">' + fmt(c.qty) + '</td><td class="numero">' + fmt(c.avgPrice) + '</td>';
      }));
    }
  } catch (e) {
    historyArea.innerHTML = alertaHtml('erro', t('backendErrorTitle'), t('backendError'));
  }
  historyArea.removeAttribute('aria-busy');
}

document.addEventListener('click', function (e) {
  if (!searchDropdown.contains(e.target) && e.target !== searchInput) searchDropdown.hidden = true;
});

/* ---------- Craft ---------- */
async function loadCraftFamilies() {
  try {
    const res = await fetch('/api/craft-families');
    const data = await res.json();
    CRAFT_GROUPS_DATA = data.groups || [];
    craftFamiliesFailed = false;
  } catch (e) { CRAFT_GROUPS_DATA = []; craftFamiliesFailed = true; }
}

function renderCraftBreadcrumb() {
  const el = document.getElementById('craftBreadcrumb');
  if (pickerLevel === 'group') {
    el.innerHTML = '<ol><li><span aria-current="page">' + esc(t('craftAllGroups')) + '</span></li></ol>';
    return;
  }
  const group = CRAFT_GROUPS_DATA.find(function (g) { return g.group === selectedGroup; });
  const groupName = group ? group.label[lang] : '';
  el.innerHTML = '<ol><li><a href="#craft" id="breadcrumbBack">' + esc(t('craftAllGroups')) + '</a></li>' +
    '<li><span aria-current="page">' + esc(groupName) + '</span></li></ol>';
  document.getElementById('breadcrumbBack').addEventListener('click', function (e) {
    e.preventDefault();
    pickerLevel = 'group'; selectedGroup = null; selectedFamily = null;
    document.getElementById('craftResultArea').innerHTML = '';
    renderCraftPicker();
  });
}

function escolhaCraftHtml(atributos, iconId, nome, pressionado) {
  return '<button type="button" class="painel painel-interativo amt-escolha-craft" data-od-navega ' + atributos + ' aria-pressed="' + (pressionado ? 'true' : 'false') + '">' +
    imgItem(iconId, 1, 'amt-icone-item') + '<span>' + esc(nome) + '</span></button>';
}

function renderCraftPicker() {
  renderCraftBreadcrumb();
  const grid = document.getElementById('craftPickerGrid');

  if (!CRAFT_GROUPS_DATA.length) {
    grid.innerHTML = '';
    if (craftFamiliesFailed) document.getElementById('craftResultArea').innerHTML = alertaHtml('erro', t('craftLoadError'), t('backendError'));
    return;
  }

  if (pickerLevel === 'group') {
    grid.innerHTML = CRAFT_GROUPS_DATA.map(function (g) {
      return escolhaCraftHtml('data-group="' + esc(g.group) + '"', 'T4_' + g.variants[0].family, g.label[lang], false);
    }).join('');
    grid.querySelectorAll('.amt-escolha-craft').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedGroup = this.dataset.group;
        pickerLevel = 'variant';
        selectedFamily = null;
        document.getElementById('craftResultArea').innerHTML = '';
        renderCraftPicker();
      });
    });
    if (!document.getElementById('craftResultArea').innerHTML) {
      document.getElementById('craftResultArea').innerHTML = '<p class="amt-status-linha">' + ico('hand-finger') + ' ' + esc(t('craftPickHint')) + '</p>';
    }
    return;
  }

  const group = CRAFT_GROUPS_DATA.find(function (g) { return g.group === selectedGroup; });
  if (!group) return;
  grid.innerHTML = group.variants.map(function (v) {
    return escolhaCraftHtml('data-family="' + esc(v.family) + '"', 'T4_' + v.family, v[lang], selectedFamily === v.family);
  }).join('');
  grid.querySelectorAll('.amt-escolha-craft').forEach(function (el) {
    el.addEventListener('click', function () { pickCraftFamily(this.dataset.family); });
  });
}

function pickCraftFamily(family) {
  selectedFamily = family;
  renderCraftPicker();
  const group = CRAFT_GROUPS_DATA.find(function (g) { return g.group === selectedGroup; });
  const variant = group && group.variants.find(function (v) { return v.family === family; });
  if (!variant) return;

  const area = document.getElementById('craftResultArea');
  const tiers = [];
  for (let tt = variant.tierMin; tt <= variant.tierMax; tt++) tiers.push(tt);
  const defaultTier = tiers.includes(4) ? 4 : tiers[0];

  area.innerHTML = '<div class="amt-tier"><label class="rotulo" for="craftTierSelect">' + esc(t('craftTier')) + '</label>' +
    '<select class="selecao" id="craftTierSelect">' + tiers.map(function (tt) { return '<option value="' + tt + '"' + (tt === defaultTier ? ' selected' : '') + '>T' + tt + '</option>'; }).join('') + '</select></div>' +
    '<div id="craftCardArea"></div>';

  document.getElementById('craftTierSelect').addEventListener('change', function () {
    loadCraftInfo(family, parseInt(this.value, 10));
  });
  loadCraftInfo(family, defaultTier);
}

async function loadCraftInfo(family, tier) {
  const cardArea = document.getElementById('craftCardArea');
  cardArea.innerHTML = '<div class="painel amt-receita" aria-hidden="true"><span class="esqueleto esqueleto-texto" style="width: 45%; height: 1.4em"></span><span class="esqueleto esqueleto-texto"></span><span class="esqueleto esqueleto-texto" style="width: 70%"></span></div>';
  try {
    const res = await fetch('/api/craft-info?family=' + encodeURIComponent(family) + '&tier=' + tier);
    const data = await res.json();
    if (data.status !== 'ok') { cardArea.innerHTML = alertaHtml('aviso', t('craftNoDataTitle'), t('craftNoData')); return; }

    const name = lang === 'pt' ? data.pt : data.en;
    const resourceRows = data.resources.map(function (r) {
      const rName = lang === 'pt' ? r.pt : r.en;
      return '<li>' + imgItem(r.id, 1, 'amt-icone-pequeno') + '<strong>' + fmt(r.qty) + '×</strong><span>' + esc(rName) + '</span></li>';
    }).join('');
    const cidade = data.city
      ? '<span class="etiqueta" data-cor="primaria">' + ico('building') + ' ' + esc(t('craftBonusCity', { city: data.city })) + '</span>'
      : '<span class="etiqueta">' + esc(t('craftNoCity')) + '</span>';

    cardArea.innerHTML = '<div class="painel amt-receita">' +
      '<div class="amt-receita-cabecalho">' + imgItem(data.itemId, 1, 'amt-icone-item') +
      '<div><h3>T' + tier + ' ' + esc(name) + '</h3>' + cidade + '</div></div>' +
      '<ul class="amt-recursos">' + resourceRows + '</ul></div>';
  } catch (e) {
    cardArea.innerHTML = alertaHtml('erro', t('backendErrorTitle'), t('backendError'));
  }
}

function renderCraftGuide() {
  const cityRows = CITY_BONUSES.map(function (c) {
    return '<td>' + esc(c.city) + '</td><td>' + esc(c.refine[lang]) + '</td><td>' + esc(c.gear[lang]) + '</td>';
  });
  document.getElementById('craftCityArea').innerHTML = tabelaHtml([
    { label: t('craftColCity') }, { label: t('craftColRefine') + ' (+15%)' }, { label: t('craftColGear') + ' (+15%)' }
  ], cityRows);

  if (CRAFT_GROUPS_DATA.length === 0) {
    document.getElementById('craftPickerGrid').innerHTML = '<span class="esqueleto esqueleto-texto" style="width: 60%" aria-hidden="true"></span>';
    loadCraftFamilies().then(renderCraftPicker);
  } else {
    renderCraftPicker();
    if (selectedFamily) {
      const sel = document.getElementById('craftTierSelect');
      if (sel) loadCraftInfo(selectedFamily, parseInt(sel.value, 10));
    }
  }
}

/* ---------- Ilhas ---------- */
function renderIslandsGuide() {
  const farmRows = FARM_BONUSES.map(function (f) {
    function cel(v) { return v === NONE ? '<td class="amt-vazio-celula">' + esc(t('none')) + '</td>' : '<td>' + esc(textOf(v)) + '</td>'; }
    return '<td>' + esc(f.city) + '</td>' + cel(f.crop) + cel(f.herb) + cel(f.animal);
  });
  document.getElementById('farmCityArea').innerHTML = tabelaHtml([
    { label: t('craftColCity') }, { label: t('farmColCrop') + ' (+10%)' }, { label: t('farmColHerb') + ' (+10%)' }, { label: t('farmColAnimal') + ' (+10%)' }
  ], farmRows);

  function costTable(rows) {
    return tabelaHtml([
      { label: t('islandColTier') }, { label: t('islandColCost'), num: true }, { label: t('islandColTotal'), num: true }
    ], rows.map(function (r) { return '<td>T' + r[0] + '</td><td class="numero">' + fmt(r[1]) + '</td><td class="numero">' + fmt(r[2]) + '</td>'; }));
  }

  document.getElementById('islandCostArea').innerHTML =
    '<div><h3>' + esc(t('islandFirstPersonal')) + '</h3>' + costTable(ISLAND_COSTS.firstPersonal) + '</div>' +
    '<div><h3>' + esc(t('islandRegularPersonal')) + '</h3>' + costTable(ISLAND_COSTS.personal) + '</div>' +
    '<div><h3>' + esc(t('islandGuild')) + '</h3>' + costTable(ISLAND_COSTS.guild) + '</div>';
}

/* ---------- Início ---------- */
(async function init() {
  mostrarVista();
  applyLanguage();
  await connectToBackend();
  mostrarVersao();
  setInterval(pollNatsStatus, 10000);
})();
