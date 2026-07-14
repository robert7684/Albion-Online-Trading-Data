/**
 * Market Search Page
 */
(() => {
  let searchTimeout;

  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="store" class="text-gold"></i> Market Search</h1>
        <p class="text-muted">Search items and compare prices across all cities.</p>
      </div>

      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div class="filter-bar">
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Item Name</label>
            <input type="text" id="market-search" class="input" placeholder="e.g., Adept's Bag, T4_BAG" autocomplete="off">
          </div>
          <div class="filter-group" style="max-width: 150px;">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Tier</label>
            <select id="market-tier" class="select">
              <option value="">All Tiers</option>
              ${AppConfig.TIERS.map(t => `<option value="${t.value}">${t.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="search-results"></div>
      </div>

      <div id="item-details-container" class="animate-fade-in stagger-2"></div>
    `;

    document.getElementById('market-search').addEventListener('input', handleSearchInput);
    document.getElementById('market-tier').addEventListener('change', performSearch);
    
    // Initial popular items show
    performSearch();
  }

  function handleSearchInput(e) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      performSearch();
    }, 400);
  }

  async function performSearch() {
    const query = document.getElementById('market-search').value.trim();
    const tier = document.getElementById('market-tier').value;
    const resultsEl = document.getElementById('search-results');
    
    if (!query && !tier) {
      resultsEl.innerHTML = '';
      return;
    }

    try {
      const data = await Api.market.search(query, tier);
      
      if (data.items.length === 0) {
        resultsEl.innerHTML = `<div class="text-muted text-center" style="padding:var(--space-4);">No items found.</div>`;
        return;
      }

      // Show top 10 results
      const list = data.items.slice(0, 10);
      
      let html = `<div style="display:flex; flex-direction:column; gap:var(--space-2); margin-top:var(--space-4);">`;
      list.forEach(item => {
        const isStarred = (window.AppHeader && window.AppHeader.getSettings()?.watchlist || []).includes(item.id);
        const starIcon = isStarred ? 'star-filled' : 'star';
        const starColor = isStarred ? 'var(--color-brand-primary)' : 'var(--color-text-muted)';
        const safeName = item.name.replace(/'/g, "\\'");
        
        html += `
          <div class="flex justify-between items-center" style="padding:var(--space-3); background:var(--color-bg-surface-elevated); border-radius:var(--radius-md); cursor:pointer;" onclick="loadItemDetails('${item.id}', '${safeName}', ${item.tier})">
            <div>
              <div style="font-weight:600; color:var(--tier-${item.tier}); font-size:var(--font-size-lg);">
                <button onclick="toggleWatchlist(event, '${item.id}')" style="background:none; border:none; cursor:pointer; padding:0; margin-right:8px;">
                  <i data-lucide="${starIcon}" style="color:${starColor}; width:16px; height:16px; fill:${isStarred ? 'var(--color-brand-primary)' : 'none'}"></i>
                </button>
                ${item.name}
              </div>
              <div class="text-muted" style="font-size:var(--font-size-sm);">${item.id} &bull; ${item.category}</div>
            </div>
            <button class="btn btn--sm btn--primary"><i data-lucide="chevron-right"></i> View</button>
          </div>
        `;
      });
      html += `</div>`;
      
      resultsEl.innerHTML = html;
      if (window.lucide) lucide.createIcons();
    } catch (err) {
      Toast.error('Search failed');
    }
  }

  window.loadItemDetails = async (itemId, itemName, tier) => {
    const container = document.getElementById('item-details-container');
    container.innerHTML = `
      <div class="card text-center text-muted"><i data-lucide="loader-2" class="spin"></i> Loading prices...</div>
    `;
    if (window.lucide) lucide.createIcons();

    try {
      // For now, load normal enchantment (@0 implied if omitted)
      const data = await Api.market.prices(itemId);
      
      container.innerHTML = `
        <div class="flex justify-between items-center" style="margin-bottom: var(--space-4);">
          <h2 style="color:var(--tier-${tier});">${itemName} Prices</h2>
          <div class="text-muted" style="font-size:var(--font-size-sm);">Quality: 1 (Normal)</div>
        </div>
        ${CityCompare.render(data.prices, itemId)}
      `;
      if (window.lucide) lucide.createIcons();
    } catch (err) {
      console.error('loadItemDetails error:', err);
      container.innerHTML = `<div class="card text-error">Failed to load item prices. ${escapeHtml(err.message)}</div>`;
    }
  };

  window.toggleWatchlist = async (e, itemId) => {
    e.stopPropagation();
    try {
      const settings = window.AppHeader.getSettings();
      let watchlist = settings.watchlist || [];
      
      if (watchlist.includes(itemId)) {
        watchlist = watchlist.filter(id => id !== itemId);
        Toast.info('Removed from watchlist');
      } else {
        watchlist.push(itemId);
        Toast.success('Added to watchlist');
      }
      
      await Api.settings.update({ watchlist });
      window.AppHeader.refresh();
      performSearch(); // Refresh list to update star icon
    } catch (err) {
      Toast.error('Failed to update watchlist');
    }
  };

  AppRouter.register('#market', { mount });
})();

