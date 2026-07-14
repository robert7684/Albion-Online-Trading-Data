/**
 * Guide Page — Your First 1 Million Silver in Albion Online
 */
(() => {
  function mount(container) {
    container.innerHTML = `
      <div class="animate-fade-in" style="margin-bottom: var(--space-6);">
        <h1><i data-lucide="book-open" class="text-gold"></i> Panduan: 1 Juta Silver Pertama</h1>
        <p class="text-muted">Strategi langkah demi langkah untuk pemain baru mendapatkan 1.000.000 silver pertama menggunakan tools di aplikasi ini.</p>
      </div>

      <!-- Phase 1 -->
      <div class="card animate-fade-in stagger-1" style="margin-bottom: var(--space-6);">
        <div style="display:flex; align-items:center; gap:var(--space-3); margin-bottom:var(--space-4);">
          <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--color-brand-primary),var(--color-brand-secondary));display:flex;align-items:center;justify-content:center;font-size:var(--font-size-xl);font-weight:800;color:#000;flex-shrink:0;">1</div>
          <div>
            <h2 style="margin:0;">Gathering & Refining (Hari 1-3)</h2>
            <p class="text-muted" style="margin:0;">Modal: 0 Silver | Target: 200.000 Silver</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:var(--space-4);">
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--color-brand-primary);">
            <h3 style="margin-top:0;"><i data-lucide="pickaxe" style="width:18px;height:18px;"></i> Langkah 1: Gathering di Blue Zone</h3>
            <ul style="margin:0;padding-left:var(--space-5);line-height:2;">
              <li>Pilih <strong>satu</strong> resource gathering skill (contoh: Mining, Skinning, atau Harvesting).</li>
              <li>Pergi ke <strong>Blue Zone</strong> di sekitar kota starter kamu. Blue Zone 100% aman — kamu tidak bisa dibunuh pemain lain.</li>
              <li>Kumpulkan <strong>T2 dan T3</strong> raw material (Ore, Hide, Wood, Fiber, atau Rock).</li>
              <li>Gunakan gathering gear yang kamu punya (minimal T3) untuk kecepatan gathering yang lebih baik.</li>
            </ul>
          </div>

          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--city-fortsterling);">
            <h3 style="margin-top:0;"><i data-lucide="hammer" style="width:18px;height:18px;"></i> Langkah 2: Refine di Kota Bonus</h3>
            <ul style="margin:0;padding-left:var(--space-5);line-height:2;">
              <li><strong>Fort Sterling</strong> → Bonus untuk <strong>Wood/Stone</strong> refining</li>
              <li><strong>Lymhurst</strong> → Bonus untuk <strong>Fiber/Cloth</strong> refining</li>
              <li><strong>Martlock</strong> → Bonus untuk <strong>Hide/Leather</strong> refining</li>
              <li><strong>Thetford</strong> → Bonus untuk <strong>Ore/Metal</strong> refining</li>
              <li><strong>Bridgewatch</strong> → Bonus untuk <strong>Stone/Stoneblock</strong> refining</li>
              <li>Buka halaman <a href="#refining" style="color:var(--color-brand-primary);font-weight:600;">Refining Calculator</a> di app ini untuk melihat mana yang paling untung!</li>
              <li><strong>TIPS:</strong> Jika kamu punya <strong>Premium</strong>, gunakan Focus Point saat refining untuk mendapatkan <strong>Resource Return Rate (RRR)</strong> hingga 40%+.</li>
            </ul>
          </div>

          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--color-success);">
            <h3 style="margin-top:0;"><i data-lucide="coins" style="width:18px;height:18px;"></i> Langkah 3: Jual di Marketplace</h3>
            <ul style="margin:0;padding-left:var(--space-5);line-height:2;">
              <li>Jual refined material (Pine Planks, Steel Bars, dll) di <strong>marketplace</strong> kota.</li>
              <li>Gunakan halaman <a href="#market" style="color:var(--color-brand-primary);font-weight:600;">Market Search</a> di app ini untuk cek harga di semua kota.</li>
              <li>Pasang <strong>Sell Order</strong> (bukan instant sell) untuk profit maksimal.</li>
              <li>Target: Kumpulkan <strong>~200.000 silver</strong> dari refining selama 2-3 hari.</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Phase 2 -->
      <div class="card animate-fade-in stagger-2" style="margin-bottom: var(--space-6);">
        <div style="display:flex; align-items:center; gap:var(--space-3); margin-bottom:var(--space-4);">
          <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--color-brand-primary),var(--color-brand-secondary));display:flex;align-items:center;justify-content:center;font-size:var(--font-size-xl);font-weight:800;color:#000;flex-shrink:0;">2</div>
          <div>
            <h2 style="margin:0;">City-to-City Trading (Hari 3-5)</h2>
            <p class="text-muted" style="margin:0;">Modal: 200.000 Silver | Target: 500.000 Silver</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:var(--space-4);">
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--color-warning);">
            <h3 style="margin-top:0;"><i data-lucide="truck" style="width:18px;height:18px;"></i> Langkah 4: Transport Route Trading</h3>
            <ul style="margin:0;padding-left:var(--space-5);line-height:2;">
              <li>Buka halaman <a href="#transport" style="color:var(--color-brand-primary);font-weight:600;">Transport Routes</a> di app ini.</li>
              <li>Pilih kota asal (misal: <strong>Bridgewatch</strong>) dan kota tujuan (misal: <strong>Martlock</strong>).</li>
              <li>Sistem akan otomatis menampilkan item-item dengan selisih harga terbesar.</li>
              <li>Beli item yang punya <strong>ROI > 10%</strong> dan <strong>Net Profit > 5.000</strong> silver.</li>
              <li>Gunakan <strong>mount T3 (Riding Horse)</strong> untuk berpindah kota melalui <strong>Yellow Zone</strong> (aman dari ganking penuh).</li>
              <li>Bawa <strong>banyak item sekaligus</strong> di satu perjalanan untuk efisiensi.</li>
              <li><strong>PERINGATAN:</strong> Jangan bawa barang terlalu mahal melalui Red/Black zone kecuali kamu siap di-gank!</li>
            </ul>
          </div>

          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--city-caerleon);">
            <h3 style="margin-top:0;"><i data-lucide="map-pin" style="width:18px;height:18px;"></i> Rute Transport Terbaik untuk Pemula</h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:var(--space-3);">
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-weight:700;color:var(--city-bridgewatch);">Bridgewatch</div>
                <div style="font-size:24px;margin:var(--space-2) 0;">→</div>
                <div style="font-weight:700;color:var(--city-martlock);">Martlock</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);margin-top:var(--space-2);">Yellow zone only, Safe route</div>
              </div>
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-weight:700;color:var(--city-lymhurst);">Lymhurst</div>
                <div style="font-size:24px;margin:var(--space-2) 0;">→</div>
                <div style="font-weight:700;color:var(--city-fortsterling);">Fort Sterling</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);margin-top:var(--space-2);">Yellow zone only, Safe route</div>
              </div>
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-weight:700;color:var(--city-thetford);">Any Royal City</div>
                <div style="font-size:24px;margin:var(--space-2) 0;">→</div>
                <div style="font-weight:700;color:var(--city-caerleon);">Caerleon</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);margin-top:var(--space-2);">Melalui Red zone — high risk, high reward!</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Phase 3 -->
      <div class="card animate-fade-in stagger-3" style="margin-bottom: var(--space-6);">
        <div style="display:flex; align-items:center; gap:var(--space-3); margin-bottom:var(--space-4);">
          <div style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,var(--color-brand-primary),var(--color-brand-secondary));display:flex;align-items:center;justify-content:center;font-size:var(--font-size-xl);font-weight:800;color:#000;flex-shrink:0;">3</div>
          <div>
            <h2 style="margin:0;">Black Market Flipping (Hari 5-7)</h2>
            <p class="text-muted" style="margin:0;">Modal: 500.000 Silver | Target: 1.000.000+ Silver</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:var(--space-4);">
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);border-left:3px solid var(--color-error);">
            <h3 style="margin-top:0;"><i data-lucide="skull" style="width:18px;height:18px;"></i> Langkah 5: Black Market Arbitrage</h3>
            <ul style="margin:0;padding-left:var(--space-5);line-height:2;">
              <li>Buka halaman <a href="#blackmarket" style="color:var(--color-brand-primary);font-weight:600;">Black Market Flipper</a> di app ini.</li>
              <li>Black Market NPC di Caerleon <strong>membeli gear</strong> (armor, weapon, bag, cape) dengan harga tinggi.</li>
              <li>Cari item dengan <strong>ROI tinggi</strong> — biasanya <strong>T4/T4.1 Bags, Capes, dan Shoes</strong> paling konsisten.</li>
              <li>Beli item tersebut di Royal City yang termurah (cek di app).</li>
              <li>Bawa ke <strong>Caerleon</strong> (melalui Red Zone — siapkan mount cepat seperti T3 Horse / Armored Horse).</li>
              <li>Jual langsung ke NPC Black Market (instant sell!).</li>
              <li><strong>Tips keamanan:</strong> Pergi NAKED (tanpa gear mahal di badan), bawa item di inventory, dan gunakan mount murah. Jika di-gank, kerugianmu minimal.</li>
              <li>Satu trip bisa menghasilkan <strong>300.000 - 500.000</strong> silver!</li>
            </ul>
          </div>

          <div style="padding:var(--space-4);background:linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,215,0,0.02));border-radius:var(--radius-md);border:1px solid rgba(255,215,0,0.3);">
            <h3 style="margin-top:0;color:var(--color-brand-primary);"><i data-lucide="trophy" style="width:18px;height:18px;"></i> Selamat! 1 Juta Silver Tercapai!</h3>
            <p style="line-height:1.8;margin-bottom:var(--space-3);">Dengan mengikuti ketiga fase di atas dan menggunakan tool-tool di aplikasi ini secara konsisten, kamu bisa mencapai <strong>1 juta silver</strong> dalam <strong>5-7 hari</strong> bermain.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-3);">
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--color-brand-primary);">200K</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);">Dari Gathering & Refining</div>
              </div>
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--color-brand-primary);">300K</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);">Dari Transport Trading</div>
              </div>
              <div style="padding:var(--space-3);background:var(--color-bg-surface);border-radius:var(--radius-sm);text-align:center;">
                <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--color-brand-primary);">500K</div>
                <div class="text-muted" style="font-size:var(--font-size-sm);">Dari Black Market Flipping</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pro Tips -->
      <div class="card animate-fade-in stagger-4" style="margin-bottom: var(--space-6);">
        <h2><i data-lucide="lightbulb" style="color:var(--color-brand-primary);"></i> Pro Tips</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:var(--space-4);margin-top:var(--space-4);">
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);">
            <h4 style="margin-top:0;"><i data-lucide="clock" style="width:16px;height:16px;color:var(--color-brand-primary);"></i> Timing is Everything</h4>
            <p class="text-muted" style="margin:0;line-height:1.7;">Harga berubah setiap saat. Buka app ini setiap 30 menit untuk mengecek peluang baru. Harga paling volatile saat <strong>server reset (06:00 UTC)</strong>.</p>
          </div>
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);">
            <h4 style="margin-top:0;"><i data-lucide="star" style="width:16px;height:16px;color:var(--color-brand-primary);"></i> Gunakan Watchlist</h4>
            <p class="text-muted" style="margin:0;line-height:1.7;">Di halaman <a href="#market" style="color:var(--color-brand-primary);">Market</a>, klik ikon bintang pada item favoritmu. Item tersebut akan muncul otomatis di Dashboard untuk monitoring cepat.</p>
          </div>
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);">
            <h4 style="margin-top:0;"><i data-lucide="shield" style="width:16px;height:16px;color:var(--color-brand-primary);"></i> Safety First</h4>
            <p class="text-muted" style="margin:0;line-height:1.7;">Jangan pernah membawa lebih dari <strong>10% total kekayaanmu</strong> dalam satu kali transport melalui Red/Black Zone. Selalu gunakan <strong>mount murah</strong> yang kamu rela kehilangan.</p>
          </div>
          <div style="padding:var(--space-4);background:var(--color-bg-surface-elevated);border-radius:var(--radius-md);">
            <h4 style="margin-top:0;"><i data-lucide="bar-chart-2" style="width:16px;height:16px;color:var(--color-brand-primary);"></i> Cek Volume!</h4>
            <p class="text-muted" style="margin:0;line-height:1.7;">Sebelum membeli banyak item untuk dijual, selalu klik tombol <strong>Check Volume</strong> di Profit Finder. Item tanpa volume = item yang tidak laku!</p>
          </div>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  AppRouter.register('#guide', { mount });
})();
