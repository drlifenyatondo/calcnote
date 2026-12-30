let cachedGuides = null;
let currentLang = 'en'; // 'en' | 'sn' | 'nd'
let selectedCategory = 'All';
let searchQuery = '';

export async function renderGuides(user) {
  const container = document.getElementById('tab-learn');

  if (!cachedGuides) {
    try {
      const response = await fetch('./data/content-en.json');
      const data = await response.json();
      cachedGuides = data.guides || [];
    } catch (err) {
      container.innerHTML = `<div class="vault-card"><p>Unable to load offline guides. Check your local server path.</p></div>`;
      return;
    }
  }

  const personalized = cachedGuides.filter(item => {
    const matchAge = item.ageGroups.includes(user.ageGroup);
    const matchStatus = item.statuses.includes(user.hivStatus);
    const matchSex = item.sexes.includes('all') || item.sexes.includes(user.sex);
    const matchRole = item.roles.includes(user.role);
    return matchAge && matchStatus && matchSex && matchRole;
  });

  const categories = ['All', 'HIV', 'SRHR', 'Mental Health'];

  const filtered = personalized.filter(item => {
    const matchCat = selectedCategory === 'All' ||
      item.category.toLowerCase().includes(selectedCategory.toLowerCase());

    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q ||
      item.titleEn.toLowerCase().includes(q) ||
      item.summaryEn.toLowerCase().includes(q) ||
      (item.titleSn && item.titleSn.toLowerCase().includes(q)) ||
      (item.summarySn && item.summarySn.toLowerCase().includes(q)) ||
      (item.titleNd && item.titleNd.toLowerCase().includes(q)) ||
      (item.summaryNd && item.summaryNd.toLowerCase().includes(q)) ||
      item.category.toLowerCase().includes(q);

    return matchCat && matchSearch;
  });

  container.innerHTML = `
    <div class="tracker-stack">
      <div class="vault-card highlight-card" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px;">
        <svg width="46" height="46" viewBox="0 0 48 48" fill="none" style="flex-shrink: 0;">
          <circle cx="24" cy="24" r="18" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4" class="svg-orbit"/>
          <circle cx="24" cy="24" r="10" fill="rgba(20, 184, 166, 0.25)" stroke="#14b8a6" stroke-width="2"/>
          <text x="24" y="27" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="bold">U=U</text>
        </svg>
        <div>
          <h3 style="font-size: 0.94rem;">Offline Knowledge Hub</h3>
          <p class="card-sub" style="margin-bottom: 0;">Complete HIV, EMTCT, ABCs, SRHR &amp; Mental Health library.</p>
        </div>
      </div>

      <input
        type="search"
        id="guides-search-input"
        class="vault-search-input"
        placeholder="🔍 Search EMTCT, ABCs, VMMC, 95-95-95, PrEP, U=U..."
        value="${searchQuery.replace(/"/g, '&quot;')}"
      />

      <div class="guides-toolbar">
        <div class="chip-group">
          ${categories.map(cat => `
            <button class="srhr-chip guide-cat-btn ${selectedCategory === cat ? 'selected' : ''}" data-cat="${cat}">
              ${cat}
            </button>
          `).join('')}
        </div>

        <select id="select-guide-lang" class="lang-toggle-btn" aria-label="Select Guide Language">
          <option value="en" ${currentLang === 'en' ? 'selected' : ''}>🌐 English</option>
          <option value="sn" ${currentLang === 'sn' ? 'selected' : ''}>🌐 ChiShona</option>
          <option value="nd" ${currentLang === 'nd' ? 'selected' : ''}>🌐 IsiNdebele</option>
        </select>
      </div>

      ${filtered.length === 0 ? `
        <div class="vault-card">
          <p class="card-sub">No guides match "${searchQuery}". Try clearing your search or tapping "All".</p>
        </div>
      ` : filtered.map(card => {
    const title = currentLang === 'sn' ? (card.titleSn || card.titleEn)
      : currentLang === 'nd' ? (card.titleNd || card.titleEn)
        : card.titleEn;
    const summary = currentLang === 'sn' ? (card.summarySn || card.summaryEn)
      : currentLang === 'nd' ? (card.summaryNd || card.summaryEn)
        : card.summaryEn;
    const action = currentLang === 'sn' ? (card.actionSn || card.actionEn)
      : currentLang === 'nd' ? (card.actionNd || card.actionEn)
        : card.actionEn;
    const stepLabel = currentLang === 'sn' ? 'Nhanho Inotevera:'
      : currentLang === 'nd' ? 'Inyathelo Elilandelayo:'
        : 'Next Step:';

    return `
          <article class="vault-card guide-card">
            <div class="guide-meta">
              <span class="guide-cat-tag">${card.category}</span>
              <span class="guide-badge">${card.badge}</span>
            </div>
            <h3>${title}</h3>
            <p class="guide-body">${summary}</p>
            <div class="guide-action-box">
              <strong>${stepLabel}</strong>
              <span>${action}</span>
            </div>
          </article>
        `;
  }).join('')}
    </div>
  `;

  const searchInput = document.getElementById('guides-search-input');
  searchInput.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    searchQuery = e.target.value;
    renderGuides(user).then(() => {
      const el = document.getElementById('guides-search-input');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  });

  container.querySelectorAll('.guide-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCategory = btn.dataset.cat;
      renderGuides(user);
    });
  });

  document.getElementById('select-guide-lang').addEventListener('change', (e) => {
    currentLang = e.target.value;
    renderGuides(user);
  });
}