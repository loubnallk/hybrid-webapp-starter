const STATE = {
  backend: false, // false = mode JSON/localStorage ; true = API PHP
  page: 1,
  pageSize: 12,
  data: [],
  view: 'cards'
};

const store = {
  favoritesKey: 'edu_favorites',
  clicksKey: 'edu_clicks',
  getFavorites() { return JSON.parse(localStorage.getItem(this.favoritesKey) || '[]'); },
  setFavorites(arr) { localStorage.setItem(this.favoritesKey, JSON.stringify(arr)); },
  isFav(id) { return this.getFavorites().includes(id); },
  toggleFav(id) {
    const favs = this.getFavorites();
    const i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1); else favs.push(id);
    this.setFavorites(favs);
  },
  getClicks() { return JSON.parse(localStorage.getItem(this.clicksKey) || '{}'); },
  incClick(id) {
    const clicks = this.getClicks();
    clicks[id] = (clicks[id] || 0) + 1;
    localStorage.setItem(this.clicksKey, JSON.stringify(clicks));
  },
  clicksOf(id) { return this.getClicks()[id] || 0; }
};

// UI helpers
function badgeForType(t) {
  const map = { pdf: 'danger', video: 'primary', article: 'success', code: 'dark' };
  return map[t] || 'secondary';
}

function resourceCard(r) {
  const fav = store.isFav(r.id) ? 'text-warning' : 'text-muted';
  const clicks = store.clicksOf(r.id) || r.clicks || 0;
  return `
  <div class="col-12 col-md-6 col-lg-4">
    <div class="card h-100 card-resource">
      <div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <span class="badge text-bg-${badgeForType(r.type)} badge-type">${r.type}</span>
          <i class="fav bi bi-star-fill ${fav}" data-id="${r.id}" title="Ajouter aux favoris"></i>
        </div>
        <h6 class="card-title">${r.title}</h6>
        <p class="text-muted small mb-2">${r.category || 'Sans catégorie'}</p>
        <p class="card-text flex-grow-1">${r.description || ''}</p>
        <div class="d-flex justify-content-between align-items-center mt-3">
          <a class="btn btn-sm btn-outline-primary" href="${r.url}" target="_blank" data-id="${r.id}">Ouvrir</a>
          <span class="small text-muted"><i class="bi bi-eye"></i> ${clicks}</span>
        </div>
      </div>
    </div>
  </div>`;
}

function resourceListRow(r) {
  const fav = store.isFav(r.id) ? 'text-warning' : 'text-muted';
  const clicks = store.clicksOf(r.id) || r.clicks || 0;
  return `
  <div class="col-12">
    <div class="border rounded p-3 d-flex justify-content-between align-items-center">
      <div class="d-flex gap-3 align-items-center">
        <span class="badge text-bg-${badgeForType(r.type)}">${r.type}</span>
        <div>
          <div class="fw-semibold">${r.title}</div>
          <div class="small text-muted">${r.category || 'Sans catégorie'} • ${r.description || ''}</div>
        </div>
      </div>
      <div class="d-flex align-items-center gap-3">
        <a class="btn btn-sm btn-outline-primary" href="${r.url}" target="_blank" data-id="${r.id}">Ouvrir</a>
        <i class="fav bi bi-star-fill ${fav}" data-id="${r.id}" title="Ajouter aux favoris"></i>
        <span class="small text-muted"><i class="bi bi-eye"></i> ${clicks}</span>
      </div>
    </div>
  </div>`;
}

// Render
function render(resources) {
  const container = $('#results').empty().removeClass('list-view');
  const view = STATE.view;
  const html = resources.map(r => view === 'list' ? resourceListRow(r) : resourceCard(r)).join('');
  container.html(html);
}

// Load categories into select
function fillCategories(resources) {
  const cats = [...new Set(resources.map(r => r.category).filter(Boolean))].sort();
  const $sel = $('#filter-category').empty().append(`<option value="">Toutes</option>`);
  cats.forEach(c => $sel.append(`<option value="${c}">${c}</option>`));
}

