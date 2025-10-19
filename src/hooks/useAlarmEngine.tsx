import { useState, useEffect, useRef, useCallback } from 'react';
import { ActiveAlarm, PrayerAlarm, StudyAlarm, AlarmSettings, PrayerTimes } from '../types';
import { storage } from '../utils/storage';

interface UseAlarmEngineReturn {
  // State
  activeAlarms: ActiveAlarm[];
  currentAlarm: ActiveAlarm | null;
  isPlaying: boolean;
  alarmHistory: ActiveAlarm[];
  
  // Controls
  stopAlarm: () => void;
  snoozeAlarm: (minutes?: number) => void;
  playAlarm: (alarm: ActiveAlarm) => Promise<void>;
  testAlarm: (sound: string, volume: number) => void;
  
  // Status
  isSilentMode: boolean;
  nextAlarm: ActiveAlarm | null;
  alarmCount: number;
  
  // Management
  clearHistory: () => void;
  getAlarmStats: () => AlarmStats;
}

interface AlarmStats {
  totalTriggered: number;
  prayerAlarms: number;
  studyAlarms: number;
  todayCount: number;
}

// Default settings fallback
const DEFAULT_SETTINGS: AlarmSettings = {
  globalVolume: 80,
  autoSilent: false,
  silentStart: '13:00',
  silentEnd: '14:00',
  outputDevice: 'default',
  offlineMode: false
};

