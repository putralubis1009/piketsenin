// Storage Keys
const STORAGE_KEYS = {
  ROOMS: 'piket_clean_rooms_v3',
  TASKS: 'piket_clean_tasks_v3',
  USERS: 'piket_clean_users_v3',
  SCHEDULES: 'piket_clean_schedules_v3',
  ATTENDANCES: 'piket_clean_attendances_v3',
  SETTINGS: 'piket_clean_settings_v3',
  WEBHOOK_URL: 'piket_gas_webhook_url_v3'
};

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000; // 1x24 Jam

// Default Active Webhook URL (Google Apps Script)
export const DEFAULT_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxVyOifQrlfLWkxhvN01FElk_4EG07t4007UrJPVN6kv0JFyz9m67G3PUoBr3XlpBUr/exec';

/**
 * Filter dan bersihkan data laporan kehadiran yang sudah lewat dari 1x24 jam
 */
export function purgeExpiredAttendances(attendances = []) {
  if (!Array.isArray(attendances)) return [];
  const now = Date.now();
  return attendances.filter(att => {
    if (!att.timestamp) return false;
    const attTime = new Date(att.timestamp).getTime();
    return (now - attTime) < TWENTY_FOUR_HOURS_MS;
  });
}

export function loadFromStorage(key, fallback = []) {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);

    // Khusus data absensi/laporan: Otomatis hapus data yang sudah lebih dari 24 jam
    if (key === STORAGE_KEYS.ATTENDANCES) {
      const valid = purgeExpiredAttendances(parsed);
      if (valid.length !== parsed.length) {
        localStorage.setItem(key, JSON.stringify(valid));
      }
      return valid;
    }

    return parsed;
  } catch (e) {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    if (key === STORAGE_KEYS.ATTENDANCES) {
      const cleaned = purgeExpiredAttendances(value);
      localStorage.setItem(key, JSON.stringify(cleaned));
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (e) {}
}

export function getWebhookUrl() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.WEBHOOK_URL);
    if (stored && stored.trim()) {
      return stored.trim();
    }
    return DEFAULT_WEBHOOK_URL;
  } catch (e) {
    return DEFAULT_WEBHOOK_URL;
  }
}

export function saveWebhookUrl(url) {
  try {
    localStorage.setItem(STORAGE_KEYS.WEBHOOK_URL, url.trim());
  } catch (e) {}
}

export function clearAllPiketData() {
  try {
    localStorage.clear();
  } catch (e) {}
}

export { STORAGE_KEYS, TWENTY_FOUR_HOURS_MS };
