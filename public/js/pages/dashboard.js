/**
 * Dashboard Page
 */
(() => {
  let timer;

  function mount(container) {
    container.innerHTML = `
      <div class="flex justify-between items-center animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="layout-dashboard" class="text-gold"></i> Dashboard</h1>
        <div class="text-muted" id="dash-updated" style="font-size: var(--font-size-sm);"></div>
      </div>

      <div class="dashboard-stats" id="dash-stats">
        <div class="stat-card">
          <div class="stat-card__label"><i data-lucide="coins"></i> Gold Price</div>
          <div class="stat-card__value" id="dash-gold-price">...</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label"><i data-lucide="server"></i> Server</div>
          <div class="stat-card__value" id="dash-server">...</div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="card animate-fade-in stagger-1">
          <div class="card__title"><i data-lucide="star" style="fill:var(--color-brand-primary); color:var(--color-brand-primary);"></i> My Watchlist</div>
          <div id="dash-watchlist">
            <p class="text-muted">Loading...</p>
          </div>
        </div>

        <div class="card animate-fade-in stagger-2">
          <div class="card__title"><i data-lucide="trending-up"></i> Top Tracked Items (Sell Min)</div>
          <div id="dash-items"></div>
        </div>
      </div>
    `;

    loadData();
    timer = setInterval(loadData, AppConfig.DEFAULT_REFRESH_MS);

    return () => {
      if (timer) clearInterval(timer);
    };
  }

  async function loadData() {
    try {
      const data = await Api.dashboard();
      const settings = window.AppHeader ? window.AppHeader.getSettings() : { watchlist: [] };
      
      document.getElementById('dash-updated').innerHTML = `<i data-lucide="clock"></i> Last updated: ${new Date(data.lastUpdated).toLocaleTimeString()}`;
      document.getElementById('dash-server').textContent = data.server || 'Unknown';
      
      if (data.gold && data.gold.price) {
        document.getElementById('dash-gold-price').innerHTML = formatSilver(data.gold.price);
      }

      // Render Watchlist
      const watchlistEl = document.getElementById('dash-watchlist');
      if (watchlistEl) {
        const watchlistIds = settings?.watchlist || [];
        if (watchlistIds.length === 0) {
          watchlistEl.innerHTML = `<p class="text-muted" style="font-size:var(--font-size-sm)">You haven't starred any items yet. Search for items in the Market and click the star to add them here.</p>`;
        } else {
          try {
            // Fetch prices for watchlist items
            const wlData = await Api.market.prices(watchlistIds.join(','));
            const wlItems = {};
            
            wlData.prices.forEach(p => {
              if (!wlItems[p.item_name]) {
                wlItems[p.item_name] = { id: p.item_id, name: p.item_name, tier: p.tier, minPrice: 999999999, city: '' };
              }
              if (p.sell_price_min > 0 && p.sell_price_min < wlItems[p.item_name].minPrice) {
                wlItems[p.item_name].minPrice = p.sell_price_min;
                wlItems[p.item_name].city = p.city;
              }
            });

            const list = Object.values(wlItems).filter(i => i.minPrice !== 999999999);
            
            watchlistEl.innerHTML = list.length === 0 ? '<p class="text-muted">No prices available.</p>' : 
              `<div style="display:flex; flex-direction:column; gap:var(--space-3);">
                ${list.map(i => `
                  <div class="flex justify-between items-center" style="padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); cursor:pointer;" onclick="window.location.hash='#market/${i.id}'">
                    <div>
                      <div style="font-weight:600; color:var(--tier-${i.tier})">${i.name}</div>
                      <div class="text-muted" style="font-size:var(--font-size-xs)">Best in ${i.city}</div>
                    </div>
                    <div>${formatSilver(i.minPrice)}</div>
                  </div>
                `).join('')}
              </div>`;
          } catch (e) {
            watchlistEl.innerHTML = '<p class="text-error">Failed to load watchlist prices.</p>';
          }
        }
      }

      // Render Top Items
      const itemsEl = document.getElementById('dash-items');
      if (itemsEl && data.prices) {
        // Group by item
        const topItems = {};
        data.prices.forEach(p => {
          if (!topItems[p.item_name]) {
            topItems[p.item_name] = { name: p.item_name, tier: p.tier, minPrice: 999999999, city: '' };
          }
          if (p.sell_price_min > 0 && p.sell_price_min < topItems[p.item_name].minPrice) {
            topItems[p.item_name].minPrice = p.sell_price_min;
            topItems[p.item_name].city = p.city;
          }
        });

        const list = Object.values(topItems).filter(i => i.minPrice !== 999999999);
        
        itemsEl.innerHTML = list.length === 0 ? '<p class="text-muted">No recent price data.</p>' : 
          `<div style="display:flex; flex-direction:column; gap:var(--space-3);">
            ${list.map(i => `
              <div class="flex justify-between items-center" style="padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border);">
                <div>
                  <div style="font-weight:600; color:var(--tier-${i.tier})">${i.name}</div>
                  <div class="text-muted" style="font-size:var(--font-size-xs)">Best in ${i.city}</div>
                </div>
                <div>${formatSilver(i.minPrice)}</div>
              </div>
            `).join('')}
          </div>`;
      }
      
      if (window.lucide) lucide.createIcons();
    } catch (err) {
      Toast.error('Failed to load dashboard data');
    }
  }

  AppRouter.register('#dashboard', { mount });
})();
