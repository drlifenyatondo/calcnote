const DB_NAME = 'StealthWellnessDB';
const DB_VERSION = 2;

export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('profile')) {
        db.createObjectStore('profile', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('logs')) {
        db.createObjectStore('logs', { keyPath: 'date' });
      }
      if (!db.objectStoreNames.contains('gamification')) {
        db.createObjectStore('gamification', { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getUserProfile() {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction('profile', 'readonly');
    const req = tx.objectStore('profile').get('current_user');
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

export async function saveUserProfile(profileData) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('profile', 'readwrite');
    tx.objectStore('profile').put({ id: 'current_user', ...profileData });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getDailyLog(dateStr) {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction('logs', 'readonly');
    const req = tx.objectStore('logs').get(dateStr);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

export async function saveDailyLog(logData) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('logs', 'readwrite');
    tx.objectStore('logs').put(logData);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllLogs() {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction('logs', 'readonly');
    const req = tx.objectStore('logs').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
}

export async function getGameStats() {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction('gamification', 'readonly');
    const req = tx.objectStore('gamification').get('player_stats');
    req.onsuccess = () => resolve(req.result || {
      id: 'player_stats',
      xp: 0,
      quizzesCompleted: 0,
      perfectQuizzes: 0,
      breathingSessions: 0,
      guidesRead: [],
      unlockedBadges: []
    });
    req.onerror = () => resolve({
      id: 'player_stats',
      xp: 0,
      quizzesCompleted: 0,
      perfectQuizzes: 0,
      breathingSessions: 0,
      guidesRead: [],
      unlockedBadges: []
    });
  });
}

export async function saveGameStats(stats) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('gamification', 'readwrite');
    tx.objectStore('gamification').put({ id: 'player_stats', ...stats });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}
