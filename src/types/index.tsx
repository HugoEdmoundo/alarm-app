export interface StudyAlarm {
  id: string;
  day: number; // 0-6 (Minggu-Sabtu)
  time: string; // Format: "HH:MM"
  label: string;
  sound: string;
  volume: number; // 0-100
  duration: number; // dalam detik
  enabled: boolean;
  repeatWeekly: boolean;
  notificationBefore: number; // dalam menit
}

export interface AlarmSound {
  value: string;
  label: string;
}