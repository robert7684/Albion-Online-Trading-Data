/**
 * Settings Page
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="settings" class="text-gold"></i> Settings</h1>
        <p class="text-muted">Configure your Albion Trade Tracker preferences.</p>
      </div>

      <div class="settings-section card animate-fade-in stagger-1">
        <div class="card__title"><i data-lucide="globe"></i> Server Region</div>
        <p class="text-muted" style="margin-bottom: var(--space-4);">Select which Albion Online server to pull data from. Changes apply immediately.</p>
        
        <div class="settings-form">
          <div class="input-group">
            <label>Server</label>
            <select id="setting-server" class="select">
              <option value="west">Americas (West)</option>
              <option value="europe">Europe</option>
              <option value="east">Asia (East)</option>
            </select>
          </div>
        </div>
      </div>

      <div class="settings-section card animate-fade-in stagger-2" style="margin-top: var(--space-6);">
        <div class="card__title"><i data-lucide="calculator"></i> Market Config</div>
        
        <div class="settings-form">
          <div class="input-group">
            <label>Default Tax Rate (%)</label>
            <p class="text-muted" style="font-size: var(--font-size-xs); margin-bottom: 4px;">Premium with setup fee is usually 6.5%. Non-premium is 10.5%.</p>
            <input type="number" id="setting-tax" class="input" step="0.1">
          </div>
        </div>
      </div>

      <div style="margin-top: var(--space-6);" class="animate-fade-in stagger-3">
        <button id="save-settings" class="btn btn--primary"><i data-lucide="save"></i> Save Settings</button>
      </div>
    `;

    loadSettings();
    document.getElementById('save-settings').addEventListener('click', saveSettings);
  }

  async function loadSettings() {
    try {
      const data = await Api.settings.get();
      if (data) {
        document.getElementById('setting-server').value = data.server || 'west';
        document.getElementById('setting-tax').value = (data.taxRate * 100) || 6.5;
      }
    } catch (err) {
      Toast.error('Failed to load settings');
    }
  }

  async function saveSettings() {
    try {
      const server = document.getElementById('setting-server').value;
      const taxRate = parseFloat(document.getElementById('setting-tax').value) / 100;

      await Api.settings.update({ server, taxRate });
      Toast.success('Settings saved successfully!');
      
      // Update the header badge immediately without a full page reload
      if (window.AppHeader && window.AppHeader.refresh) {
        window.AppHeader.refresh();
      }
      
    } catch (err) {
      Toast.error('Failed to save settings');
    }
  }

  AppRouter.register('#settings', { mount });
})();
