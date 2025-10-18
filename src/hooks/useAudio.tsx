import { useState, useEffect, useCallback } from 'react';
import { AudioFile, AlarmSettings } from '../types';
import { storage } from '../utils/storage';

interface UseAudioReturn {
  audioFiles: AudioFile[];
  settings: AlarmSettings;
  loading: boolean;
  addAudioFile: (file: File) => Promise<void>;
  deleteAudioFile: (fileName: string) => void;
  updateSettings: (updates: Partial<AlarmSettings>) => void;
  testAudio: (sound: string, volume: number) => void;
  getAudioByCategory: (category: string) => AudioFile[];
  availableOutputDevices: MediaDeviceInfo[];
  refreshDevices: () => Promise<void>;
}

const DEFAULT_SETTINGS: AlarmSettings = {
  globalVolume: 80,
  autoSilent: false,
  silentStart: '13:00',
  silentEnd: '14:00',
  outputDevice: 'default',
  offlineMode: false
};

const DEFAULT_AUDIO_FILES: AudioFile[] = [
  // Adhan sounds
  { name: 'Adzan Subuh', path: 'adhan/subuh.mp3', category: 'adhan' },
  { name: 'Adzan Dzuhur', path: 'adhan/dzuhur.mp3', category: 'adhan' },
  { name: 'Adzan Ashar', path: 'adhan/ashar.mp3', category: 'adhan' },
  { name: 'Adzan Maghrib', path: 'adhan/maghrib.mp3', category: 'adhan' },
  { name: 'Adzan Isya', path: 'adhan/isya.mp3', category: 'adhan' },
  
  // Bell sounds
  { name: 'Bell Sekolah 1', path: 'bells/bell-1.mp3', category: 'bells' },
  { name: 'Bell Sekolah 2', path: 'bells/bell-2.mp3', category: 'bells' },
  { name: 'Bell Sekolah 3', path: 'bells/bell-3.mp3', category: 'bells' },
  { name: 'Bell Pendek', path: 'bells/bell-short.mp3', category: 'bells' },
  { name: 'Bell Panjang', path: 'bells/bell-long.mp3', category: 'bells' },
  
  // Notification sounds
  { name: 'Chime', path: 'notifications/chime.mp3', category: 'notifications' },
  { name: 'Beep', path: 'notifications/beep.mp3', category: 'notifications' },
  { name: 'Alert', path: 'notifications/alert.mp3', category: 'notifications' },
  { name: 'Notification', path: 'notifications/notification.mp3', category: 'notifications' }
];

export const useAudio = (): UseAudioReturn => {
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [settings, setSettings] = useState<AlarmSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [availableOutputDevices, setAvailableOutputDevices] = useState<MediaDeviceInfo[]>([]);

  // Load initial data
  useEffect(() => {
    loadAudioFiles();
    loadSettings();
    refreshDevices();
  }, []);

  const loadAudioFiles = () => {
    const customFiles = storage.get<AudioFile[]>('customAudioFiles') || [];
    setAudioFiles([...DEFAULT_AUDIO_FILES, ...customFiles]);
    setLoading(false);
  };

  const loadSettings = () => {
    const savedSettings = storage.get<AlarmSettings>('audioSettings');
    if (savedSettings) {
      setSettings(savedSettings);
    }
  };

  const addAudioFile = async (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      // Validate file type
      if (!file.type.startsWith('audio/')) {
        reject(new Error('File harus berupa audio (MP3, WAV, dll)'));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Ukuran file maksimal 5MB'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const audioData = e.target?.result as string;
          
          // Create audio file object
          const audioFile: AudioFile = {
            name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
            path: `custom/${file.name}`,
            category: 'custom'
          };

          // Save to localStorage (simulate file storage)
          const customFiles = storage.get<AudioFile[]>('customAudioFiles') || [];
          const updatedFiles = [...customFiles, audioFile];
          storage.set('customAudioFiles', updatedFiles);

          // Update state
          setAudioFiles(prev => [...prev, audioFile]);
          resolve();
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.readAsDataURL(file);
    });
  };

  const deleteAudioFile = (fileName: string) => {
    const customFiles = storage.get<AudioFile[]>('customAudioFiles') || [];
    const updatedFiles = customFiles.filter(file => file.name !== fileName);
    
    storage.set('customAudioFiles', updatedFiles);
    setAudioFiles(prev => prev.filter(file => !(file.category === 'custom' && file.name === fileName)));
  };

  const updateSettings = (updates: Partial<AlarmSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    storage.set('audioSettings', newSettings);
  };

  const testAudio = useCallback((sound: string, volume: number = 80) => {
    const audio = new Audio(`/audio/${sound}`);
    audio.volume = (volume / 100) * (settings.globalVolume / 100);
    
    // Set output device if specified
    if (settings.outputDevice && settings.outputDevice !== 'default') {
      // Note: This requires browser support and user permission
      // @ts-ignore - Web Audio API
      if (audio.setSinkId) {
        // @ts-ignore
        audio.setSinkId(settings.outputDevice).catch(console.error);
      }
    }

    audio.play().catch(error => {
      console.error('Error playing test audio:', error);
    });

    // Auto stop after 5 seconds
    setTimeout(() => {
      audio.pause();
      audio.currentTime = 0;
    }, 5000);
  }, [settings.globalVolume, settings.outputDevice]);

  const getAudioByCategory = useCallback((category: string): AudioFile[] => {
    return audioFiles.filter(file => file.category === category);
  }, [audioFiles]);

  const refreshDevices = async (): Promise<void> => {
    try {
      // Request permission for device enumeration
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioOutputs = devices.filter(device => 
        device.kind === 'audiooutput'
      );
      
      setAvailableOutputDevices(audioOutputs);
    } catch (error) {
      console.warn('Cannot access audio devices:', error);
    }
  };

  // Check if currently in silent mode
  const isSilentMode = useCallback((): boolean => {
    if (!settings.autoSilent) return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMinute] = settings.silentStart.split(':').map(Number);
    const [endHour, endMinute] = settings.silentEnd.split(':').map(Number);
    
    const silentStart = startHour * 60 + startMinute;
    const silentEnd = endHour * 60 + endMinute;
    
    return currentTime >= silentStart && currentTime <= silentEnd;
  }, [settings.autoSilent, settings.silentStart, settings.silentEnd]);

  return {
    audioFiles,
    settings,
    loading,
    addAudioFile,
    deleteAudioFile,
    updateSettings,
    testAudio,
    getAudioByCategory,
    availableOutputDevices,
    refreshDevices,
    isSilentMode
  };
};