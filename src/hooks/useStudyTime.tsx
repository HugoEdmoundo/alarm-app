import { useState, useEffect, useCallback } from 'react';
import { StudyAlarm } from '../types';
import { storage } from '../utils/storage';

interface UseStudyTimeReturn {
  studyAlarms: { [key: number]: StudyAlarm[] };
  loading: boolean;
  addStudyAlarm: (alarm: Omit<StudyAlarm, 'id'>) => void;
  updateStudyAlarm: (alarmId: string, updates: Partial<StudyAlarm>) => void;
  deleteStudyAlarm: (alarmId: string) => void;
  toggleAlarm: (alarmId: string, enabled: boolean) => void;
  copyDayAlarms: (sourceDay: number, targetDay: number) => void;
  clearDayAlarms: (day: number) => void;
  testAlarmSound: (sound: string, volume: number) => void;
  getDayAlarms: (day: number) => StudyAlarm[];
}

export const useStudyTime = (): UseStudyTimeReturn => {
  const [studyAlarms, setStudyAlarms] = useState<{ [key: number]: StudyAlarm[] }>({});
  const [loading, setLoading] = useState(true);

  // Load alarms from storage
  useEffect(() => {
    const savedAlarms = storage.get<{ [key: number]: StudyAlarm[] }>('studyAlarms') || {};
    setStudyAlarms(savedAlarms);
    setLoading(false);
  }, []);

  // Save to storage when alarms change
  useEffect(() => {
    if (!loading) {
      storage.set('studyAlarms', studyAlarms);
    }
  }, [studyAlarms, loading]);

  const addStudyAlarm = useCallback((alarmData: Omit<StudyAlarm, 'id'>) => {
    const alarmId = Date.now().toString();
    const newAlarm: StudyAlarm = {
      ...alarmData,
      id: alarmId
    };

    setStudyAlarms(prev => ({
      ...prev,
      [alarmData.day]: [...(prev[alarmData.day] || []), newAlarm].sort((a, b) => 
        a.time.localeCompare(b.time)
      )
    }));
  }, []);

  const updateStudyAlarm = useCallback((alarmId: string, updates: Partial<StudyAlarm>) => {
    setStudyAlarms(prev => {
      const newAlarms = { ...prev };
      Object.keys(newAlarms).forEach(dayStr => {
        const day = parseInt(dayStr);
        newAlarms[day] = newAlarms[day].map(alarm =>
          alarm.id === alarmId ? { ...alarm, ...updates } : alarm
        ).sort((a, b) => a.time.localeCompare(b.time));
      });
      return newAlarms;
    });
  }, []);

  const deleteStudyAlarm = useCallback((alarmId: string) => {
    setStudyAlarms(prev => {
      const newAlarms = { ...prev };
      Object.keys(newAlarms).forEach(dayStr => {
        const day = parseInt(dayStr);
        newAlarms[day] = newAlarms[day].filter(alarm => alarm.id !== alarmId);
      });
      return newAlarms;
    });
  }, []);

  const toggleAlarm = useCallback((alarmId: string, enabled: boolean) => {
    updateStudyAlarm(alarmId, { enabled });
  }, [updateStudyAlarm]);

  const copyDayAlarms = useCallback((sourceDay: number, targetDay: number) => {
    setStudyAlarms(prev => {
      const sourceAlarms = prev[sourceDay] || [];
      const copiedAlarms = sourceAlarms.map(alarm => ({
        ...alarm,
        id: Date.now().toString() + Math.random(),
        day: targetDay
      }));

      return {
        ...prev,
        [targetDay]: [...(prev[targetDay] || []), ...copiedAlarms].sort((a, b) => 
          a.time.localeCompare(b.time)
        )
      };
    });
  }, []);

  const clearDayAlarms = useCallback((day: number) => {
    setStudyAlarms(prev => ({
      ...prev,
      [day]: []
    }));
  }, []);

  const testAlarmSound = useCallback((sound: string, volume: number) => {
    const audio = new Audio(`/audio/${sound}`);
    audio.volume = volume / 100;
    audio.play().catch(console.error);
  }, []);

  const getDayAlarms = useCallback((day: number): StudyAlarm[] => {
    return studyAlarms[day] || [];
  }, [studyAlarms]);

  return {
    studyAlarms,
    loading,
    addStudyAlarm,
    updateStudyAlarm,
    deleteStudyAlarm,
    toggleAlarm,
    copyDayAlarms,
    clearDayAlarms,
    testAlarmSound,
    getDayAlarms
  };
};