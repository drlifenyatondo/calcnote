import { getDailyLog, saveDailyLog, getAllLogs, getGameStats, saveGameStats } from './db.js';
import { renderReframer } from './reframer.js';

let selectedDateStr = new Date().toISOString().split('T')[0];

export async function renderTracker(user) {
  const container = document.getElementById('tab-tracker');
  const todayStr = new Date().toISOString().split('T')[0];
  if (!selectedDateStr) selectedDateStr = todayStr;

  const isToday = selectedDateStr === todayStr;

  const existingLog = (await getDailyLog(selectedDateStr)) || {
    date: selectedDateStr,
    mood: null,
    adherenceTaken: false,
    srhrNote: 'Normal',
    xpAwarded: false,
    updatedAt: null
  };

  const allLogs = await getAllLogs();
  const stats = await getGameStats();
  const streak = calculateStreak(allLogs, todayStr);
  const level = Math.floor(stats.xp / 100) + 1;
  const xpInLevel = stats.xp % 100;

  const adherenceConfig = {
    living_with_hiv: {
      title: isToday ? 'Daily ART Adherence' : `ART Log (${selectedDateStr})`,
      subtitle: 'Auto-saved locally. Consistent doses maintain U=U viral suppression.',
      btnText: existingLog.adherenceTaken ? '✓ ART Dose Logged' : 'Tap to Log ART Dose'
    },
    hiv_negative: {
      title: isToday ? 'PrEP & Prevention Check-In' : `Prevention Log (${selectedDateStr})`,
      subtitle: 'Auto-saved locally to track your daily prevention routine.',
      btnText: existingLog.adherenceTaken ? '✓ PrEP / Prevention Logged' : 'Tap to Log Prevention'
    },
    prefer_not: {
      title: isToday ? 'Daily Wellness Check-In' : `Wellness Log (${selectedDateStr})`,
      subtitle: 'Auto-saved locally to track daily physical & mental habits.',
      btnText: existingLog.adherenceTaken ? '✓ Check-In Complete' : 'Tap to Complete Check-In'
    }
  }[user.hivStatus || 'prefer_not'];

  const maleAligned = ['male', 'trans_woman'];
  const srhrOptions = maleAligned.includes(user.sex)
    ? ['Normal', 'Protection Used', 'STI Check Due', 'Hormone / Meds OK', 'Symptoms / Pain']
    : ['Normal', 'Period / Flow', 'Cramps / PMS', 'Protection Used', 'Fertile Window', 'Symptoms / Pain'];

  const moods = [
    { id: 'great', emoji: '😊', label: 'Great' },
    { id: 'calm', emoji: '😌', label: 'Calm' },
    { id: 'tired', emoji: '😔', label: 'Low' },
    { id: 'anxious', emoji: '😰', label: 'Stressed' },
    { id: 'angry', emoji: '😤', label: 'Frustrated' }
  ];

  container.innerHTML = `
    <div class="tracker-stack">

      <div class="vault-card xp-banner-card">
        <div class="guide-meta" style="margin-bottom: 4px;">
          <span class="guide-cat-tag">Level ${level} Wellness Explorer</span>
          <span class="guide-badge">${stats.xp} XP • 🔥 ${streak}d Streak</span>
        </div>
        <div class="quiz-progress-bar" style="margin-bottom: 6px;">
          <div class="quiz-progress-fill" style="width: ${xpInLevel}%;"></div>
        </div>
        <p style="font-size: 0.76rem; color: #94a3b8;">
          Daily Quest: Log today’s dose (+25 XP), mood (+15 XP) &amp; complete Trivia (+50 XP).
        </p>
      </div>

      <div class="vault-card date-nav-card">
        <div class="date-nav-row">
          <div>
            <span class="guide-cat-tag">${isToday ? 'Viewing Today' : 'Historical Log'}</span>
            <p style="font-size: 0.76rem; color: #94a3b8;">Auto-saves every tap • Pick any date to review</p>
          </div>
          <div class="date-controls">
            <input type="date" id="tracker-date-picker" class="date-picker-input" max="${todayStr}" value="${selectedDateStr}" />
            ${!isToday ? `<button id="btn-jump-today" class="lang-toggle-btn">Today</button>` : ''}
          </div>
        </div>
      </div>

      <div class="vault-card highlight-card">
        <div class="card-top-row">
          <div>
            <h3>${adherenceConfig.title}</h3>
            <p class="card-sub">${adherenceConfig.subtitle}</p>
          </div>
          <div class="shield-badge ${existingLog.adherenceTaken ? 'shield-active' : ''}">
            <svg width="42" height="42" viewBox="0 0 48 48" fill="none">
              <path class="shield-ring" d="M24 4L8 11V23C8 33.5 14.8 43.2 24 46C33.2 43.2 40 33.5 40 23V11L24 4Z" stroke="#38bdf8" stroke-width="2.5" fill="rgba(56,189,248,0.12)"/>
              <path d="M17 24L22 29L32 19" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="streak-count">${streak}d</span>
          </div>
        </div>
        <button id="btn-toggle-adherence" class="adherence-btn ${existingLog.adherenceTaken ? 'logged' : ''}">
          ${adherenceConfig.btnText}
        </button>
      </div>

      <div class="vault-card">
        <h3>Mood Check-In (${selectedDateStr})</h3>
        <p class="card-sub">Tap a mood—auto-saved to your private history.</p>
        <div class="mood-grid">
          ${moods.map(m => `
            <button class="mood-btn ${existingLog.mood === m.id ? 'selected' : ''}" data-mood="${m.id}">
              <span class="mood-emoji">${m.emoji}</span>
              <span class="mood-label">${m.label}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="vault-card">
        <h3>SRHR &amp; Body Check-In</h3>
        <p class="card-sub">Reproductive &amp; sexual wellness status for ${selectedDateStr}</p>
        <div class="chip-group">
          ${srhrOptions.map(opt => `
            <button class="srhr-chip ${existingLog.srhrNote === opt ? 'selected' : ''}" data-srhr="${opt}">
              ${opt}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="vault-card">
        <h3>Last 7 Days (Tap Any Day to Revisit)</h3>
        <div id="tracker-week-mount"></div>
      </div>

      <div class="vault-card breath-card">
        <div class="guide-meta" style="margin-bottom: 4px;">
          <h3 style="margin-bottom: 0;">60-Second Calm Grounding</h3>
          <span id="breath-timer-badge" class="guide-badge">60s • +20 XP</span>
        </div>
        <p class="card-sub">Follow the animated circle for 1 minute to slow your heart rate when overwhelmed.</p>
        <div class="breath-wrapper">
          <div id="breath-circle" class="breath-circle">
            <span id="breath-text">Tap Start</span>
          </div>
        </div>
        <div id="breath-complete-banner" class="guide-action-box hidden" style="margin-bottom: 10px;">
          <strong>✓ Well done! (+20 XP earned)</strong>
          <span>You completed 1 full minute of calm breathing. Would you like to continue for another minute?</span>
        </div>
        <button id="btn-toggle-breath" class="secondary-btn">Start 60s Breathing Exercise</button>
      </div>

      <div id="reframer-mount"></div>

    </div>
  `;

  // Mount interactive 7-day calendar boxes
  mountLast7Days(
    document.getElementById('tracker-week-mount'),
    allLogs,
    selectedDateStr,
    (pickedDate) => {
      selectedDateStr = pickedDate;
      renderTracker(user);
    }
  );

  // Mount interactive Thought Reframer
  renderReframer(document.getElementById('reframer-mount'));

  document.getElementById('tracker-date-picker').addEventListener('change', (e) => {
    if (e.target.value) {
      selectedDateStr = e.target.value;
      renderTracker(user);
    }
  });

  const todayBtn = document.getElementById('btn-jump-today');
  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      selectedDateStr = todayStr;
      renderTracker(user);
    });
  }

  document.getElementById('btn-toggle-adherence').addEventListener('click', async () => {
    existingLog.adherenceTaken = !existingLog.adherenceTaken;
    existingLog.updatedAt = new Date().toISOString();
    if (existingLog.adherenceTaken && !existingLog.xpAwarded) {
      existingLog.xpAwarded = true;
      stats.xp += 25;
      await saveGameStats(stats);
    }
    await saveDailyLog(existingLog);
    renderTracker(user);
  });

  container.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const firstMood = !existingLog.mood;
      existingLog.mood = btn.dataset.mood;
      existingLog.updatedAt = new Date().toISOString();
      if (firstMood) {
        stats.xp += 15;
        await saveGameStats(stats);
      }
      await saveDailyLog(existingLog);
      renderTracker(user);
    });
  });

  container.querySelectorAll('.srhr-chip').forEach(btn => {
    btn.addEventListener('click', async () => {
      existingLog.srhrNote = btn.dataset.srhr;
      existingLog.updatedAt = new Date().toISOString();
      await saveDailyLog(existingLog);
      renderTracker(user);
    });
  });

  // 60-Second Auto-Stopping Guided Breathing Exercise
  let breathInterval = null;
  let secondsLeft = 60;
  const breathBtn = document.getElementById('btn-toggle-breath');
  const breathCircle = document.getElementById('breath-circle');
  const breathText = document.getElementById('breath-text');
  const timerBadge = document.getElementById('breath-timer-badge');
  const completeBanner = document.getElementById('breath-complete-banner');

  function stopBreathingSession(completed = false) {
    if (breathInterval) {
      clearInterval(breathInterval);
      breathInterval = null;
    }
    breathCircle.classList.remove('breathing-active');
    if (completed) {
      breathText.textContent = 'Well Done!';
      timerBadge.textContent = 'Done • +20 XP';
      completeBanner.classList.remove('hidden');
      breathBtn.textContent = 'Continue for Another Minute';
    } else {
      breathText.textContent = 'Tap Start';
      timerBadge.textContent = '60s • +20 XP';
      breathBtn.textContent = 'Start 60s Breathing Exercise';
    }
  }

  breathBtn.addEventListener('click', () => {
    if (breathInterval) {
      stopBreathingSession(false);
      return;
    }

    secondsLeft = 60;
    completeBanner.classList.add('hidden');
    breathCircle.classList.add('breathing-active');
    breathBtn.textContent = 'Stop Exercise';
    breathText.textContent = 'Inhale (4s)';
    timerBadge.textContent = '60s left';
    breathInterval = setInterval(async () => {
      secondsLeft -= 1;
      timerBadge.textContent = secondsLeft + 's left';
      const elapsed = 60 - secondsLeft;
      const cycleSec = elapsed % 12;
      if (cycleSec < 4) breathText.textContent = 'Inhale (4s)';
      else if (cycleSec < 8) breathText.textContent = 'Hold (4s)';
      else breathText.textContent = 'Exhale (4s)';
      if (secondsLeft <= 0) {
        stats.breathingSessions = (stats.breathingSessions || 0) + 1;
        stats.xp += 20;
        await saveGameStats(stats);
        stopBreathingSession(true);
      }
    }, 1000);
  });
}
function calculateStreak(logs, todayStr) {
  const map = new Map(logs.map(l => [l.date, l.adherenceTaken]));
  let streak = 0;
  const cursor = new Date(todayStr + 'T00:00:00');
  while (true) {
    const key = cursor.toISOString().split('T')[0];
    if (map.get(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
function mountLast7Days(mountEl, logs, activeDateStr, onSelectDate) {
  if (!mountEl) return;
  const map = new Map(logs.map(l => [l.date, l]));
  const wrap = document.createElement('div');
  wrap.className = 'week-calendar-grid';
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const entry = map.get(key);
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'cal-day-box';
    if (entry?.adherenceTaken) box.classList.add('cal-done');
    else if (entry?.mood) box.classList.add('cal-partial');
    if (key === activeDateStr) box.classList.add('cal-selected');
    const topLabel = document.createElement('span');
    topLabel.className = 'cal-weekday';
    topLabel.textContent = dayShort;
    const numLabel = document.createElement('span');
    numLabel.className = 'cal-daynum';
    numLabel.textContent = String(dayNum);
    const statusDot = document.createElement('span');
    statusDot.className = 'cal-status-dot';
    box.appendChild(topLabel);
    box.appendChild(numLabel);
    box.appendChild(statusDot);
    box.addEventListener('click', () => onSelectDate(key));
    wrap.appendChild(box);
  }
  mountEl.innerHTML = '';
  mountEl.appendChild(wrap);
}