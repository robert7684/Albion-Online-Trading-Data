/**
 * Gold Tracker Page
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="coins" class="text-gold"></i> Gold Market Tracker</h1>
        <p class="text-muted">Track the historical silver-to-gold exchange rate.</p>
      </div>

      <div class="dashboard-stats" id="gold-stats">
        <div class="stat-card">
          <div class="stat-card__label"><i data-lucide="circle-dollar-sign"></i> Current Gold Price</div>
          <div class="stat-card__value" id="gold-current">...</div>
        </div>
      </div>

      <div class="card animate-fade-in stagger-1">
        <div class="card__title"><i data-lucide="line-chart"></i> Exchange Rate History (Last 30 updates)</div>
        <div style="height: 400px; width: 100%; position: relative;">
          <canvas id="gold-chart"></canvas>
        </div>
      </div>
    `;

    loadGoldData();
  }

  async function loadGoldData() {
    try {
      // Load latest
      const latest = await Api.gold.latest();
      if (latest && latest.price) {
        document.getElementById('gold-current').innerHTML = formatSilver(latest.price) + ` <span style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-left:8px;"><i data-lucide="clock" style="width:14px;"></i> ${timeAgo(latest.timestamp)}</span>`;
      }
      
      // Load history
      const data = await Api.gold.prices(30);
      const canvas = document.getElementById('gold-chart');
      
      if (data && data.prices && canvas) {
        PriceChart.draw(canvas, data.prices, { valueKey: 'price', color: '#3B82F6' });
      }
      
      if (window.lucide) lucide.createIcons();
    } catch (err) {
      Toast.error('Failed to load gold data');
    }
  }

  AppRouter.register('#gold', { mount });
})();
