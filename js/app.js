import { getUserProfile } from './db.js';
import { renderOnboarding } from './onboarding.js';
import { initDecoy } from './decoy.js';
import { renderTracker } from './tracker.js';
import { renderGuides } from './guides.js';
import { renderToolkit } from './toolkit.js';
import { renderQuiz } from './quiz.js';
import { renderAbout, applyVaultTheme } from './about.js';
import { initInstallBanner } from './install.js';

let currentUser = null;

function switchView(viewId) {
  document.querySelectorAll('.app-view').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById(viewId);
  if (target) target.classList.remove('hidden');
}

function unlockVault() {
  if (!currentUser) return;

  applyVaultTheme(currentUser.theme);

  document.getElementById('vault-greeting').textContent = `Stealth Hub (${currentUser.ageGroup})`;
  document.getElementById('vault-badge').textContent =
    currentUser.role === 'peer_supporter' ? 'Peer Advocate' : 'Wellness';

  const toolkitNav = document.getElementById('nav-toolkit');
  if (currentUser.role === 'peer_supporter') {
    toolkitNav.classList.remove('hidden');
    renderToolkit();
  } else {
    toolkitNav.classList.add('hidden');
  }

  renderTracker(currentUser);
  renderGuides(currentUser);
  renderQuiz();
  renderAbout(currentUser, {
    onProfileUpdated: (updated) => {
      currentUser = updated;
    }
  });
  switchView('view-vault');
}

function lockToDecoy() {
  const cover = currentUser?.defaultDecoy === 'notes' ? 'view-decoy-notes' : 'view-decoy-calc';
  switchView(cover);
}

async function bootstrap() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }

  // Initialize disguised Android & iOS Home Screen Install Banner
  initInstallBanner();

  currentUser = await getUserProfile();

  initDecoy({
    getPin: () => currentUser?.pin || '1234',
    onUnlock: unlockVault,
    switchView
  });

  document.getElementById('btn-panic-lock').addEventListener('click', lockToDecoy);

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.vault-tab').forEach(t => t.classList.add('hidden'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.remove('hidden');
    });
  });

  if (!currentUser) {
    switchView('view-onboarding');
    renderOnboarding({
      onComplete: (profile) => {
        currentUser = profile;
        lockToDecoy();
      }
    });
  } else {
    lockToDecoy();
  }
}

bootstrap();
