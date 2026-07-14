/**
 * City Compare Component
 * Renders a visual grid of prices across cities for an item.
 */
const CityCompare = {
  render(prices, itemId) {
    if (!prices || prices.length === 0) return '<div class="text-muted">No market data available.</div>';

    // Group by city
    const cityData = {};
    AppConfig.CITIES.forEach(c => {
      cityData[c.id] = null;
    });

    prices.forEach(p => {
      if (p.item_id === itemId && (p.sell_price_min > 0 || p.buy_price_max > 0)) {
        cityData[p.city] = p;
      }
    });

    let html = `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-4);">`;

    for (const [cityName, data] of Object.entries(cityData)) {
      const cityConfig = AppConfig.CITIES.find(c => c.id === cityName);
      const color = cityConfig ? cityConfig.color : 'var(--color-text-secondary)';

      if (!data) {
        html += `
          <div class="card" style="padding: var(--space-3); border-top: 3px solid ${color};">
            <div style="font-weight: 600; margin-bottom: var(--space-2);">${cityName}</div>
            <div class="text-muted" style="font-size: var(--font-size-sm);">No data</div>
          </div>
        `;
        continue;
      }

      html += `
        <div class="card" style="padding: var(--space-3); border-top: 3px solid ${color};">
          <div style="font-weight: 600; margin-bottom: var(--space-2); display: flex; justify-content: space-between;">
            <span>${cityName}</span>
            <span class="text-muted" style="font-size: var(--font-size-xs);" title="Updated at ${new Date(data.sell_price_min_date).toLocaleString()}">
              <i data-lucide="clock" style="width:12px; height:12px;"></i> ${timeAgo(data.sell_price_min_date)}
            </span>
          </div>
          <div style="display: flex; flex-direction: column; gap: var(--space-2); font-size: var(--font-size-sm);">
            <div class="flex justify-between items-center">
              <span class="text-muted">Sell (Min)</span>
              <span>${data.sell_price_min > 0 ? formatSilver(data.sell_price_min) : '—'}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-muted">Buy (Max)</span>
              <span>${data.buy_price_max > 0 ? formatSilver(data.buy_price_max) : '—'}</span>
            </div>
          </div>
        </div>
      `;
    }

    html += `</div>`;
    return html;
  }
};

window.CityCompare = CityCompare;
