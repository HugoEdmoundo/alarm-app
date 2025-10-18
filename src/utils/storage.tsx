export const storage = {
  get: <T>(key: string): T | null => {
    if (typeof window !== 'undefined') {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    }
    return null;
  },

  set: <T>(key: string, value: T): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(value));
    }
  },

  remove: (key: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  }
};

export const exportData = () => {
  const data = {
    prayerAlarms: storage.get('prayerAlarms'),
    studyAlarms: storage.get('studyAlarms'),
    settings: storage.get('settings'),
    location: storage.get('location'),
    exportDate: new Date().toISOString()
  };
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (data.prayerAlarms) storage.set('prayerAlarms', data.prayerAlarms);
    if (data.studyAlarms) storage.set('studyAlarms', data.studyAlarms);
    if (data.settings) storage.set('settings', data.settings);
    if (data.location) storage.set('location', data.location);
    return true;
  } catch {
    return false;
  }
};