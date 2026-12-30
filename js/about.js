import { saveUserProfile, getGameStats } from './db.js';

const VAULT_THEMES = [
  { id: 'default', name: 'Midnight Ocean (Default)', minXp: 0, swatch: '#0284c7' },
  { id: 'light', name: 'Clean Daylight (Light)', minXp: 0, swatch: '#f8fafc' },
  { id: 'emerald', name: 'Emerald Sanctuary (Lvl 2)', minXp: 100, swatch: '#10b981' },
  { id: 'sunset', name: 'Sunset Horizon (Lvl 3)', minXp: 200, swatch: '#f59e0b' },
  { id: 'pride', name: 'Pride & Affirmation (Lvl 4)', minXp: 300, swatch: '#ec4899' }
];

export function applyVaultTheme(themeId) {
  const vaultEl = document.getElementById('view-vault');
  if (!vaultEl) return;
  vaultEl.classList.remove('theme-light', 'theme-emerald', 'theme-sunset', 'theme-pride');
  if (themeId && themeId !== 'default') {
    vaultEl.classList.add(`theme-${themeId}`);
  }
}

export async function renderAbout(user, { onProfileUpdated }) {
  const container = document.getElementById('tab-about');
  const stats = await getGameStats();
  const activeTheme = user.theme || 'default';

  container.innerHTML = `
    <div class="tracker-stack">

      <!-- 1. UNLOCKABLE VAULT THEMES -->
      <div class="vault-card highlight-card">
        <div class="guide-meta">
          <span class="guide-cat-tag">Vault Themes</span>
          <span class="guide-badge">Your XP: ${stats.xp} XP</span>
        </div>
        <h3>Customize Your Space</h3>
        <p class="card-sub">Earn XP from daily check-ins and quizzes to unlock new color themes (decoy screens remain unchanged for safety).</p>

        <div class="achievements-grid">
          ${VAULT_THEMES.map(t => {
    const unlocked = stats.xp >= t.minXp;
    const isSelected = activeTheme === t.id;
    return `
              <button
                type="button"
                class="achievement-tile theme-pick-btn ${unlocked ? 'unlocked' : 'locked'}"
                data-theme="${t.id}"
                ${!unlocked ? 'disabled' : ''}
                style="text-align: left; cursor: ${unlocked ? 'pointer' : 'not-allowed'}; width: 100%; border-width: ${isSelected ? '2px' : '1px'};"
              >
                <span style="width: 24px; height: 24px; border-radius: 50%; background: ${t.swatch}; border: 2px solid #94a3b8; flex-shrink: 0;"></span>
                <div style="flex: 1;">
                  <h4>${t.name} ${isSelected ? '✓' : ''}</h4>
                  <p>${unlocked ? 'Unlocked — Tap to apply' : `Requires ${t.minXp} XP to unlock`}</p>
                </div>
              </button>
            `;
  }).join('')}
        </div>
      </div>

      <!-- 2. ABOUT THE DEVELOPER & ADVOCATE CARD -->
      <div class="vault-card">
        <div class="dev-profile-header">
          <div id="dev-avatar-wrap" class="dev-avatar-wrap">
            <img
              src="./assets/images/founder.jpg"
              alt="Purity Mufarowashe Nyatondo"
              class="dev-avatar"
              id="dev-founder-img"
            />
          </div>
          <div>
            <span class="guide-cat-tag">Creator &amp; Advocate</span>
            <h3 style="margin-top: 2px;">Purity Mufarowashe Nyatondo</h3>
            <p class="dev-role-line">Founder &amp; Lead Developer, TumaiLife Technologies Co.</p>
          </div>
        </div>

        <p class="guide-body" style="margin-top: 10px;">
          Bridging full-stack software engineering with grassroots youth health advocacy. Purity serves as a Zvandiri &amp; READY+ Peer Supporter, IAS Change Maker &amp; Young Leader, and UNICEF U-Report Champion in Zimbabwe.
        </p>

        <div class="referral-actions" style="margin-bottom: 8px;">
          <a href="https://purity.tumailife.com" target="_blank" rel="noopener noreferrer" class="ref-btn call-btn">
            🌐 purity.tumailife.com
          </a>
          <a href="https://tumailife.com" target="_blank" rel="noopener noreferrer" class="ref-btn wa-btn">
            💻 tumailife.com
          </a>
        </div>

        <div class="referral-actions">
          <a href="https://wa.me/+263789779283" target="_blank" rel="noopener noreferrer" class="ref-btn wa-btn">
            💬 WhatsApp
          </a>
          <a href="tel:+263789779283" class="ref-btn call-btn">
            📞 +263 78 977 9283
          </a>
        </div>
      </div>

      <!-- 3. VAULT SECURITY & STEALTH SETTINGS -->
      <div class="vault-card">
        <h3>Stealth Disguise &amp; PIN Settings</h3>
        <p class="card-sub">Update your secret unlock code or switch your default cover screen.</p>

        <form id="settings-form" class="onboarding-form">
          <label>
            <span>Default Disguise Cover</span>
            <select id="set-decoy">
              <option value="calc" ${user.defaultDecoy === 'calc' ? 'selected' : ''}>Calculator (PIN + =)</option>
              <option value="notes" ${user.defaultDecoy === 'notes' ? 'selected' : ''}>Quick Notes (PIN as Title + Save)</option>
            </select>
          </label>

          <label>
            <span>4-Digit Unlock PIN</span>
            <input type="text" id="set-pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" value="${user.pin}" required />
          </label>

          <button type="submit" class="primary-btn">Save Security Settings</button>
          <p id="settings-saved-msg" class="card-sub hidden" style="color: #34d399; margin-top: 4px;">
            ✓ Settings updated!
          </p>
        </form>
      </div>

      <!-- 4. DEVELOPER WATERMARK FOOTER -->
      <footer class="dev-watermark">
        Brought to life by
        <a href="https://purity.tumailife.com" target="_blank" rel="noopener noreferrer">Purity Mufarowashe Nyatondo</a>
        &amp;
        <a href="https://tumailife.com" target="_blank" rel="noopener noreferrer">TumaiLife Technologies Co.</a>
        <br />
        <span style="font-size: 0.7rem; color: #475569;">Stealth Hub v1.0.0 • Offline-Ready PWA</span>
      </footer>


    </div>
  `;

  // Fallback monogram SVG if founder.jpg is not found in assets/images/
  const imgEl = document.getElementById('dev-founder-img');
  if (imgEl) {
    imgEl.addEventListener('error', () => {
      const wrap = document.getElementById('dev-avatar-wrap');
      if (wrap) {
        wrap.innerHTML = `
          <svg width="64" height="64" viewBox="0 0 64 64" class="dev-avatar">
            <circle cx="32" cy="32" r="30" fill="#0369a1" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="32" y="38" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="bold" font-family="sans-serif">PN</text>
          </svg>
        `;
      }
    });
  }

  container.querySelectorAll('.theme-pick-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const chosenTheme = btn.dataset.theme;
      const updatedUser = { ...user, theme: chosenTheme };
      await saveUserProfile(updatedUser);
      applyVaultTheme(chosenTheme);
      onProfileUpdated(updatedUser);
      renderAbout(updatedUser, { onProfileUpdated });
    });
  });

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      defaultDecoy: document.getElementById('set-decoy').value,
      pin: document.getElementById('set-pin').value.trim()
    };
    await saveUserProfile(updatedUser);
    const msg = document.getElementById('settings-saved-msg');
    msg.classList.remove('hidden');
    onProfileUpdated(updatedUser);
  });
}
