/**
 * Item Detail Page
 * Shows full item info, price chart, statistics, and current listings.
 */
(() => {
  let currentRange = '24h';

  function mount(container, itemId) {
    if (!itemId) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">❓</div>
          <div class="empty-state__title">No Item Selected</div>
          <div class="empty-state__desc">Search for an item or click one from the dashboard.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="animate-fade-in">
        <a href="#search" class="btn btn--ghost btn--sm" style="margin-bottom:var(--space-4);">← Back to Search</a>
      </div>

      <div class="item-detail-header animate-fade-in stagger-1" id="item-header">
        <div class="skeleton" style="width:64px;height:64px;border-radius:var(--radius-md);"></div>
        <div style="flex:1;">
          <div class="skeleton skeleton--title"></div>
          <div class="skeleton skeleton--text" style="width:50%;"></div>
        </div>
      </div>

      <div class="item-detail-stats animate-fade-in stagger-2" id="item-stats">
        ${Array(4).fill('<div class="stat-card"><div class="skeleton skeleton--title"></div><div class="skeleton skeleton--text"></div></div>').join('')}
      </div>

      <div class="item-detail-chart card animate-fade-in stagger-3">
        <div class="card__title"><span class="card__title-icon">📈</span> Price History</div>
        <div class="chart-timeframes" id="chart-timeframes">
          ${AppConfig.TIME_RANGES.map((r) =>
            `<button class="btn btn--sm ${r.key === currentRange ? 'btn--primary' : 'btn--ghost'}" data-range="${r.key}">${r.label}</button>`
          ).join('')}
        </div>
        <div class="chart-canvas-wrapper" id="chart-wrapper">
          <canvas id="price-chart-canvas"></canvas>
        </div>
      </div>

      <div class="card animate-fade-in stagger-4" style="margin-top:var(--space-6);">
        <div class="card__title"><span class="card__title-icon">📋</span> Current Listings</div>
        <div id="item-listings"></div>
      </div>
    `;

    // Timeframe buttons
    document.getElementById('chart-timeframes').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-range]');
      if (!btn) return;

      currentRange = btn.dataset.range;
      document.querySelectorAll('#chart-timeframes .btn').forEach((b) => {
        b.className = `btn btn--sm ${b.dataset.range === currentRange ? 'btn--primary' : 'btn--ghost'}`;
      });

      loadHistory(itemId);
    });

    loadItemDetail(itemId);
    loadHistory(itemId);
    loadListings(itemId);
  }

  async function loadItemDetail(itemId) {
    try {
      const data = await Api.items.detail(itemId);
      const item = data.item;
      if (!item) return;

      const headerEl = document.getElementById('item-header');
      if (headerEl) {
        const quality = item.quality || 'COMMON';
        headerEl.innerHTML = `
          ${item.iconUrl
            ? `<img src="${escapeHtml(item.iconUrl)}" alt="${escapeHtml(item.name)}" class="item-icon item-detail-header__icon" data-quality="${quality}">`
            : `<div class="item-icon item-detail-header__icon" data-quality="${quality}" style="display:flex;align-items:center;justify-content:center;font-size:var(--font-size-2xl);">📦</div>`
          }
          <div class="item-detail-header__info">
            <h1 class="item-detail-header__name" style="color:var(--quality-${quality.toLowerCase()}, var(--color-text-primary));">
              ${escapeHtml(item.name)}
            </h1>
            <div class="item-detail-header__meta">
              <span class="badge" data-quality="${quality}">${AppConfig.QUALITY_LABELS[quality] || quality}</span>
              ${item.itemClass ? `<span>${escapeHtml(item.itemClass)}</span>` : ''}
              ${item.itemSubclass ? `<span>· ${escapeHtml(item.itemSubclass)}</span>` : ''}
              ${item.level > 0 ? `<span>· Level ${item.level}</span>` : ''}
            </div>
          </div>
        `;
      }
    } catch (err) {
      Toast.error(`Failed to load item: ${err.message}`);
    }
  }

  async function loadHistory(itemId) {
    try {
      const data = await Api.history.get(itemId, currentRange);
      const history = data.history || [];
      const stats = data.stats || {};

      // Stats cards
      const statsEl = document.getElementById('item-stats');
      if (statsEl) {
        const statDefs = [
          { label: 'Min Price', value: formatGold(stats.min), icon: '📉' },
          { label: 'Max Price', value: formatGold(stats.max), icon: '📈' },
          { label: 'Average', value: formatGold(stats.avg), icon: '📊' },
          { label: 'Trend', value: stats.trend !== undefined ? `${stats.trend > 0 ? '+' : ''}${stats.trend}%` : '—', icon: stats.trend > 0 ? '🟢' : stats.trend < 0 ? '🔴' : '⚪', trendClass: stats.trend > 0 ? 'text-success' : stats.trend < 0 ? 'text-error' : '' },
        ];

        statsEl.innerHTML = statDefs.map((s, i) => `
          <div class="stat-card animate-fade-in stagger-${i + 1}">
            <div class="stat-card__label">${s.icon} ${s.label}</div>
            <div class="stat-card__value ${s.trendClass || ''}">${s.value}</div>
          </div>
        `).join('');
      }

      // Chart
      const canvas = document.getElementById('price-chart-canvas');
      if (canvas) {
        PriceChart.draw(canvas, history);
      }

    } catch (err) {
      Toast.error(`Failed to load history: ${err.message}`);
    }
  }

  async function loadListings(itemId) {
    const listingsEl = document.getElementById('item-listings');
    if (!listingsEl) return;

    const realmId = AppHeader.getSelectedRealmId();
    if (!realmId) {
      listingsEl.innerHTML = `
        <div class="empty-state" style="padding:var(--space-6);">
          <div class="empty-state__desc">Select a realm to see current listings.</div>
        </div>
      `;
      return;
    }

    DataTable.skeleton(listingsEl, 5, 4);

    try {
      const data = await Api.auctions.byRealm(realmId, {
        search: '',
        page: 1,
        pageSize: 200,
      });

      const itemAuctions = (data.auctions || []).filter(
        (a) => String(a.itemId) === String(itemId)
      );

      const columns = [
        {
          key: 'quantity',
          label: 'Qty',
          sortable: true,
          align: 'right',
          render: (v) => v.toLocaleString(),
        },
        {
          key: 'unitPrice',
          label: 'Unit Price',
          sortable: true,
          align: 'right',
          render: (v) => formatGold(v),
        },
        {
          key: 'buyout',
          label: 'Buyout',
          sortable: true,
          align: 'right',
          render: (v) => formatGold(v),
        },
        {
          key: 'timeLeft',
          label: 'Time Left',
          sortable: true,
          render: (v) => {
            const labels = { SHORT: '< 30m', MEDIUM: '30m–2h', LONG: '2h–12h', VERY_LONG: '> 12h' };
            return labels[v] || v;
          },
        },
      ];

      DataTable.render(listingsEl, {
        columns,
        data: itemAuctions,
        sortBy: 'unitPrice',
        sortDir: 'asc',
        id: 'item-listings-table',
      });

    } catch (err) {
      listingsEl.innerHTML = `<p class="text-muted" style="padding:var(--space-4);">Could not load listings.</p>`;
    }
  }

  AppRouter.register('#item', { mount });
})();
