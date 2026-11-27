// Deal Sift — rendering, search, filters and sorting. Plain script, no modules,
// no network: it reads window.DEALS from data.js and nothing else.

(function () {
  'use strict';

  var CATEGORIES = [
    ['audio', 'Audio'],
    ['home', 'Home'],
    ['toys', 'Toys & LEGO'],
    ['tv', 'TV'],
    ['reading', 'Reading'],
    ['gaming', 'Gaming'],
    ['computing', 'Computing'],
    ['smart-home', 'Smart Home'],
    ['wearables', 'Wearables']
  ];

  var STORES = ['Amazon', 'Walmart', 'Best Buy', 'Target'];

  var VERDICT_LABEL = { 'new-low': 'New low', 'good': 'Good price', 'routine': 'Routine deal' };

  var state = { q: '', category: 'all', store: 'all', minOff: 0, newLowOnly: false, sort: 'discount' };

  var grid = document.getElementById('grid');
  var resultLine = document.getElementById('result-line');
  var searchInput = document.getElementById('search');
  var sortSelect = document.getElementById('sort');
  var minSelect = document.getElementById('min-off');
  var newLowBox = document.getElementById('newlow-only');

  function money(n) {
    return '$' + n.toFixed(2).replace(/\.00$/, '');
  }

  function pctOf(deal) {
    return Math.round((1 - deal.price / deal.usual) * 100);
  }

  function saveOf(deal) {
    return deal.usual - deal.price;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function catLabel(key) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i][0] === key) return CATEGORIES[i][1];
    }
    return key;
  }

  function matches(deal) {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (pctOf(deal) < state.minOff) return false;
    if (state.newLowOnly && deal.verdict !== 'new-low') return false;
    if (state.q) {
      var hay = (deal.name + ' ' + deal.brand + ' ' + deal.store + ' ' + catLabel(deal.category)).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function sorted(list) {
    var arr = list.slice();
    if (state.sort === 'discount') {
      arr.sort(function (a, b) { return pctOf(b) - pctOf(a) || saveOf(b) - saveOf(a); });
    } else if (state.sort === 'saving') {
      arr.sort(function (a, b) { return saveOf(b) - saveOf(a); });
    } else if (state.sort === 'price-asc') {
      arr.sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === 'price-desc') {
      arr.sort(function (a, b) { return b.price - a.price; });
    } else if (state.sort === 'name') {
      arr.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    return arr;
  }

  function cardHtml(deal) {
    var pct = pctOf(deal);
    var also = deal.alsoAt ? '<p class="also">' + esc(deal.alsoAt) + '</p>' : '';
    return '<article class="card" data-id="' + esc(deal.id) + '">' +
      '<div class="card-top"><div class="tags">' +
        '<span class="tag store">' + esc(deal.store) + '</span>' +
        '<span class="tag">' + esc(catLabel(deal.category)) + '</span>' +
      '</div><span class="off-badge">-' + pct + '%</span></div>' +
      '<h3>' + esc(deal.name) + '</h3>' +
      '<div class="price-line"><span class="price-now">' + money(deal.price) + '</span>' +
      '<span class="price-was">' + money(deal.usual) + '</span>' +
      '<span class="price-save">Save ' + money(saveOf(deal)) + '</span></div>' +
      '<span class="verdict ' + esc(deal.verdict) + '">' + esc(VERDICT_LABEL[deal.verdict]) + '</span>' +
      '<p class="verdict-note">' + esc(deal.verdictNote) + '</p>' +
      '<p class="meta">Checked ' + esc(window.CHECKED_DATE) + ' · ' + esc(deal.source) + '</p>' +
      also +
      '<div class="spacer"></div>' +
      '<a class="store-btn" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + ' &rarr;</a>' +
    '</article>';
  }

  function render() {
    var list = sorted(window.DEALS.filter(matches));
    var total = window.DEALS.length;
    if (list.length === 0) {
      grid.innerHTML = '';
      resultLine.innerHTML = '<strong>0 of ' + total + ' deals</strong> match. Try clearing the search or a filter.';
      document.getElementById('empty').hidden = false;
    } else {
      document.getElementById('empty').hidden = true;
      grid.innerHTML = list.map(cardHtml).join('');
      var bits = ['<strong>' + list.length + ' of ' + total + ' deals</strong>'];
      if (state.q) bits.push('matching “' + esc(state.q) + '”');
      if (state.category !== 'all') bits.push('in ' + esc(catLabel(state.category)));
      if (state.store !== 'all') bits.push('at ' + esc(state.store));
      if (state.minOff) bits.push(state.minOff + '% off or more');
      if (state.newLowOnly) bits.push('new lows only');
      resultLine.innerHTML = bits.join(' · ') + '. Prices checked ' + esc(window.CHECKED_DATE) + '.';
    }
    window.__shotReady = true;
  }

  function buildChips(containerId, items, key, allLabel) {
    var box = document.getElementById(containerId);
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'chip';
    all.textContent = allLabel;
    all.setAttribute('aria-pressed', state[key] === 'all' ? 'true' : 'false');
    all.addEventListener('click', function () { state[key] = 'all'; syncChips(); render(); });
    box.appendChild(all);
    items.forEach(function (item) {
      var value = Array.isArray(item) ? item[0] : item;
      var label = Array.isArray(item) ? item[1] : item;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = label;
      btn.setAttribute('aria-pressed', state[key] === value ? 'true' : 'false');
      btn.addEventListener('click', function () { state[key] = value; syncChips(); render(); });
      box.appendChild(btn);
    });
  }

  function syncChips() {
    [['cat-chips', 'category'], ['store-chips', 'store']].forEach(function (pair) {
      var box = document.getElementById(pair[0]);
      var key = pair[1];
      var btns = box.querySelectorAll('.chip');
      btns.forEach(function (btn, i) {
        var value = i === 0 ? 'all' : (key === 'category' ? CATEGORIES[i - 1][0] : STORES[i - 1]);
        btn.setAttribute('aria-pressed', state[key] === value ? 'true' : 'false');
      });
    });
  }

  function renderPicks() {
    var top = sorted(window.DEALS.filter(function (d) { return d.verdict === 'new-low'; })).slice(0, 3);
    var box = document.getElementById('pick-row');
    box.innerHTML = top.map(function (deal, i) {
      return '<a class="pick" href="' + esc(deal.url) + '" target="_blank" rel="noopener">' +
        '<span class="rank">Top pick ' + (i + 1) + '</span>' +
        '<span class="pick-name">' + esc(deal.name) + '</span>' +
        '<span class="pick-price"><strong>' + money(deal.price) + '</strong> was ' + money(deal.usual) +
        ' · <span class="off">-' + pctOf(deal) + '%</span> at ' + esc(deal.store) + '</span></a>';
    }).join('');
  }

  function readQuery() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get('q');
    if (q) state.q = q;
    var cat = params.get('cat');
    if (cat && (cat === 'all' || CATEGORIES.some(function (c) { return c[0] === cat; }))) state.category = cat;
    var store = params.get('store');
    if (store && (store === 'all' || STORES.indexOf(store) !== -1)) state.store = store;
    var min = parseInt(params.get('min') || '', 10);
    if ([20, 30, 40, 50].indexOf(min) !== -1) state.minOff = min;
    if (params.get('newlow') === '1') state.newLowOnly = true;
    var sort = params.get('sort');
    if (['discount', 'saving', 'price-asc', 'price-desc', 'name'].indexOf(sort) !== -1) state.sort = sort;
  }

  function syncControls() {
    searchInput.value = state.q;
    sortSelect.value = state.sort;
    minSelect.value = String(state.minOff);
    newLowBox.checked = state.newLowOnly;
    syncChips();
  }

  searchInput.addEventListener('input', function () { state.q = searchInput.value.trim(); render(); });
  sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; render(); });
  minSelect.addEventListener('change', function () { state.minOff = parseInt(minSelect.value, 10); render(); });
  newLowBox.addEventListener('change', function () { state.newLowOnly = newLowBox.checked; render(); });
  document.getElementById('clear-filters').addEventListener('click', function () {
    state = { q: '', category: 'all', store: 'all', minOff: 0, newLowOnly: false, sort: 'discount' };
    syncControls();
    render();
  });

  readQuery();
  buildChips('cat-chips', CATEGORIES, 'category', 'All categories');
  buildChips('store-chips', STORES, 'store', 'All stores');
  renderPicks();
  syncControls();
  render();
})();
