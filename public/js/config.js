/**
 * Frontend Configuration for Albion Trade Tracker
 */
const AppConfig = {
  // Cities available in the API
  CITIES: [
    { id: 'Bridgewatch', name: 'Bridgewatch', color: 'var(--city-bridgewatch)' },
    { id: 'Caerleon', name: 'Caerleon', color: 'var(--city-caerleon)' },
    { id: 'Fort Sterling', name: 'Fort Sterling', color: 'var(--city-fortsterling)' },
    { id: 'Lymhurst', name: 'Lymhurst', color: 'var(--city-lymhurst)' },
    { id: 'Martlock', name: 'Martlock', color: 'var(--city-martlock)' },
    { id: 'Thetford', name: 'Thetford', color: 'var(--city-thetford)' },
    { id: 'Brecilien', name: 'Brecilien', color: 'var(--city-brecilien)' },
    { id: 'Black Market', name: 'Black Market', color: 'var(--city-blackmarket)' },
  ],

  // Tiers and their colors
  TIERS: [
    { value: 1, label: 'T1 - Beginner', color: 'var(--tier-1)' },
    { value: 2, label: 'T2 - Novice', color: 'var(--tier-2)' },
    { value: 3, label: 'T3 - Journeyman', color: 'var(--tier-3)' },
    { value: 4, label: 'T4 - Adept', color: 'var(--tier-4)' },
    { value: 5, label: 'T5 - Expert', color: 'var(--tier-5)' },
    { value: 6, label: 'T6 - Master', color: 'var(--tier-6)' },
    { value: 7, label: 'T7 - Grandmaster', color: 'var(--tier-7)' },
    { value: 8, label: 'T8 - Elder', color: 'var(--tier-8)' },
  ],

  // Enchantment levels
  ENCHANTMENTS: [
    { value: 0, label: 'Normal (@0)' },
    { value: 1, label: 'Uncommon (@1)' },
    { value: 2, label: 'Rare (@2)' },
    { value: 3, label: 'Exceptional (@3)' },
    { value: 4, label: 'Pristine (@4)' },
  ],

  // Item Qualities
  QUALITIES: {
    1: 'Normal',
    2: 'Good',
    3: 'Outstanding',
    4: 'Excellent',
    5: 'Masterpiece'
  },

  // Refresh timings
  DEFAULT_REFRESH_MS: 300000, // 5 mins
  DEBOUNCE_MS: 400,

  // Chart ranges
  TIME_RANGES: [
    { key: '1', label: 'Hourly' },
    { key: '6', label: '6 Hours' },
    { key: '24', label: 'Daily' },
  ],
};

// Expose globally
window.AppConfig = AppConfig;
