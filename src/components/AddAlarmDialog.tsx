import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box
} from '@mui/material';
import { ALARM_SOUNDS, DAYS, PRAYER_TIMES } from '../utils/constants';
import { AlarmFormData, PrayerAlarm, StudyAlarm } from '../types';

interface AddAlarmDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (alarmData: AlarmFormData, isEdit: boolean) => void;
  type: 'study' | 'prayer';
  initialData?: PrayerAlarm | StudyAlarm | null;
  day?: string;
}

export default function AddAlarmDialog({
  open,
  onClose,
  onSave,
  type = 'study',
  initialData = null,
  day = ''
}: AddAlarmDialogProps) {
  const isEdit = !!initialData;
  
  const [formData, setFormData] = useState<AlarmFormData>({
    day: day || 'Senin',
    sound: 'bell.mp3',
    enabled: true
  });

  useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        day: initialData.day,
        sound: initialData.sound,
        enabled: initialData.enabled,
        ...(type === 'study' 
          ? {
              time: (initialData as StudyAlarm).time,
              label: (initialData as StudyAlarm).label
            }
          : {
              prayerTime: (initialData as PrayerAlarm).prayerTime,
              alarmType: (initialData as PrayerAlarm).alarmType,
              minutesBefore: (initialData as PrayerAlarm).minutesBefore
            }
        )
      });
    } else {
      setFormData({
        day: day || 'Senin',
        sound: 'bell.mp3',
        enabled: true,
        ...(type === 'study' 
          ? { time: '07:00', label: '' }
          : { prayerTime: 'subuh', alarmType: 'pra-adzan', minutesBefore: 15 }
        )
      });
    }
  }, [isEdit, initialData, type, day]);

  const handleSave = (): void => {
    onSave(formData, isEdit);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {isEdit ? 'Edit' : 'Tambah'} Alarm {type === 'study' ? 'Belajar' : 'Sholat'}
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Hari</InputLabel>
            <Select
              value={formData.day}
              label="Hari"
              onChange={(e) => setFormData({ ...formData, day: e.target.value })}
            >
              {DAYS.map(day => (
                <MenuItem key={day} value={day}>{day}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {type === 'study' ? (
            <>
              <TextField
                fullWidth
                label="Waktu"
                type="time"
                value={formData.time || ''}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                sx={{ mb: 2 }}
                InputLabelProps={{ shrink: true }}
              />
              
              <TextField
                fullWidth
                label="Label Alarm"
                value={formData.label || ''}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                placeholder="Contoh: Pelajaran Matematika"
                sx={{ mb: 2 }}
              />
            </>
          ) : (
            <>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Waktu Sholat</InputLabel>
                <Select
                  value={formData.prayerTime || 'subuh'}
                  label="Waktu Sholat"
                  onChange={(e) => setFormData({ ...formData, prayerTime: e.target.value })}
                >
                  {Object.entries(PRAYER_TIMES).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Tipe Alarm</InputLabel>
                <Select
                  value={formData.alarmType || 'pra-adzan'}
                  label="Tipe Alarm"
                  onChange={(e) => setFormData({ ...formData, alarmType: e.target.value as 'pra-adzan' | 'adzan' })}
                >
                  <MenuItem value="pra-adzan">Pra-Adzan</MenuItem>
                  <MenuItem value="adzan">Adzan</MenuItem>
                </Select>
              </FormControl>

              {formData.alarmType === 'pra-adzan' && (
                <TextField
                  fullWidth
                  label="Menit Sebelum Adzan"
                  type="number"
                  value={formData.minutesBefore || 15}
                  onChange={(e) => setFormData({ ...formData, minutesBefore: parseInt(e.target.value) })}
                  sx={{ mb: 2 }}
                  inputProps={{ min: 1, max: 60 }}
                />
              )}
            </>
          )}

          <FormControl fullWidth>
            <InputLabel>Suara Alarm</InputLabel>
            <Select
              value={formData.sound}
              label="Suara Alarm"
              onChange={(e) => setFormData({ ...formData, sound: e.target.value })}
            >
              {ALARM_SOUNDS.map(sound => (
                <MenuItem key={sound.value} value={sound.value}>
                  {sound.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Batal</Button>
        <Button onClick={handleSave} variant="contained">
          {isEdit ? 'Update' : 'Simpan'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}