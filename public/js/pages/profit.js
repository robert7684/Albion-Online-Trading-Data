/**
 * Profit Finder Page (Cross-City Arbitrage)
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="trending-up" class="text-gold"></i> Profit Finder</h1>
        <p class="text-muted">Find arbitrage opportunities by transporting items between cities.</p>
      </div>

      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div class="filter-bar">
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Buy At (City A)</label>
            <select id="profit-buy-city" class="select">
              ${AppConfig.CITIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; align-items:center; padding: 0 var(--space-2); margin-top:20px;">
            <i data-lucide="arrow-right" class="text-muted"></i>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Sell At (City B)</label>
            <select id="profit-sell-city" class="select">
              ${AppConfig.CITIES.map(c => `<option value="${c.id}" ${c.id === 'Caerleon' ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group" style="max-width: 120px;">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Tax Rate (%)</label>
            <input type="number" id="profit-tax" class="input" value="6.5" step="0.5">
          </div>
          <button id="profit-search-btn" class="btn btn--primary" style="margin-bottom: 2px;">
            <i data-lucide="search"></i> Find Profit
          </button>
        </div>
      </div>

      <div id="profit-results" class="animate-fade-in stagger-2"></div>
    `;

    document.getElementById('profit-search-btn').addEventListener('click', findProfits);
  }

  async function findProfits() {
    const buyCity = document.getElementById('profit-buy-city').value;
    const sellCity = document.getElementById('profit-sell-city').value;
    const taxRate = parseFloat(document.getElementById('profit-tax').value) / 100 || 0.065;
    
    if (buyCity === sellCity) {
      Toast.warning('Please select different cities to compare.');
      return;
    }

    const resultsEl = document.getElementById('profit-results');
    DataTable.skeleton(resultsEl, 8, 6);

    try {
      const data = await Api.profit.find(buyCity, sellCity, taxRate);
      
      const columns = [
        { key: 'item_name', label: 'Item', sortable: true, render: (v, row) => `<span style="font-weight:600; color:var(--tier-${row.tier});">${v}</span>` },
        { key: 'buy_price', label: 'Buy Price', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'sell_price', label: 'Sell Price', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'tax', label: 'Est. Tax', align: 'right', render: (v) => `<span class="text-error">-${formatSilver(v)}</span>` },
        { key: 'net_profit', label: 'Net Profit', sortable: true, align: 'right', render: (v) => `<span class="text-success">+${formatSilver(v)}</span>` },
        { key: 'roi', label: 'ROI', sortable: true, align: 'right', render: (v) => `${v}%` },
        { 
          key: 'action', 
          label: 'Volume', 
          align: 'center', 
          render: (v, row) => `<button class="btn btn--sm btn--secondary" onclick="checkVolumeProfit(event, '${row.item_id}', '${sellCity}', this)"><i data-lucide="bar-chart-2"></i> Check</button>` 
        }
      ];

      DataTable.render(resultsEl, {
        columns,
        data: data.opportunities || [],
        sortBy: 'net_profit',
        sortDir: 'desc',
        id: 'profit-table'
      });
      
    } catch (err) {
      Toast.error('Failed to find profits');
      resultsEl.innerHTML = '';
    }
  }

  window.checkVolumeProfit = async (e, itemId, city, btnEl) => {
    e.stopPropagation();
    const originalHtml = btnEl.innerHTML;
    btnEl.innerHTML = '<i data-lucide="loader-2" class="spin"></i>';
    if (window.lucide) lucide.createIcons({root: btnEl});
    btnEl.disabled = true;

    try {
      const data = await Api.market.history(itemId, city, 24);
      if (data && data.history && data.history.length > 0) {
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

  AppRouter.register('#profit', { mount });
})();