export const useAlarmEngine = (): UseAlarmEngineReturn => {
  // State
  const [activeAlarms, setActiveAlarms] = useState<ActiveAlarm[]>([]);
  const [currentAlarm, setCurrentAlarm] = useState<ActiveAlarm | null>(null);
  const [nextScheduledAlarm, setNextScheduledAlarm] = useState<ActiveAlarm | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [alarmHistory, setAlarmHistory] = useState<ActiveAlarm[]>([]);
  const [isSilentMode, setIsSilentMode] = useState<boolean>(false);

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const checkIntervalRef = useRef<NodeJS.Timeout>();
  const snoozedAlarmsRef = useRef<Map<string, Date>>(new Map());
  const lastCheckRef = useRef<Date>(new Date());

  // Initialize audio element
  useEffect(() => {
    audioRef.current = new Audio();
    
    // Configure audio element
    audioRef.current.preload = 'auto';
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Load alarm history from storage
  useEffect(() => {
    const savedHistory = storage.get<ActiveAlarm[]>('alarmHistory') || [];
    setAlarmHistory(savedHistory);
  }, []);

  // Check for silent mode
  const checkSilentMode = useCallback((): boolean => {
    const settings = storage.get<AlarmSettings>('audioSettings') || DEFAULT_SETTINGS;
    
    if (!settings.autoSilent) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMinute] = settings.silentStart.split(':').map(Number);
    const [endHour, endMinute] = settings.silentEnd.split(':').map(Number);
    
    const silentStart = startHour * 60 + startMinute;
    const silentEnd = endHour * 60 + endMinute;
    
    return currentTime >= silentStart && currentTime <= silentEnd;
  }, []);

  // Calculate prayer alarm time
  const calculatePrayerAlarmTime = useCallback((alarm: PrayerAlarm): Date | null => {
    const prayerTimes = storage.get<PrayerTimes>('prayerTimes');
    if (!prayerTimes) return null;

    const prayerTime = prayerTimes[alarm.prayerTime as keyof PrayerTimes];
    if (!prayerTime) return null;

    const [hours, minutes] = prayerTime.split(':').map(Number);
    const alarmTime = new Date();
    alarmTime.setHours(hours, minutes, 0, 0);

    if (alarm.alarmType === 'pra-adzan') {
      alarmTime.setMinutes(alarmTime.getMinutes() - alarm.offsetMinutes);
    }

    return alarmTime;
  }, []);

  // Check if alarm should trigger now
  const shouldTriggerAlarm = useCallback((alarmTime: Date): boolean => {
    const now = new Date();
    const timeDiff = alarmTime.getTime() - now.getTime();
    
    // Trigger if within the next 1 second (allowing for slight delays)
    return timeDiff > 0 && timeDiff <= 1000;
  }, []);

  // Check for upcoming alarms
  const checkAlarms = useCallback(() => {
    const now = new Date();
    lastCheckRef.current = now;
    
    // Update silent mode status
    setIsSilentMode(checkSilentMode());

    const upcomingAlarms: ActiveAlarm[] = [];
    const allUpcomingAlarms: ActiveAlarm[] = [];
    const triggeredAlarms: ActiveAlarm[] = [];

    // Get current settings
    const settings = storage.get<AlarmSettings>('audioSettings') || DEFAULT_SETTINGS;

    // Check prayer alarms
    const prayerAlarms: PrayerAlarm[] = Object.values(storage.get<{ [key: string]: PrayerAlarm[] }>('prayerAlarms') || {})
      .flat()
      .filter((alarm: PrayerAlarm) => alarm.enabled && !alarm.testSound);

    prayerAlarms.forEach(alarm => {
      const alarmTime = calculatePrayerAlarmTime(alarm);
      if (!alarmTime) return;

      // Check if snoozed
      const snoozedUntil = snoozedAlarmsRef.current.get(alarm.id);
      if (snoozedUntil && snoozedUntil > now) return;

      if (shouldTriggerAlarm(alarmTime)) {
        const activeAlarm: ActiveAlarm = {
          id: alarm.id,
          type: 'prayer',
          label: `${alarm.prayerTime.charAt(0).toUpperCase() + alarm.prayerTime.slice(1)} ${alarm.alarmType === 'pra-adzan' ? `(Pra-Adzan ${alarm.offsetMinutes}m)` : '(Adzan)'}`,
          sound: alarm.sound,
          volume: Math.min(alarm.volume, settings.globalVolume),
          duration: alarm.duration,
          time: alarmTime,
          originalTime: alarmTime,
          priority: alarm.alarmType === 'adzan' ? 1 : 2 // Adzan has higher priority
        };
        triggeredAlarms.push(activeAlarm);
      } else if (alarmTime > now) {
        const activeAlarm: ActiveAlarm = {
          id: alarm.id,
          type: 'prayer',
          label: `${alarm.prayerTime.charAt(0).toUpperCase() + alarm.prayerTime.slice(1)} ${alarm.alarmType === 'pra-adzan' ? `(Pra-Adzan ${alarm.offsetMinutes}m)` : '(Adzan)'}`,
          sound: alarm.sound,
          volume: Math.min(alarm.volume, settings.globalVolume),
          duration: alarm.duration,
          time: alarmTime,
          originalTime: alarmTime,
          priority: alarm.alarmType === 'adzan' ? 1 : 2
        };
        allUpcomingAlarms.push(activeAlarm);

        if (alarmTime.getTime() - now.getTime() <= 60000) {
          upcomingAlarms.push(activeAlarm);
        }
      }
    });

    // Check study alarms
    const studyAlarms: StudyAlarm[] = Object.values(storage.get<{ [key: number]: StudyAlarm[] }>('studyAlarms') || {})
      .flat()
      .filter((alarm: StudyAlarm) => alarm.enabled && alarm.day === now.getDay());

    studyAlarms.forEach(alarm => {
      const [hours, minutes] = alarm.time.split(':').map(Number);
      const alarmTime = new Date();
      alarmTime.setHours(hours, minutes, 0, 0);
      
      // Check if snoozed
      const snoozedUntil = snoozedAlarmsRef.current.get(alarm.id);
      if (snoozedUntil && snoozedUntil > now) return;

      // Main alarm
      if (shouldTriggerAlarm(alarmTime)) {
        const activeAlarm: ActiveAlarm = {
          id: alarm.id,
          type: 'study',
          label: alarm.label,
          sound: alarm.sound,
          volume: Math.min(alarm.volume, settings.globalVolume),
          duration: alarm.duration,
          time: alarmTime,
          originalTime: alarmTime,
          priority: 3 // Study alarms have lower priority
        };
        triggeredAlarms.push(activeAlarm);
      } else if (alarmTime > now) {
        const activeAlarm: ActiveAlarm = {
          id: alarm.id,
          type: 'study',
          label: alarm.label,
          sound: alarm.sound,
          volume: Math.min(alarm.volume, settings.globalVolume),
          duration: alarm.duration,
          time: alarmTime,
          originalTime: alarmTime,
          priority: 3
        };
        allUpcomingAlarms.push(activeAlarm);

        if (alarmTime.getTime() - now.getTime() <= 60000) {
          upcomingAlarms.push(activeAlarm);
        }
      }

      // Check notification before
      if (alarm.notificationBefore > 0) {
        const notificationTime = new Date(alarmTime.getTime() - alarm.notificationBefore * 60000);
        
        if (shouldTriggerAlarm(notificationTime)) {
          const notificationAlarm: ActiveAlarm = {
            id: `${alarm.id}-notification`,
            type: 'study',
            label: `Notifikasi: ${alarm.label}`,
            sound: 'notifications/chime.mp3',
            volume: Math.min(alarm.volume * 0.5, 50), // Lower volume for notification
            duration: 10, // Shorter duration
            time: notificationTime,
            originalTime: alarmTime,
            priority: 4 // Notifications have lowest priority
          };
          triggeredAlarms.push(notificationAlarm);
        } else if (notificationTime > now) {
          const notificationAlarm: ActiveAlarm = {
            id: `${alarm.id}-notification`,
            type: 'study',
            label: `Notifikasi: ${alarm.label}`,
            sound: 'notifications/chime.mp3',
            volume: Math.min(alarm.volume * 0.5, 50),
            duration: 10,
            time: notificationTime,
            originalTime: alarmTime,
            priority: 4
          };
          allUpcomingAlarms.push(notificationAlarm);

          if (notificationTime.getTime() - now.getTime() <= 60000) {
            upcomingAlarms.push(notificationAlarm);
          }
        }
      }
    });

    // Sort triggered alarms by priority (lower number = higher priority)
    triggeredAlarms.sort((a, b) => a.priority! - b.priority!);

    // Sort upcoming alarms by time
    upcomingAlarms.sort((a, b) => a.time.getTime() - b.time.getTime());

    // Update state
    setActiveAlarms(upcomingAlarms);
    
    // Update next scheduled alarm from all upcoming ones
    allUpcomingAlarms.sort((a, b) => a.time.getTime() - b.time.getTime());
    setNextScheduledAlarm(allUpcomingAlarms.length > 0 ? allUpcomingAlarms[0] : null);

    // Trigger alarms if none is currently playing
    if (!isPlaying && triggeredAlarms.length > 0) {
      const nextAlarm = triggeredAlarms[0];
      playAlarm(nextAlarm);
      
      // Add to history
      const newHistory = [...alarmHistory, { ...nextAlarm, triggeredAt: new Date() }];
      setAlarmHistory(newHistory);
      storage.set('alarmHistory', newHistory.slice(-100)); // Keep last 100 alarms
    }
  }, [isPlaying, alarmHistory, checkSilentMode, calculatePrayerAlarmTime, shouldTriggerAlarm]);

  // Play alarm sound
  const playAlarm = useCallback(async (alarm: ActiveAlarm): Promise<void> => {
    if (!audioRef.current) return;

    try {
      const settings = storage.get<AlarmSettings>('audioSettings') || DEFAULT_SETTINGS;
      
      // Apply silent mode volume reduction
      let finalVolume = alarm.volume / 100;
      if (isSilentMode) {
        finalVolume *= 0.2; // Reduce to 20% in silent mode
      }

      const audio = audioRef.current;
      audio.src = `/audio/${alarm.sound}`;
      audio.volume = finalVolume;
      
      // Set output device if available
      if (settings.outputDevice && settings.outputDevice !== 'default') {
        // @ts-ignore - Web Audio API
        if (audio.setSinkId) {
          // @ts-ignore
          audio.setSinkId(settings.outputDevice).catch(console.error);
        }
      }

      // Play the audio
      await audio.play();
      setIsPlaying(true);
      setCurrentAlarm(alarm);

      console.log(`🔔 Alarm triggered: ${alarm.label} at ${new Date().toLocaleTimeString()}`);

      // Auto-stop after duration
      setTimeout(() => {
        if (audioRef.current && !audioRef.current.paused) {
          stopAlarm();
        }
      }, alarm.duration * 1000);

    } catch (error) {
      console.error('Error playing alarm:', error);
      setIsPlaying(false);
      setCurrentAlarm(null);
    }
  }, [isSilentMode]);

  // Stop current alarm
  const stopAlarm = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    
    if (currentAlarm) {
      console.log(`🔕 Alarm stopped: ${currentAlarm.label}`);
    }
    
    setCurrentAlarm(null);
  }, [currentAlarm]);

  // Snooze alarm
  const snoozeAlarm = useCallback((minutes: number = 5) => {
    if (!currentAlarm) return;

    const snoozeTime = new Date();
    snoozeTime.setMinutes(snoozeTime.getMinutes() + minutes);
    
    snoozedAlarmsRef.current.set(currentAlarm.id, snoozeTime);
    
    console.log(`⏰ Alarm snoozed: ${currentAlarm.label} for ${minutes} minutes`);
    stopAlarm();
  }, [currentAlarm, stopAlarm]);

  // Test alarm sound
  const testAlarm = useCallback((sound: string, volume: number) => {
    const testAlarm: ActiveAlarm = {
      id: 'test-' + Date.now(),
      type: 'test',
      label: 'Test Sound',
      sound: sound,
      volume: volume,
      duration: 5,
      time: new Date(),
      priority: 0
    };
    
    playAlarm(testAlarm).catch(console.error);
  }, [playAlarm]);

  // Clear alarm history
  const clearHistory = useCallback(() => {
    setAlarmHistory([]);
    storage.set('alarmHistory', []);
  }, []);

  // Get alarm statistics
  const getAlarmStats = useCallback((): AlarmStats => {
    const today = new Date().toDateString();
    
    const todayAlarms = alarmHistory.filter(alarm => 
      new Date(alarm.triggeredAt!).toDateString() === today
    );
    
    const prayerAlarms = alarmHistory.filter(alarm => alarm.type === 'prayer').length;
    const studyAlarms = alarmHistory.filter(alarm => alarm.type === 'study').length;
    
    return {
      totalTriggered: alarmHistory.length,
      prayerAlarms,
      studyAlarms,
      todayCount: todayAlarms.length
    };
  }, [alarmHistory]);

  // Get next alarm
  const nextAlarm = nextScheduledAlarm;

  // Get alarm count
  const alarmCount = activeAlarms.length;

  // Start alarm checking interval
  useEffect(() => {
    // Check immediately on mount
    checkAlarms();
    
    // Set up interval for continuous checking
    checkIntervalRef.current = setInterval(checkAlarms, 1000); // Check every second

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
      stopAlarm();
    };
  }, [checkAlarms, stopAlarm]);

  // Handle browser visibility changes (pause when tab is hidden)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isPlaying) {
        // Tab is hidden, we can't play audio, so stop current alarm
        stopAlarm();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPlaying, stopAlarm]);

  return {
    // State
    activeAlarms,
    currentAlarm,
    isPlaying,
    alarmHistory,
    
    // Controls
    stopAlarm,
    snoozeAlarm,
    playAlarm,
    testAlarm,
    
    // Status
    isSilentMode,
    nextAlarm,
    alarmCount,
    
    // Management
    clearHistory,
    getAlarmStats
  };
};
