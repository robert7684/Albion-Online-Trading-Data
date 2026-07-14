/**
 * Item Card Component
 * Reusable card for displaying an item with icon, name, quality, price, and trend.
 */
const ItemCard = (() => {
  /**
   * Renders an item card and returns the HTML string.
   * @param {Object} item - Item data
   * @param {Object} options - Display options
   */
  function render(item, options = {}) {
    const { showTrend = false, showQuantity = true, clickable = true } = options;

    const qualityClass = item.quality || 'COMMON';
    const qualityLabel = AppConfig.QUALITY_LABELS[qualityClass] || qualityClass;
    const price = item.minBuyout || item.unitPrice || item.buyout || 0;
    const trend = item.changePct || item.trend || 0;
    const trendClass = trend > 0 ? 'badge--trend-up' : trend < 0 ? 'badge--trend-down' : '';
    const trendIcon = trend > 0 ? '▲' : trend < 0 ? '▼' : '—';
    const tag = clickable ? 'a' : 'div';
    const href = clickable ? `href="#item/${item.itemId || item.id}"` : '';

    return `
      <${tag} ${href} class="item-card card card--compact animate-fade-in" data-item-id="${item.itemId || item.id}" id="item-card-${item.itemId || item.id}">
        <div class="item-card__content flex items-center gap-3">
          ${renderIcon(item)}
          <div class="item-card__info" style="flex:1; min-width:0;">
            <div class="item-card__name" style="font-weight:var(--font-weight-semibold); color:var(--quality-${qualityClass.toLowerCase()}, var(--color-text-primary)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${escapeHtml(item.name || item.itemName || 'Unknown Item')}
            </div>
            <div class="flex items-center gap-2" style="margin-top:var(--space-1);">
              <span class="badge" data-quality="${qualityClass}">${qualityLabel}</span>
              ${showQuantity && item.quantity ? `<span class="text-muted" style="font-size:var(--font-size-sm);">x${item.quantity.toLocaleString()}</span>` : ''}
            </div>
          </div>
          <div class="item-card__price" style="text-align:right;">
            <div>${formatGold(price)}</div>
            ${showTrend && trend !== 0 ? `<span class="badge ${trendClass}" style="margin-top:var(--space-1);">${trendIcon} ${Math.abs(trend).toFixed(1)}%</span>` : ''}
          </div>
        </div>
      </${tag}>
    `;
  }

  /**
   * Renders the item icon with quality border.
   */
  function renderIcon(item) {
    const quality = item.quality || 'COMMON';
    const iconUrl = item.iconUrl || item.icon_url || '';

    if (iconUrl) {
      return `<img src="${escapeHtml(iconUrl)}" alt="" class="item-icon" data-quality="${quality}" loading="lazy">`;
    }

    // Fallback: colored placeholder
    return `<div class="item-icon" data-quality="${quality}" style="display:flex;align-items:center;justify-content:center;font-size:var(--font-size-lg);">📦</div>`;
  }

  /**
   * Renders a skeleton loader card.
   */
  function skeleton() {
    return `
      <div class="card card--compact">
        <div class="flex items-center gap-3">
          <div class="skeleton" style="width:36px;height:36px;border-radius:var(--radius-sm);flex-shrink:0;"></div>
          <div style="flex:1;">
            <div class="skeleton skeleton--text" style="width:70%;"></div>
            <div class="skeleton skeleton--text" style="width:40%;"></div>
          </div>
          <div class="skeleton" style="width:80px;height:20px;"></div>
        </div>
      </div>
    `;
  }

  return Object.freeze({ render, renderIcon, skeleton });
})();
