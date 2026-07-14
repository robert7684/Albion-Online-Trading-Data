/**
 * Transport Route Finder Page
 */
(() => {
  let categories = [];

  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="truck" class="text-gold"></i> Transport Routes</h1>
        <p class="text-muted">Find the most profitable items to haul between cities. Buy low in one city, ride to another, sell high.</p>
      </div>

      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div class="filter-bar" style="flex-wrap: wrap;">
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">From (Buy)</label>
            <select id="transport-from" class="select">
              ${AppConfig.CITIES.filter(c => c.id !== 'Black Market' && c.id !== 'Brecilien').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group" style="display:flex; align-items:flex-end;">
            <button id="transport-swap" class="btn btn--secondary" title="Swap cities" style="padding: 8px 12px;">
              <i data-lucide="arrow-left-right"></i>
            </button>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">To (Sell)</label>
            <select id="transport-to" class="select">
              ${AppConfig.CITIES.filter(c => c.id !== 'Black Market' && c.id !== 'Brecilien').map((c, i) => `<option value="${c.id}" ${i === 1 ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="filter-group">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Category</label>
            <select id="transport-category" class="select">
              <option value="">All Categories</option>
            </select>
          </div>
          <div class="filter-group" style="max-width: 100px;">
            <label class="text-muted" style="font-size: var(--font-size-sm);">Tax (%)</label>
            <input type="number" id="transport-tax" class="input" value="6.5" step="0.5">
          </div>
          <div class="filter-group" style="display:flex; align-items:center; gap:var(--space-2); margin-top:20px;">
            <input type="checkbox" id="transport-shortcuts" style="width:18px;height:18px;">
            <label for="transport-shortcuts" class="text-muted" style="font-size: var(--font-size-sm); cursor:pointer;">Avalon/Mists Shortcuts</label>
          </div>
          <button id="transport-find-btn" class="btn btn--primary" style="margin-top:20px;">
            <i data-lucide="search"></i> Find Routes
          </button>
        </div>
      </div>

      <div id="map-router-container" class="animate-fade-in stagger-2" style="margin-bottom: var(--space-6); display: none;">
        <div class="card" style="position:relative; overflow:hidden;">
          <div style="position:absolute; top:0; right:0; width:150px; height:150px; background:radial-gradient(circle, var(--color-brand-primary) 0%, transparent 70%); opacity:0.1; filter:blur(20px); border-radius:50%;"></div>
          
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-5);">
            <div style="display:flex; align-items:center; gap:var(--space-2);">
              <i data-lucide="compass" class="text-gold"></i>
              <h3 style="margin:0;">Smart GPS Directions</h3>
            </div>
            <div style="display:flex; gap:var(--space-2);">
              <span id="map-router-duration" class="badge badge--trend-up" style="font-weight:700;"><i data-lucide="clock" style="width:14px;height:14px;margin-right:4px;"></i> 0 Mins</span>
              <span id="map-router-distance" class="badge">0 zones</span>
            </div>
          </div>
          
          <div id="map-router-path" style="position:relative; padding:var(--space-3) 0; overflow-x:auto; padding-bottom:16px;">
            <!-- Rendered Graph -->
          </div>
        </div>
      </div>

      <div id="transport-results" class="animate-fade-in stagger-3"></div>
    `;

    loadCategories();

    document.getElementById('transport-find-btn').addEventListener('click', findRoutes);
    document.getElementById('transport-swap').addEventListener('click', () => {
      const fromEl = document.getElementById('transport-from');
      const toEl = document.getElementById('transport-to');
      const tmp = fromEl.value;
      fromEl.value = toEl.value;
      toEl.value = tmp;
    });
  }

  async function loadCategories() {
    try {
      const data = await Api.fetch('/api/transport/categories');
      categories = data.categories || [];
      const selectEl = document.getElementById('transport-category');
      if (selectEl) {
        selectEl.innerHTML = '<option value="">All Categories</option>' +
          categories.map(c => `<option value="${c}">${c}</option>`).join('');
      }
    } catch (err) {
      console.warn('Could not load categories', err);
    }
  }

  async function findRoutes() {
    const fromCity = document.getElementById('transport-from').value;
    const toCity = document.getElementById('transport-to').value;
    const category = document.getElementById('transport-category').value;
    const taxRate = parseFloat(document.getElementById('transport-tax').value) / 100 || 0.065;
    const allowShortcuts = document.getElementById('transport-shortcuts').checked;

    if (fromCity === toCity) {
      Toast.warning('Select different cities for "From" and "To".');
      return;
    }

    const resultsEl = document.getElementById('transport-results');
    DataTable.skeleton(resultsEl, 8, 7);

    try {
      const params = new URLSearchParams({ from: fromCity, to: toCity, category, taxRate });
      const data = await Api.fetch(`/api/transport/routes?${params.toString()}`);

      const columns = [
        { key: 'item_name', label: 'Item', sortable: true, render: (v, row) => {
          return `<span style="font-weight:600; color:var(--tier-${row.tier});">${escapeHtml(v)}</span> <span class="badge" style="margin-left:4px;">${row.category}</span>`;
        }},
        { key: 'tier', label: 'Tier', sortable: true, align: 'center', render: (v) => `T${v}` },
        { key: 'buy_price', label: `Buy (${fromCity})`, sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'sell_price', label: `Sell (${toCity})`, sortable: true, align: 'right', render: (v) => formatSilver(v) },
        { key: 'tax', label: 'Tax', align: 'right', render: (v) => `<span class="text-error">-${formatSilver(v)}</span>` },
        { key: 'net_profit', label: 'Net Profit', sortable: true, align: 'right', render: (v) => `<span class="${v > 0 ? 'text-success' : 'text-error'}">${v > 0 ? '+' : ''}${formatSilver(v)}</span>` },
        { key: 'roi', label: 'ROI', sortable: true, align: 'right', render: (v) => `<span class="${v > 0 ? 'text-success' : 'text-error'}">${v}%</span>` },
      ];

      if (!data.routes || data.routes.length === 0) {
        resultsEl.innerHTML = `<div class="card text-center text-muted" style="padding:var(--space-6);"><i data-lucide="package-x" style="width:48px;height:48px;margin-bottom:var(--space-3);opacity:0.5;"></i><p>No profitable routes found for this pair. Try different cities or categories.</p></div>`;
      } else {
        DataTable.render(resultsEl, {
          columns,
          data: data.routes,
          sortBy: 'net_profit',
          sortDir: 'desc',
          id: 'transport-table'
        });
      }

      // Fetch and render physical map route
      const mapContainer = document.getElementById('map-router-container');
      const mapDistanceEl = document.getElementById('map-router-distance');
      const mapDurationEl = document.getElementById('map-router-duration');
      
      try {
        const pathData = await Api.fetch(`/api/pathfinder?from=${fromCity}&to=${toCity}&mode=safest&allowShortcuts=${allowShortcuts}`);
        if (pathData && pathData.path && pathData.path.length > 0) {
          mapContainer.style.display = 'block';
          mapDistanceEl.innerHTML = `<i data-lucide="map-pin" style="width:14px;height:14px;margin-right:4px;"></i> ${pathData.path.length - 1} zones`;
          mapDurationEl.innerHTML = `<i data-lucide="clock" style="width:14px;height:14px;margin-right:4px;"></i> ~${pathData.duration} Mins`;
          
          if (pathData.shortcutApplied) {
            mapDistanceEl.innerHTML += ` <span style="color:var(--color-brand-primary); margin-left:4px;">(Shortcut)</span>`;
          }
          
          let html = '<div style="display:flex; flex-wrap:nowrap; gap:var(--space-4) 0; position:relative; min-width:max-content; padding-top:20px;">';
          
          // The background connecting line
          html += '<div style="position:absolute; top:30px; left:60px; right:60px; height:4px; background:var(--color-border); z-index:0; border-radius:2px;"></div>';

          pathData.path.forEach((node, idx) => {
            let color = 'var(--color-text-primary)';
            let bg = 'var(--color-bg-surface-elevated)';
            if (node.danger === 'Yellow') { color = '#000'; bg = 'var(--color-warning)'; }
            else if (node.danger === 'Red') { color = '#fff'; bg = 'var(--color-error)'; }
            else if (node.danger === 'Black') { color = '#fff'; bg = '#9333EA'; }
            else if (node.danger === 'Blue') { color = '#fff'; bg = 'var(--color-info)'; }
            else if (node.id === 'shortcut-avalon-mists') { color = '#000'; bg = 'var(--color-brand-primary)'; } // Gold

            const isLast = idx === pathData.path.length - 1;
            const isShortcut = node.id === 'shortcut-avalon-mists';

            // Metro station dot
            html += `
              <div class="route-node" style="position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; width:120px; cursor:pointer; transition:transform 0.2s;">
                <div class="node-marker" style="width:24px; height:24px; border-radius:50%; background:${bg}; border:4px solid var(--color-bg-base); box-shadow:0 0 0 2px ${bg}; margin-bottom:var(--space-2); display:flex; align-items:center; justify-content:center; transition:transform 0.2s;">
                  ${isShortcut ? '<i data-lucide="zap" style="width:12px;height:12px;color:'+color+';"></i>' : ''}
                </div>
                <div style="text-align:center; font-size:var(--font-size-sm); font-weight:700; color:var(--color-text-primary); line-height:1.2; padding:0 4px; margin-bottom:4px;">
                  ${node.name}
                </div>
                
                ${node.exitDirection ? `
                <div style="background:var(--color-bg-base); border:1px solid var(--color-border); padding:4px 8px; border-radius:4px; font-size:11px; color:var(--color-text-muted); display:flex; flex-direction:column; align-items:center; gap:2px; margin-top:8px;">
                  <span style="font-weight:600; color:var(--color-text-primary);">Exit ${node.exitDirection.text}</span>
                  <span style="font-size:14px;">${node.exitDirection.icon}</span>
                </div>
                ` : `
                <div style="background:var(--color-bg-base); border:1px solid var(--color-brand-primary); padding:4px 8px; border-radius:4px; font-size:11px; color:var(--color-brand-primary); display:flex; align-items:center; gap:4px; margin-top:8px; font-weight:600;">
                  <i data-lucide="flag" style="width:12px;height:12px;"></i> Arrive
                </div>
                `}
              </div>
            `;
          });
          html += '</div>';
          
          const mapPathEl = document.getElementById('map-router-path');
          if(mapPathEl) mapPathEl.innerHTML = html;
          
        } else {
          mapContainer.style.display = 'none';
        }
      } catch (pathErr) {
        console.error('Failed to load physical route', pathErr);
        mapContainer.style.display = 'none';
      }

      // Add simple hover effect script tag equivalent
      const styleEl = document.createElement('style');
      styleEl.innerHTML = `
        .route-node:hover .node-marker { transform: scale(1.2); }
      `;
      document.head.appendChild(styleEl);

      if (window.lucide) lucide.createIcons();

    } catch (err) {
      Toast.error('Failed to find transport routes.');
      resultsEl.innerHTML = '';
    }
  }

  AppRouter.register('#transport', { mount });
})();
