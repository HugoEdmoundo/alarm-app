'use client';
import { useState } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Chip,
  Switch,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Slider,
  Alert,
  Paper
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  PlayArrow,
  Refresh,
  LocationOn
} from '@mui/icons-material';
import Navbar from '../../components/Navbar';
import { usePrayerTime } from '../../hooks/usePrayerTime';
import { PrayerAlarm } from '../../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`prayer-tabpanel-${index}`}
      aria-labelledby={`prayer-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const PRAYER_NAMES = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya'
};

const DEFAULT_SOUNDS = [
  { value: 'adhan/subuh.mp3', label: 'Adzan Subuh' },
  { value: 'adhan/dzuhur.mp3', label: 'Adzan Dzuhur' },
  { value: 'adhan/ashar.mp3', label: 'Adzan Ashar' },
  { value: 'adhan/maghrib.mp3', label: 'Adzan Maghrib' },
  { value: 'adhan/isya.mp3', label: 'Adzan Isya' },
  { value: 'bells/bell-1.mp3', label: 'Bell Sekolah 1' },
  { value: 'bells/bell-2.mp3', label: 'Bell Sekolah 2' },
  { value: 'notifications/chime.mp3', label: 'Chime' },
  { value: 'notifications/beep.mp3', label: 'Beep' }
];

export default function PrayerTime() {
  const {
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
  } = usePrayerTime();

  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedCity, setSelectedCity] = useState(location?.city || '');
  const [alarmDialogOpen, setAlarmDialogOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<PrayerAlarm | null>(null);
  const [selectedPrayer, setSelectedPrayer] = useState<keyof typeof PRAYER_NAMES>('subuh');

  // Alarm form state
  const [alarmForm, setAlarmForm] = useState({
    prayerTime: 'subuh',
    alarmType: 'pra-adzan' as 'pra-adzan' | 'adzan',
    offsetMinutes: 10,
    sound: 'adhan/subuh.mp3',
    volume: 80,
    duration: 60,
    enabled: true
  });

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const city = cities.find(c => c.lokasi === cityName);
    if (city) {
      setLocation({
        lat: city.koordinat?.lat || -6.2088,
        lng: city.koordinat?.lon || 106.8456,
        city: city.lokasi,
        timezone: 'Asia/Jakarta'
      });
    }
  };

  const handleAddAlarm = () => {
    setAlarmForm({
      prayerTime: Object.keys(PRAYER_NAMES)[selectedTab],
      alarmType: 'pra-adzan',
      offsetMinutes: 10,
      sound: `adhan/${Object.keys(PRAYER_NAMES)[selectedTab]}.mp3`,
      volume: 80,
      duration: 60,
      enabled: true
    });
    setEditingAlarm(null);
    setAlarmDialogOpen(true);
  };

  const handleEditAlarm = (alarm: PrayerAlarm) => {
    setAlarmForm({
      prayerTime: alarm.prayerTime,
      alarmType: alarm.alarmType,
      offsetMinutes: alarm.offsetMinutes || 0,
      sound: alarm.sound,
      volume: alarm.volume,
      duration: alarm.duration,
      enabled: alarm.enabled
    });
    setEditingAlarm(alarm);
    setAlarmDialogOpen(true);
  };

  const handleSaveAlarm = () => {
    if (editingAlarm) {
      updatePrayerAlarm(editingAlarm.id, alarmForm);
    } else {
      addPrayerAlarm(alarmForm);
    }
    setAlarmDialogOpen(false);
  };

  const handleTestSound = () => {
    testAlarmSound(alarmForm.sound, alarmForm.volume);
  };

  const getAlarmTime = (prayerTime: string, offset: number, alarmType: string) => {
    if (!prayerTimes) return '-';
    
    const time = prayerTimes[prayerTime as keyof PrayerTimes];
    if (!time) return '-';

    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    if (alarmType === 'pra-adzan') {
      date.setMinutes(date.getMinutes() - offset);
    }

    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const currentPrayerName = Object.keys(PRAYER_NAMES)[selectedTab];
  const currentAlarms = getPrayerAlarms(currentPrayerName);

  return (
    <div>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Pengaturan Waktu Sholat & Alarm
          </Typography>
          
          {/* Location Selection */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <Box display="flex" alignItems="center" gap={1}>
                  <LocationOn color="primary" />
                  <Typography variant="h6">Lokasi Sekolah</Typography>
                </Box>
                
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Pilih Kota</InputLabel>
                  <Select
                    value={selectedCity}
                    label="Pilih Kota"
                    onChange={(e) => handleCityChange(e.target.value)}
                  >
                    {cities.map(city => (
                      <MenuItem key={city.id} value={city.lokasi}>
                        {city.lokasi}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={refreshPrayerTimes}
                  disabled={loading}
                >
                  {loading ? 'Memuat...' : 'Refresh'}
                </Button>

                {location && (
                  <Chip 
                    label={`${location.city} | ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
                    variant="outlined"
                  />
                )}
              </Box>

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Prayer Times Display */}
          {prayerTimes && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Jadwal Sholat Hari Ini
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(PRAYER_NAMES).map(([key, name]) => (
                    <Grid item xs={12} sm={6} md={2.4} key={key}>
                      <Paper 
                        variant="outlined" 
                        sx={{ 
                          p: 2, 
                          textAlign: 'center',
                          bgcolor: selectedTab === Object.keys(PRAYER_NAMES).indexOf(key) ? 'action.hover' : 'background.paper'
                        }}
                      >
                        <Typography variant="body2" color="textSecondary">
                          {name}
                        </Typography>
                        <Typography variant="h6" fontWeight="bold">
                          {prayerTimes[key as keyof PrayerTimes]}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          )}
        </Box>

        {/* Prayer Tabs */}
        <Card>
          <CardContent>
            <Tabs
              value={selectedTab}
              onChange={(e, newValue) => setSelectedTab(newValue)}
              variant="scrollable"
              scrollButtons="auto"
            >
              {Object.entries(PRAYER_NAMES).map(([key, name], index) => (
                <Tab 
                  key={key}
                  label={
                    <Box>
                      <Typography>{name}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {prayerTimes?.[key as keyof PrayerTimes] || '-'}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </Tabs>

            {/* Tab Content */}
            {Object.entries(PRAYER_NAMES).map(([key, name], index) => (
              <TabPanel key={key} value={selectedTab} index={index}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6">
                    Alarm untuk {name}
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleAddAlarm}
                  >
                    Tambah Alarm
                  </Button>
                </Box>

                {/* Alarm List */}
                {getPrayerAlarms(key).length === 0 ? (
                  <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
                    <Typography color="textSecondary">
                      Belum ada alarm untuk {name}
                    </Typography>
                    <Button 
                      variant="outlined" 
                      sx={{ mt: 2 }}
                      onClick={handleAddAlarm}
                    >
                      Tambah Alarm Pertama
                    </Button>
                  </Paper>
                ) : (
                  <Grid container spacing={2}>
                    {getPrayerAlarms(key).map(alarm => (
                      <Grid item xs={12} md={6} key={alarm.id}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                              <Box>
                                <Typography variant="h6" gutterBottom>
                                  {alarm.alarmType === 'pra-adzan' ? 'Pra-Adzan' : 'Adzan'}
                                  {alarm.alarmType === 'pra-adzan' && ` (${alarm.offsetMinutes} menit sebelum)`}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  Waktu: {getAlarmTime(alarm.prayerTime, alarm.offsetMinutes, alarm.alarmType)}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  Suara: {DEFAULT_SOUNDS.find(s => s.value === alarm.sound)?.label || alarm.sound}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  Volume: {alarm.volume}% | Durasi: {alarm.duration}s
                                </Typography>
                              </Box>
                              
                              <Box display="flex" flexDirection="column" gap={1}>
                                <Switch
                                  checked={alarm.enabled}
                                  onChange={(e) => updatePrayerAlarm(alarm.id, { enabled: e.target.checked })}
                                  color="primary"
                                />
                                <Box display="flex">
                                  <IconButton 
                                    size="small" 
                                    onClick={() => handleEditAlarm(alarm)}
                                  >
                                    <Edit />
                                  </IconButton>
                                  <IconButton 
                                    size="small" 
                                    onClick={() => deletePrayerAlarm(alarm.id)}
                                  >
                                    <Delete />
                                  </IconButton>
                                  <IconButton 
                                    size="small"
                                    onClick={() => testAlarmSound(alarm.sound, alarm.volume)}
                                  >
                                    <PlayArrow />
                                  </IconButton>
                                </Box>
                              </Box>
                            </Box>
                            
                            {!alarm.enabled && (
                              <Chip 
                                label="Nonaktif" 
                                size="small" 
                                color="default" 
                                variant="outlined"
                              />
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </TabPanel>
            ))}
          </CardContent>
        </Card>

        {/* Add/Edit Alarm Dialog */}
        <Dialog 
          open={alarmDialogOpen} 
          onClose={() => setAlarmDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {editingAlarm ? 'Edit Alarm' : 'Tambah Alarm Sholat'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }} display="flex" flexDirection="column" gap={3}>
              <FormControl fullWidth>
                <InputLabel>Jenis Alarm</InputLabel>
                <Select
                  value={alarmForm.alarmType}
                  label="Jenis Alarm"
                  onChange={(e) => setAlarmForm({ ...alarmForm, alarmType: e.target.value as any })}
                >
                  <MenuItem value="pra-adzan">Pra-Adzan (Sebelum Waktu Sholat)</MenuItem>
                  <MenuItem value="adzan">Adzan (Tepat Waktu)</MenuItem>
                </Select>
              </FormControl>

              {alarmForm.alarmType === 'pra-adzan' && (
                <TextField
                  label="Menit Sebelum Adzan"
                  type="number"
                  value={alarmForm.offsetMinutes}
                  onChange={(e) => setAlarmForm({ ...alarmForm, offsetMinutes: parseInt(e.target.value) })}
                  inputProps={{ min: 1, max: 60 }}
                  helperText="Berapa menit sebelum waktu sholat alarm akan berbunyi"
                />
              )}

              <FormControl fullWidth>
                <InputLabel>Suara Alarm</InputLabel>
                <Select
                  value={alarmForm.sound}
                  label="Suara Alarm"
                  onChange={(e) => setAlarmForm({ ...alarmForm, sound: e.target.value })}
                >
                  {DEFAULT_SOUNDS.map(sound => (
                    <MenuItem key={sound.value} value={sound.value}>
                      {sound.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box>
                <Typography gutterBottom>
                  Volume: {alarmForm.volume}%
                </Typography>
                <Slider
                  value={alarmForm.volume}
                  onChange={(e, newValue) => setAlarmForm({ ...alarmForm, volume: newValue as number })}
                  min={0}
                  max={100}
                  valueLabelDisplay="auto"
                />
              </Box>

              <TextField
                label="Durasi (detik)"
                type="number"
                value={alarmForm.duration}
                onChange={(e) => setAlarmForm({ ...alarmForm, duration: parseInt(e.target.value) })}
                inputProps={{ min: 5, max: 300 }}
                helperText="Lama alarm berbunyi dalam detik"
              />

              <Box display="flex" alignItems="center" gap={2}>
                <Switch
                  checked={alarmForm.enabled}
                  onChange={(e) => setAlarmForm({ ...alarmForm, enabled: e.target.checked })}
                  color="primary"
                />
                <Typography>Aktifkan alarm ini</Typography>
              </Box>

              <Button
                variant="outlined"
                startIcon={<PlayArrow />}
                onClick={handleTestSound}
                fullWidth
              >
                Tes Suara
              </Button>

              {prayerTimes && alarmForm.prayerTime && (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
                  <Typography variant="body2" gutterBottom>
                    Preview Waktu Alarm:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {getAlarmTime(
                      alarmForm.prayerTime, 
                      alarmForm.alarmType === 'pra-adzan' ? alarmForm.offsetMinutes : 0,
                      alarmForm.alarmType
                    )}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {alarmForm.alarmType === 'pra-adzan' 
                      ? `${alarmForm.offsetMinutes} menit sebelum ${PRAYER_NAMES[alarmForm.prayerTime as keyof typeof PRAYER_NAMES]}`
                      : `Tepat waktu ${PRAYER_NAMES[alarmForm.prayerTime as keyof typeof PRAYER_NAMES]}`
                    }
                  </Typography>
                </Paper>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAlarmDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              onClick={handleSaveAlarm} 
              variant="contained"
              disabled={!alarmForm.sound}
            >
              {editingAlarm ? 'Update' : 'Simpan'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </div>
  );
}