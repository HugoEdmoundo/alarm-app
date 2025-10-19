'use client';
import { useState, useEffect, useCallback } from 'react';
import { StudyAlarm } from '../../types';

// Default alarm sounds
const DEFAULT_SOUNDS = [
  { value: '/alarm/adzan.mp3', label: 'Adzan' },
  { value: '/alarm/pra-adzan.mp3', label: 'Pra-Adzan' },
  { value: '/alarm/bell.mp3', label: 'Bell Sekolah' },
  { value: '/alarm/chime.mp3', label: 'Chime' },
  { value: '/alarm/notification.mp3', label: 'Notifikasi' }
];

export const useStudyTime = () => {
  const [studyAlarms, setStudyAlarms] = useState<{ [key: number]: StudyAlarm[] }>({});
  const [loading, setLoading] = useState(true);

  // Load alarms from localStorage
  useEffect(() => {
    const loadAlarms = () => {
      try {
        const saved = localStorage.getItem('study-alarms');
        if (saved) {
          setStudyAlarms(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Error loading alarms:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAlarms();
  }, []);

  // Save alarms to localStorage
  const saveAlarms = useCallback((alarms: { [key: number]: StudyAlarm[] }) => {
    try {
      localStorage.setItem('study-alarms', JSON.stringify(alarms));
      setStudyAlarms(alarms);
    } catch (error) {
      console.error('Error saving alarms:', error);
    }
  }, []);

  // Add new alarm
  const addStudyAlarm = useCallback((alarmData: Omit<StudyAlarm, 'id'>) => {
    const newAlarm: StudyAlarm = {
      ...alarmData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
    };

    setStudyAlarms(prev => {
      const dayAlarms = prev[alarmData.day] || [];
      const updatedAlarms = {
        ...prev,
        [alarmData.day]: [...dayAlarms, newAlarm].sort((a, b) => a.time.localeCompare(b.time))
      };
      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Update existing alarm
  const updateStudyAlarm = useCallback((alarmId: string, alarmData: Partial<StudyAlarm>) => {
    setStudyAlarms(prev => {
      const updatedAlarms = { ...prev };
      
      Object.keys(updatedAlarms).forEach(dayKey => {
        const day = parseInt(dayKey);
        const dayAlarms = updatedAlarms[day] || [];
        const alarmIndex = dayAlarms.findIndex(alarm => alarm.id === alarmId);
        
        if (alarmIndex !== -1) {
          const updatedAlarm = { ...dayAlarms[alarmIndex], ...alarmData };
          dayAlarms[alarmIndex] = updatedAlarm;
          updatedAlarms[day] = dayAlarms.sort((a, b) => a.time.localeCompare(b.time));
        }
      });

      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Delete alarm
  const deleteStudyAlarm = useCallback((alarmId: string) => {
    setStudyAlarms(prev => {
      const updatedAlarms = { ...prev };
      
      Object.keys(updatedAlarms).forEach(dayKey => {
        const day = parseInt(dayKey);
        updatedAlarms[day] = (updatedAlarms[day] || []).filter(alarm => alarm.id !== alarmId);
      });

      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Toggle alarm enabled/disabled
  const toggleAlarm = useCallback((alarmId: string, enabled: boolean) => {
    setStudyAlarms(prev => {
      const updatedAlarms = { ...prev };
      
      Object.keys(updatedAlarms).forEach(dayKey => {
        const day = parseInt(dayKey);
        const dayAlarms = updatedAlarms[day] || [];
        const alarmIndex = dayAlarms.findIndex(alarm => alarm.id === alarmId);
        
        if (alarmIndex !== -1) {
          dayAlarms[alarmIndex] = { ...dayAlarms[alarmIndex], enabled };
        }
      });

      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Copy alarms from one day to another
  const copyDayAlarms = useCallback((fromDay: number, toDay: number) => {
    setStudyAlarms(prev => {
      const sourceAlarms = prev[fromDay] || [];
      const newAlarms = sourceAlarms.map(alarm => ({
        ...alarm,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        day: toDay
      }));

      const updatedAlarms = {
        ...prev,
        [toDay]: [...(prev[toDay] || []), ...newAlarms].sort((a, b) => a.time.localeCompare(b.time))
      };

      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Clear all alarms for a day
  const clearDayAlarms = useCallback((day: number) => {
    setStudyAlarms(prev => {
      const updatedAlarms = { ...prev };
      delete updatedAlarms[day];
      localStorage.setItem('study-alarms', JSON.stringify(updatedAlarms));
      return updatedAlarms;
    });
  }, []);

  // Test alarm sound
  const testAlarmSound = useCallback((soundFile: string, volume: number = 80) => {
    try {
      const audio = new Audio(soundFile);
      audio.volume = Math.min(Math.max(volume / 100, 0), 1);
      
      audio.play().catch(error => {
        console.error('Error playing sound:', error);
        alert(`Tidak dapat memutar suara: ${error.message}`);
      });
    } catch (error) {
      console.error('Error testing alarm sound:', error);
      alert('Error testing alarm sound. Please check console for details.');
    }
  }, []);

  return {
    studyAlarms,
    loading,
    addStudyAlarm,
    updateStudyAlarm,
    deleteStudyAlarm,
    toggleAlarm,
    copyDayAlarms,
    clearDayAlarms,
    testAlarmSound
  };
};