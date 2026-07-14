/**
 * Black Market Flipper Page
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="skull" class="text-gold"></i> Black Market Flipper</h1>
        <p class="text-muted">Find gear to buy in Royal Cities and sell to the Black Market NPC in Caerleon.</p>
      </div>

      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div class="filter-bar">
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Buy At (Royal City)</label>
            <select id="bm-buy-city" class="select">
              ${AppConfig.CITIES.filter(c => c.id !== 'Black Market' && c.id !== 'Brecilien').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; align-items:center; padding: 0 var(--space-2); margin-top:20px;">
            <i data-lucide="arrow-right" class="text-error"></i>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Sell At (Black Market)</label>
            <input type="text" class="input" value="Caerleon Black Market" disabled>
          </div>
          <div class="filter-group" style="max-width: 120px;">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Tax Rate (%)</label>
            <input type="number" id="bm-tax" class="input" value="6.5" step="0.5">
          </div>
          <button id="bm-search-btn" class="btn btn--primary" style="margin-bottom: 2px;">
            <i data-lucide="search"></i> Find Profit
          </button>
        </div>
      </div>

      <div id="bm-results" class="animate-fade-in stagger-2"></div>
    `;

    document.getElementById('bm-search-btn').addEventListener('click', findProfits);
  }

  async function findProfits() {
    const buyCity = document.getElementById('bm-buy-city').value;
    const taxRate = parseFloat(document.getElementById('bm-tax').value) / 100 || 0.065;
    
    const resultsEl = document.getElementById('bm-results');
    DataTable.skeleton(resultsEl, 8, 7);

    try {
      const params = new URLSearchParams({ buyCity, taxRate });
      const data = await Api.fetch(`/api/blackmarket/find?${params.toString()}`);
      
      const columns = [
        { key: 'item_name', label: 'Gear', sortable: true, render: (v, row) => `<span style="font-weight:600; color:var(--tier-${row.tier});">${v}</span>` },
        { key: 'buy_price', label: 'Buy Price', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'sell_price', label: 'BM Buy Order', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'tax', label: 'Est. Tax', align: 'right', render: (v) => `<span class="text-error">-${formatSilver(v)}</span>` },
        { key: 'net_profit', label: 'Net Profit', sortable: true, align: 'right', render: (v) => `<span class="text-success">+${formatSilver(v)}</span>` },
        { key: 'roi', label: 'ROI', sortable: true, align: 'right', render: (v) => `${v}%` },
        { 
          key: 'action', 
          label: 'Volume', 
          align: 'center', 
          render: (v, row) => `<button class="btn btn--sm btn--secondary" onclick="checkVolume(event, '${row.item_id}', 'Black Market', this)"><i data-lucide="bar-chart-2"></i> Check</button>` 
        }
      ];

      DataTable.render(resultsEl, {
        columns,
        data: data.opportunities || [],
        sortBy: 'net_profit',
        sortDir: 'desc',
        id: 'bm-table'
      });
      
    } catch (err) {
      Toast.error('Failed to find Black Market profits');
      resultsEl.innerHTML = '';
    }
  }

  window.checkVolume = async (e, itemId, city, btnEl) => {
    e.stopPropagation();
    const originalHtml = btnEl.innerHTML;
    btnEl.innerHTML = '<i data-lucide="loader-2" class="spin"></i>';
    if (window.lucide) lucide.createIcons({root: btnEl});
    btnEl.disabled = true;

    try {
      const data = await Api.market.history(itemId, city, 24);
      if (data && data.history && data.history.length > 0) {
        // Calculate average daily volume over the provided data points (usually last 30 days)
        const history = data.history.filter(h => h.location === city || h.location === city.replace(' ', ''));
        if (history.length > 0) {
          const totalVolume = history.reduce((sum, point) => sum + point.item_count, 0);
          const avgVolume = Math.round(totalVolume / history.length);
          
          btnEl.parentElement.innerHTML = `<span style="font-weight:600;" title="Average sales/day over last ${history.length} days">${avgVolume} / day</span>`;
          return;
        }
      }
      btnEl.parentElement.innerHTML = '<span class="text-muted">No data</span>';
    } catch (err) {
      btnEl.innerHTML = originalHtml;
      btnEl.disabled = false;
      if (window.lucide) lucide.createIcons({root: btnEl});
      Toast.error('Failed to fetch volume');
    }
  };

  AppRouter.register('#blackmarket', { mount });
})();
