export interface Location {
  lat: number;
  lng: number;
  city: string;
  timezone: string;
}

export interface PrayerTimes {
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  date: string;
}

export interface PrayerAlarm {
  id: string;
  prayerTime: keyof PrayerTimes;
  alarmType: 'pra-adzan' | 'adzan';
  offsetMinutes: number;
  sound: string;
  volume: number;
  duration: number;
  enabled: boolean;
  testSound?: boolean;
}

export interface StudyAlarm {
  id: string;
  day: number; // 0-6 (Sunday-Saturday)
  time: string; // HH:MM format
  label: string;
  sound: string;
  volume: number; // 0-100
  duration: number; // in seconds
  enabled: boolean;
  repeatWeekly: boolean;
  notificationBefore: number; // minutes before alarm
}

export interface AlarmSettings {
  globalVolume: number;
  autoSilent: boolean;
  silentStart: string;
  silentEnd: string;
  outputDevice: string;
  offlineMode: boolean;
}

export interface ActiveAlarm {
  id: string;
  type: 'prayer' | 'study';
  label: string;
  sound: string;
  volume: number;
  duration: number;
  time: Date;
}

export interface AudioFile {
  name: string;
  path: string;
  category: 'adhan' | 'bells' | 'notifications' | 'custom';
}

// Tambahkan interface ini
export interface PrayerAlarm {
  id: string;
  prayerTime: string; // 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya'
  alarmType: 'pra-adzan' | 'adzan';
  offsetMinutes: number;
  sound: string;
  volume: number; // 0-100
  duration: number; // in seconds
  enabled: boolean;
  testSound?: boolean;
}

export interface AlarmSettings {
  globalVolume: number; // 0-100
  autoSilent: boolean;
  silentStart: string; // HH:MM format
  silentEnd: string; // HH:MM format
  outputDevice: string;
  offlineMode: boolean;
}

export interface AudioFile {
  name: string;
  path: string; // relative path to public/audio/
  category: 'adhan' | 'bells' | 'notifications' | 'custom';
}