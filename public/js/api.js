/**
 * Shared API Client & Utilities
 */
const Api = {
  async fetch(url, options = {}) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error! status: ${res.status}`);
      }

      return await res.json();
    } catch (err) {
      console.error(`API Error (${url}):`, err);
      throw err;
    }
  },

  market: {
    search: (query, tier) => Api.fetch(`/api/market/search?q=${encodeURIComponent(query)}&tier=${tier}`),
    prices: (itemIds, locations = '', enchantment = '') => {
      const params = new URLSearchParams();
      if (locations) params.append('locations', locations);
      if (enchantment) params.append('enchantment', enchantment);
      return Api.fetch(`/api/market/prices/${itemIds}?${params.toString()}`);
    },
    history: (itemId, locations = '', timeScale = 24, enchantment = '') => {
      const params = new URLSearchParams();
      if (locations) params.append('locations', locations);
      params.append('timeScale', timeScale);
      if (enchantment) params.append('enchantment', enchantment);
      return Api.fetch(`/api/market/history/${itemId}?${params.toString()}`);
    }
  },

  gold: {
    prices: (count = 30) => Api.fetch(`/api/gold/prices?count=${count}`),
    latest: () => Api.fetch('/api/gold/latest')
  },

  profit: {
    find: (buyCity, sellCity, taxRate) => {
      const params = new URLSearchParams({ buyCity, sellCity, taxRate });
      return Api.fetch(`/api/profit/find?${params.toString()}`);
    }
  },

  settings: {
    get: () => Api.fetch('/api/settings'),
    update: (data) => Api.fetch('/api/settings', { method: 'PUT', body: JSON.stringify(data) })
  },
  
  dashboard: () => Api.fetch('/api/dashboard'),
};

const Toast = {
  show(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    
    let icon = 'info';
    if (type === 'success') icon = 'check-circle';
    if (type === 'warning') icon = 'alert-triangle';
    if (type === 'error') icon = 'alert-circle';

    toast.innerHTML = `<i data-lucide="${icon}"></i><span>${escapeHtml(msg)}</span>`;
    container.appendChild(toast);
    
    // Re-initialize icons for the newly injected HTML
    if (window.lucide) {
      lucide.createIcons({ root: toast });
    }

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error: (msg) => Toast.show(msg, 'error'),
  warning: (msg) => Toast.show(msg, 'warning'),
  info: (msg) => Toast.show(msg, 'info'),
};

function formatSilver(val) {
  return `<span class="price-tag price-tag--silver"><i data-lucide="coins"></i>${val.toLocaleString()}</span>`;
}

function escapeHtml(unsafe) {
  if (typeof unsafe !== 'string') return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function timeAgo(dateString) {
  if (!dateString || dateString === '0001-01-01T00:00:00') return 'Never';
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Expose globally
window.Api = Api;
window.Toast = Toast;
window.formatSilver = formatSilver;
window.escapeHtml = escapeHtml;
window.debounce = debounce;
window.timeAgo = timeAgo;
