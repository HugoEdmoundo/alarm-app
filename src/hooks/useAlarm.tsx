import { useState, useEffect } from 'react';
import { PrayerAlarm, StudyAlarm } from '../types';
import { storage } from '../utils/storage';

interface UseAlarmReturn {
  prayerAlarms: { [key: string]: PrayerAlarm[] };
  studyAlarms: { [key: string]: StudyAlarm[] };
  addPrayerAlarm: (
    day: string, 
    prayerTime: string, 
    alarmType: 'pra-adzan' | 'adzan', 
    minutesBefore: number | undefined, 
    sound: string
  ) => void;
  updatePrayerAlarm: (day: string, alarmId: string, updates: Partial<PrayerAlarm>) => void;
  deletePrayerAlarm: (day: string, alarmId: string) => void;
  addStudyAlarm: (day: string, time: string, sound: string, label: string) => void;
  updateStudyAlarm: (day: string, alarmId: string, updates: Partial<StudyAlarm>) => void;
  deleteStudyAlarm: (day: string, alarmId: string) => void;
}

export const useAlarm = (): UseAlarmReturn => {
  const [prayerAlarms, setPrayerAlarms] = useState<{ [key: string]: PrayerAlarm[] }>({});
  const [studyAlarms, setStudyAlarms] = useState<{ [key: string]: StudyAlarm[] }>({});
  const [initialized, setInitialized] = useState(false);

  // Load alarms from localStorage
  useEffect(() => {
    const savedPrayerAlarms = storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {};
    const savedStudyAlarms = storage.get<{ [key: string]: StudyAlarm[] }>('studyAlarms') || {};
    
    setPrayerAlarms(savedPrayerAlarms);
    setStudyAlarms(savedStudyAlarms);
    setInitialized(true);
  }, []);

  // Save alarms to localStorage when they change
  useEffect(() => {
    if (initialized) {
      storage.set('prayerAlarms', prayerAlarms);
    }
  }, [prayerAlarms, initialized]);

  useEffect(() => {
    if (initialized) {
      storage.set('studyAlarms', studyAlarms);
    }
  }, [studyAlarms, initialized]);

  // Prayer alarm functions
  const addPrayerAlarm = (
    day: string, 
    prayerTime: string, 
    alarmType: 'pra-adzan' | 'adzan', 
    minutesBefore: number | undefined, 
    sound: string
  ): void => {
    const alarmId = Date.now().toString();
    const newAlarm: PrayerAlarm = {
      id: alarmId,
      day,
      prayerTime,
      alarmType,
      minutesBefore,
      sound,
      enabled: true
    };

    setPrayerAlarms(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), newAlarm]
    }));
  };

  const updatePrayerAlarm = (day: string, alarmId: string, updates: Partial<PrayerAlarm>): void => {
    setPrayerAlarms(prev => ({
      ...prev,
      [day]: prev[day]?.map(alarm => 
        alarm.id === alarmId ? { ...alarm, ...updates } : alarm
      ) || []
    }));
  };

  const deletePrayerAlarm = (day: string, alarmId: string): void => {
    setPrayerAlarms(prev => ({
      ...prev,
      [day]: prev[day]?.filter(alarm => alarm.id !== alarmId) || []
    }));
  };

  // Study alarm functions
  const addStudyAlarm = (day: string, time: string, sound: string, label: string): void => {
    const alarmId = Date.now().toString();
    const newAlarm: StudyAlarm = {
      id: alarmId,
      day,
      time,
      sound,
      label: label || `Alarm ${time}`,
      enabled: true
    };

    setStudyAlarms(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), newAlarm]
    }));
  };

  const updateStudyAlarm = (day: string, alarmId: string, updates: Partial<StudyAlarm>): void => {
    setStudyAlarms(prev => ({
      ...prev,
      [day]: prev[day]?.map(alarm => 
        alarm.id === alarmId ? { ...alarm, ...updates } : alarm
      ) || []
    }));
  };

  const deleteStudyAlarm = (day: string, alarmId: string): void => {
    setStudyAlarms(prev => ({
      ...prev,
      [day]: prev[day]?.filter(alarm => alarm.id !== alarmId) || []
    }));
  };

  return {
    prayerAlarms,
    studyAlarms,
    addPrayerAlarm,
    updatePrayerAlarm,
    deletePrayerAlarm,
    addStudyAlarm,
    updateStudyAlarm,
    deleteStudyAlarm
  };
};
