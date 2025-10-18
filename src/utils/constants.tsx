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
  { value: 'adzan.mp3', label: 'Adzan' },
  { value: 'pra-adzan.mp3', label: 'Pra-Adzan' },
  { value: 'bell.mp3', label: 'Bell Sekolah' },
  { value: 'chime.mp3', label: 'Chime' },
  { value: 'notification.mp3', label: 'Notifikasi' }
];