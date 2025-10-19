export const PRAYER_TIMES: { [key: string]: string } = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya'
};

export const DAYS: string[] = [
  'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'
];

export interface AlarmSound {
  value: string;
  label: string;
}

export const ALARM_SOUNDS: AlarmSound[] = [
  { value: '/alarm/adzan.mp3', label: 'Adzan' },
  { value: '/alarm/pra-adzan.mp3', label: 'Pra-Adzan' },
  { value: '/alarm/bell.mp3', label: 'Bell Sekolah' },
  { value: '/alarm/chime.mp3', label: 'Chime' },
  { value: '/alarm/notification.mp3', label: 'Notifikasi' }
];
