/**
 * Search Page
 * Item search with debounced input, quality filter, and results table.
 */
(() => {
  let currentSort = { key: 'name', dir: 'asc' };
  let currentPage = 1;
  let currentQuery = '';
  let currentData = [];

  function mount(container) {
    container.innerHTML = `
      <div class="search-header animate-fade-in">
        <h1>🔍 Item Search</h1>
      </div>

      <div class="search-bar animate-fade-in stagger-1">
        <input type="text" class="input input--search" id="search-input" placeholder="Search items by name..." autocomplete="off">
      </div>

      <div class="search-filters animate-fade-in stagger-2" id="quality-filters">
        <button class="filter-chip active" data-quality="ALL">All</button>
        ${AppConfig.QUALITY_ORDER.map((q) =>
          `<button class="filter-chip" data-quality="${q}">${AppConfig.QUALITY_LABELS[q]}</button>`
        ).join('')}
      </div>

      <div id="search-results" class="animate-fade-in stagger-3"></div>
    `;

    const input = document.getElementById('search-input');
    const debouncedSearch = debounce(handleSearch, AppConfig.DEBOUNCE_MS);

    input.addEventListener('input', (e) => {
      currentQuery = e.target.value.trim();
      currentPage = 1;
      debouncedSearch();
    });

    // Quality filter chips
    document.getElementById('quality-filters').addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;

      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      currentPage = 1;
      renderResults();
    });

    input.focus();
  }

  async function handleSearch() {
    if (!currentQuery) {
      document.getElementById('search-results').innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🔍</div>
          <div class="empty-state__title">Start Searching</div>
          <div class="empty-state__desc">Type an item name to search the Auction House database.</div>
        </div>
      `;
      return;
    }

    const resultsEl = document.getElementById('search-results');
    DataTable.skeleton(resultsEl, 8, 4);

    try {
      const data = await Api.items.search(currentQuery, 100);
      currentData = data.items || [];
      renderResults();
    } catch (err) {
      Toast.error(`Search failed: ${err.message}`);
    }
  }

  function renderResults() {
    const resultsEl = document.getElementById('search-results');
    if (!resultsEl) return;

    const activeQuality = document.querySelector('.filter-chip.active')?.dataset.quality || 'ALL';
    let filtered = currentData;

    if (activeQuality !== 'ALL') {
      filtered = currentData.filter((item) => item.quality === activeQuality);
    }

    // Sort
    filtered.sort((a, b) => {
      const aVal = a[currentSort.key] ?? '';
      const bVal = b[currentSort.key] ?? '';
      const cmp = typeof aVal === 'number' ? aVal - bVal : String(aVal).localeCompare(String(bVal));
      return currentSort.dir === 'asc' ? cmp : -cmp;
    });

    const pageSize = AppConfig.DEFAULT_PAGE_SIZE;
    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize);
    const paged = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const columns = [
      {
        key: 'name',
        label: 'Item',
        sortable: true,
        render: (val, row) => `
          <a href="#item/${row.id}" class="flex items-center gap-2" style="text-decoration:none;">
            ${ItemCard.renderIcon(row)}
            <span style="color:var(--quality-${(row.quality || 'common').toLowerCase()}, var(--color-text-primary));">${escapeHtml(val)}</span>
          </a>
        `,
      },
      {
        key: 'quality',
        label: 'Quality',
        sortable: true,
        render: (val) => `<span class="badge" data-quality="${val}">${AppConfig.QUALITY_LABELS[val] || val}</span>`,
      },
      {
        key: 'itemClass',
        label: 'Category',
        sortable: true,
        render: (val) => `<span class="text-muted">${escapeHtml(val || '—')}</span>`,
      },
      {
        key: 'level',
        label: 'Level',
        sortable: true,
        align: 'right',
        render: (val) => val > 0 ? String(val) : '—',
      },
    ];

    DataTable.render(resultsEl, {
      columns,
      data: paged,
      pagination: { page: currentPage, pageSize, total, totalPages },
      sortBy: currentSort.key,
      sortDir: currentSort.dir,
      onSort: (key, dir) => {
        currentSort = { key, dir };
        renderResults();
      },
      onPageChange: (page) => {
        currentPage = page;
        renderResults();
      },
      onRowClick: (row) => {
        AppRouter.navigate(`#item/${row.id}`);
      },
      id: 'search-table',
    });
  }

  AppRouter.register('#search', { mount });
})();
