(() => {
  let currentSettings = null;

  async function render() {
    const header = document.getElementById('app-header');
    
    header.innerHTML = `
      <a href="#dashboard" class="header-brand">
        <i data-lucide="swords" class="text-gold"></i>
        <span>Albion Trade</span>
      </a>
      
      <nav class="header-nav">
        <a href="#dashboard" class="nav-link"><i data-lucide="layout-dashboard"></i> Dashboard</a>
        <a href="#market" class="nav-link"><i data-lucide="store"></i> Market</a>
        <a href="#profit" class="nav-link"><i data-lucide="trending-up"></i> Profit Finder</a>
        <a href="#blackmarket" class="nav-link"><i data-lucide="skull"></i> Black Market</a>
        <a href="#transport" class="nav-link"><i data-lucide="truck"></i> Transport</a>
        <a href="#refining" class="nav-link"><i data-lucide="hammer"></i> Refining</a>
        <a href="#guide" class="nav-link"><i data-lucide="book-open"></i> Guide: 1M Silver</a>
        <a href="#gold" class="nav-link"><i data-lucide="coins"></i> Gold</a>
        <a href="#settings" class="nav-link"><i data-lucide="settings"></i> Settings</a>
      </nav>

      <div class="flex items-center gap-4">
        <div class="badge" id="header-server-badge">
          <i data-lucide="globe" style="margin-right:4px;"></i>
          <span>Loading...</span>
        </div>
      </div>
    `;

    try {
      currentSettings = await Api.settings.get();
      const badge = document.getElementById('header-server-badge');
      if (badge && currentSettings.serverName) {
        badge.querySelector('span').textContent = currentSettings.serverName;
        // Color code based on server
        if (currentSettings.server === 'west') badge.style.color = '#3B82F6'; // Blue
        if (currentSettings.server === 'europe') badge.style.color = '#F59E0B'; // Orange
        if (currentSettings.server === 'east') badge.style.color = '#10B981'; // Green
      }
    } catch (err) {
      console.error("Failed to load header settings", err);
    }
  }

  // Auto-render on load
  document.addEventListener('DOMContentLoaded', () => {
    render();
  });

  window.AppHeader = {
    getSettings: () => currentSettings,
    refresh: render
  };
})();
