/**
 * Refining Calculator Page
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="hammer" class="text-gold"></i> Refining Calculator</h1>
        <p class="text-muted">Calculate profits from refining raw resources into crafted materials, factoring in City Resource Return Rates (RRR).</p>
      </div>

      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div class="filter-bar" style="flex-wrap: wrap;">
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Buy Raw Mats In</label>
            <select id="refine-buy-city" class="select">
              ${AppConfig.CITIES.filter(c => c.id !== 'Black Market' && c.id !== 'Brecilien').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Refine In (For RRR)</label>
            <select id="refine-refine-city" class="select">
              <option value="Fort Sterling">Fort Sterling (Wood/Ore Bonus)</option>
              <option value="Lymhurst">Lymhurst (Fiber Bonus)</option>
              <option value="Martlock">Martlock (Hide Bonus)</option>
              <option value="Bridgewatch">Bridgewatch (Stone Bonus)</option>
              <option value="Thetford">Thetford (Ore Bonus)</option>
              <option value="Caerleon">Caerleon (No Bonus)</option>
            </select>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Sell Refined In</label>
            <select id="refine-sell-city" class="select">
              ${AppConfig.CITIES.filter(c => c.id !== 'Black Market' && c.id !== 'Brecilien').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group" style="max-width: 100px;">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Tax (%)</label>
            <input type="number" id="refine-tax" class="input" value="6.5" step="0.5">
          </div>
          <button id="refine-calc-btn" class="btn btn--primary" style="margin-bottom: 2px;">
            <i data-lucide="calculator"></i> Calculate
          </button>
        </div>
      </div>

      <div id="refine-results" class="animate-fade-in stagger-2"></div>
    `;

    document.getElementById('refine-calc-btn').addEventListener('click', calculateRefining);
  }

  async function calculateRefining() {
    const buyCity = document.getElementById('refine-buy-city').value;
    const refineCity = document.getElementById('refine-refine-city').value;
    const sellCity = document.getElementById('refine-sell-city').value;
    const taxRate = parseFloat(document.getElementById('refine-tax').value) / 100 || 0.065;
    
    const resultsEl = document.getElementById('refine-results');
    DataTable.skeleton(resultsEl, 6, 7);

    try {
      const params = new URLSearchParams({ buyCity, refineCity, sellCity, taxRate });
      const data = await Api.fetch(`/api/refining/calculate?${params.toString()}`);
      
      const columns = [
        { key: 'item_name', label: 'Refined Item', sortable: true, render: (v, row) => `<span style="font-weight:600;">${v}</span> <span class="badge" style="margin-left:8px;">${row.category}</span>` },
        { key: 'rrr', label: 'Return Rate', align: 'center', render: (v) => `${v}%` },
        { key: 'total_cost', label: 'Mat. Cost (Avg)', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'sell_price', label: 'Sell Price', sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'tax', label: 'Est. Tax', align: 'right', render: (v) => `<span class="text-error">-${formatSilver(v)}</span>` },
        { key: 'net_profit', label: 'Net Profit', sortable: true, align: 'right', render: (v) => `<span class="${v > 0 ? 'text-success' : 'text-error'}">${v > 0 ? '+' : ''}${formatSilver(v)}</span>` },
        { key: 'roi', label: 'ROI', sortable: true, align: 'right', render: (v) => `<span class="${v > 0 ? 'text-success' : 'text-error'}">${v}%</span>` }
      ];

      DataTable.render(resultsEl, {
        columns,
        data: data.opportunities || [],
        sortBy: 'net_profit',
        sortDir: 'desc',
        id: 'refine-table'
      });
      
    } catch (err) {
      Toast.error('Failed to calculate refining profits');
      resultsEl.innerHTML = '';
    }
  }

  AppRouter.register('#refining', { mount });
})();
