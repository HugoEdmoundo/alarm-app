import { useState, useEffect, useCallback } from 'react';
import { PrayerTimes, Location, PrayerAlarm } from '../types';
import { PrayerTimeService } from '../services/prayerApi';
import { storage } from '../utils/storage';

interface UsePrayerTimeReturn {
  prayerTimes: PrayerTimes | null;
  location: Location | null;
  cities: any[];
  loading: boolean;
  error: string | null;
  setLocation: (location: Location) => void;
  refreshPrayerTimes: () => Promise<void>;
  getPrayerAlarms: (prayerName: string) => PrayerAlarm[];
  addPrayerAlarm: (alarm: Omit<PrayerAlarm, 'id'>) => void;
  updatePrayerAlarm: (alarmId: string, updates: Partial<PrayerAlarm>) => void;
  deletePrayerAlarm: (alarmId: string) => void;
  testAlarmSound: (sound: string, volume: number) => void;
}

export const usePrayerTime = (): UsePrayerTimeReturn => {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [location, setLocationState] = useState<Location | null>(null);
  const [cities, setCities] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const prayerService = PrayerTimeService.getInstance();

  // Load initial data
  useEffect(() => {
    loadCities();
    loadSavedLocation();
  }, []);

  // Load prayer times when location changes
  useEffect(() => {
    if (location) {
      loadPrayerTimes();
    }
  }, [location]);

  const loadCities = async () => {
    try {
      const response = await fetch('https://api.myquran.com/v2/sholat/kota/semua');
      const data = await response.json();
      setCities(data.data);
    } catch (err) {
      console.error('Error loading cities:', err);
    }
  };

  const loadSavedLocation = () => {
    const savedLocation = storage.get<Location>('prayerLocation');
    if (savedLocation) {
      setLocationState(savedLocation);
    } else {
      // Default location (Jakarta)
      setLocationState({
        lat: -6.2088,
        lng: 106.8456,
        city: 'Jakarta',
        timezone: 'Asia/Jakarta'
      });
    }
  };

  const loadPrayerTimes = async () => {
    if (!location) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const times = await prayerService.getPrayerTimes(location);
      setPrayerTimes(times);
      storage.set('prayerTimes', times);
    } catch (err) {
      setError('Gagal memuat waktu sholat');
      console.error('Error loading prayer times:', err);
    } finally {
      setLoading(false);
    }
  };

  const setLocation = (newLocation: Location) => {
    setLocationState(newLocation);
    storage.set('prayerLocation', newLocation);
  };

  const refreshPrayerTimes = async () => {
    prayerService.clearCache();
    await loadPrayerTimes();
  };

  // Prayer Alarm Management
  const getPrayerAlarms = (prayerName: string): PrayerAlarm[] => {
    const allAlarms = storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {};
    return allAlarms[prayerName] || [];
  };

  const addPrayerAlarm = (alarmData: Omit<PrayerAlarm, 'id'>) => {
    const alarmId = Date.now().toString();
    const newAlarm: PrayerAlarm = {
      ...alarmData,
      id: alarmId
    };

    const allAlarms = storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {};
    const prayerAlarms = allAlarms[alarmData.prayerTime] || [];
    
    storage.set('prayerAlarms', {
      ...allAlarms,
      [alarmData.prayerTime]: [...prayerAlarms, newAlarm]
    });
  };

  const updatePrayerAlarm = (alarmId: string, updates: Partial<PrayerAlarm>) => {
    const allAlarms = storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {};
    
    Object.keys(allAlarms).forEach(prayerTime => {
      allAlarms[prayerTime] = allAlarms[prayerTime].map(alarm =>
        alarm.id === alarmId ? { ...alarm, ...updates } : alarm
      );
    });
    
    storage.set('prayerAlarms', allAlarms);
  };

  const deletePrayerAlarm = (alarmId: string) => {
    const allAlarms = storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {};
    
    Object.keys(allAlarms).forEach(prayerTime => {
      allAlarms[prayerTime] = allAlarms[prayerTime].filter(alarm => alarm.id !== alarmId);
    });
    
    storage.set('prayerAlarms', allAlarms);
  };

  const testAlarmSound = (sound: string, volume: number) => {
    const audio = new Audio(`/audio/${sound}`);
    audio.volume = volume / 100;
    audio.play().catch(console.error);
  };

  return {
    prayerTimes,
    location,
    cities,
    loading,
    error,
    setLocation,
    refreshPrayerTimes,
    getPrayerAlarms,
    addPrayerAlarm,
    updatePrayerAlarm,
    deletePrayerAlarm,
    testAlarmSound
  };
};