// Fetch
async function loadData() {
  if (STATE.backend) {
    const res = await fetch(`../backend/api.php?action=list`);
    const json = await res.json();
    return json.data || [];
  } else {
    const res = await fetch(`data/resources.json?cache=${Date.now()}`);
    const json = await res.json();
    return json;
  }
}

function applyFilters() {
  const q = $('#search').val().toLowerCase().trim();
  const type = $('#filter-type').val();
  const cat = $('#filter-category').val();
  const sort = $('#sort-by').val();
  let list = [...STATE.data];

  if (q) list = list.filter(r =>
    r.title.toLowerCase().includes(q) ||
    (r.description || '').toLowerCase().includes(q) ||
    (r.category || '').toLowerCase().includes(q) ||
    (r.author || '').toLowerCase().includes(q)
  );
  if (type) list = list.filter(r => r.type === type);
  if (cat) list = list.filter(r => (r.category || '') === cat);

  // augment with local clicks
  list = list.map(r => ({ ...r, clicks: store.clicksOf(r.id) || r.clicks || 0 }));

  // sort
  if (sort === 'title') list.sort((a,b)=> a.title.localeCompare(b.title));
  if (sort === '-clicks') list.sort((a,b)=> (b.clicks||0)-(a.clicks||0));
  if (sort === '-date') list.sort((a,b)=> new Date(b.created_at || 0) - new Date(a.created_at || 0));

  render(list);
}

function refresh() {
  applyFilters();
  $('#backend-badge')
    .removeClass('text-bg-secondary text-bg-success')
    .addClass(STATE.backend ? 'text-bg-success' : 'text-bg-secondary')
    .text(STATE.backend ? 'ON' : 'OFF');
}

// Handlers
$(document).on('click', 'a[target="_blank"]', function(){
  const id = $(this).data('id');
  if (id) store.incClick(id);
  setTimeout(applyFilters, 100);
});

$(document).on('click', '.fav', function(){
  const id = $(this).data('id');
  store.toggleFav(id);
  applyFilters();
});

$('#open-favorites').on('click', function(){
  const favs = store.getFavorites();
  const list = STATE.data.filter(r => favs.includes(r.id));
  const html = list.map(resourceCard).join('');
  $('#favorites-list').html(html);
  const modal = new bootstrap.Modal('#modalFavorites');
  modal.show();
});

$('#toggle-backend').on('click', function(){
  STATE.backend = !STATE.backend;
  init();
});

$('[data-view]').on('click', function(e){
  e.preventDefault();
  STATE.view = $(this).data('view');
  $('a[data-view]').removeClass('active');
  $(this).addClass('active');
  applyFilters();
});

$('#search, #filter-type, #filter-category, #sort-by').on('input change', applyFilters);

// Add / Edit resource 
$('#resource-form').on('submit', async function(e){
  e.preventDefault();
  const payload = {
    id: $('#res-id').val() || `r_${Date.now()}`,
    title: $('#res-title').val(),
    url: $('#res-url').val(),
    type: $('#res-type').val(),
    category: $('#res-category').val(),
    description: $('#res-desc').val(),
    created_at: new Date().toISOString()
  };

  if (STATE.backend) {
    const res = await fetch('../backend/api.php?action=save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!json.ok) alert(json.error || 'Erreur API');
  } else {
    // local: append to data file in memory only
    STATE.data.push(payload);
  }

  $('#modalResource').modal('hide');
  applyFilters();
  this.reset();
});

async function init(){
  try {
    STATE.data = await loadData();
    fillCategories(STATE.data);
    refresh();
  } catch (e) {
    console.error(e);
    $('#results').html(`<div class="alert alert-danger">Impossible de charger les données.</div>`);
  }
}

// icons (Bootstrap Icons CDN)
$('head').append('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">');
$(init);
