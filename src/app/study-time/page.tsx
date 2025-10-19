'use client';
import { useState, useMemo } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Alert,
  Menu,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  PlayArrow,
  MoreVert,
  ContentCopy,
  ClearAll,
  Schedule
} from '@mui/icons-material';
import Navbar from '../../components/Navbar';
import { useStudyTime } from '../../hooks/useStudyTime';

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
      id={`study-tabpanel-${index}`}
      aria-labelledby={`study-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const DAYS = [
  { id: 0, name: 'Minggu', short: 'Min' },
  { id: 1, name: 'Senin', short: 'Sen' },
  { id: 2, name: 'Selasa', short: 'Sel' },
  { id: 3, name: 'Rabu', short: 'Rab' },
  { id: 4, name: 'Kamis', short: 'Kam' },
  { id: 5, name: 'Jumat', short: 'Jum' },
  { id: 6, name: 'Sabtu', short: 'Sab' }
];

const DEFAULT_SOUNDS = [
  { value: '/alarm/adzan.mp3', label: 'Adzan' },
  { value: '/alarm/pra-adzan.mp3', label: 'Pra-Adzan' },
  { value: '/alarm/bell.mp3', label: 'Bell Sekolah' },
  { value: '/alarm/chime.mp3', label: 'Chime' },
  { value: '/alarm/notification.mp3', label: 'Notifikasi' }
];

export default function StudyTime() {
  const {
    studyAlarms,
    loading,
    addStudyAlarm,
    updateStudyAlarm,
    deleteStudyAlarm,
    toggleAlarm,
    copyDayAlarms,
    clearDayAlarms,
    testAlarmSound
  } = useStudyTime();

  const [selectedTab, setSelectedTab] = useState(new Date().getDay());
  const [alarmDialogOpen, setAlarmDialogOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<any>(null);
  const [dayMenuAnchor, setDayMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDayForMenu, setSelectedDayForMenu] = useState<number | null>(null);

  // Alarm form state
  const [alarmForm, setAlarmForm] = useState({
    day: selectedTab,
    time: '07:00',
    label: '',
    sound: '/alarm/adzan.mp3',
    volume: 80,
    duration: 30,
    enabled: true,
    repeatWeekly: true,
    notificationBefore: 5
  });

  const handleAddAlarm = () => {
    setAlarmForm({
      day: selectedTab,
      time: '07:00',
      label: '',
      sound: '/alarm/adzan.mp3',
      volume: 80,
      duration: 30,
      enabled: true,
      repeatWeekly: true,
      notificationBefore: 5
    });
    setEditingAlarm(null);
    setAlarmDialogOpen(true);
  };

  const handleEditAlarm = (alarm: any) => {
    setAlarmForm({
      day: alarm.day,
      time: alarm.time,
      label: alarm.label,
      sound: alarm.sound,
      volume: alarm.volume,
      duration: alarm.duration,
      enabled: alarm.enabled,
      repeatWeekly: alarm.repeatWeekly,
      notificationBefore: alarm.notificationBefore
    });
    setEditingAlarm(alarm);
    setAlarmDialogOpen(true);
  };

  const handleSaveAlarm = () => {
    if (editingAlarm) {
      updateStudyAlarm(editingAlarm.id, alarmForm);
    } else {
      addStudyAlarm(alarmForm);
    }
    setAlarmDialogOpen(false);
  };

  const handleTestSound = () => {
    testAlarmSound(alarmForm.sound, alarmForm.volume);
  };

  const handleDayMenuOpen = (event: React.MouseEvent<HTMLElement>, day: number) => {
    setDayMenuAnchor(event.currentTarget);
    setSelectedDayForMenu(day);
  };

  const handleDayMenuClose = () => {
    setDayMenuAnchor(null);
    setSelectedDayForMenu(null);
  };

  const handleCopyDay = (targetDay: number) => {
    if (selectedDayForMenu !== null) {
      copyDayAlarms(selectedDayForMenu, targetDay);
    }
    handleDayMenuClose();
  };

  const handleClearDay = () => {
    if (selectedDayForMenu !== null) {
      clearDayAlarms(selectedDayForMenu);
    }
    handleDayMenuClose();
  };

  const currentDayAlarms = studyAlarms[selectedTab] || [];
  const enabledAlarmsCount = currentDayAlarms.filter((alarm: any) => alarm.enabled).length;

  // Statistics
  const stats = useMemo(() => {
    const allAlarms = Object.values(studyAlarms).flat();
    const totalAlarms = allAlarms.length;
    const enabledAlarms = allAlarms.filter((alarm: any) => alarm.enabled).length;
    const weeklyAlarms = allAlarms.filter((alarm: any) => alarm.repeatWeekly).length;
    
    return { totalAlarms, enabledAlarms, weeklyAlarms };
  }, [studyAlarms]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
          <Typography>Loading...</Typography>
        </Container>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Jadwal Alarm Belajar
          </Typography>
          
          {/* Statistics */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="primary">
                  {stats.totalAlarms}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Alarm
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {stats.enabledAlarms}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Alarm Aktif
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h4" color="secondary">
                  {stats.weeklyAlarms}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Repeat Mingguan
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Day Tabs */}
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Jadwal Harian - {DAYS[selectedTab].name}
              </Typography>
              
              <Box display="flex" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<ContentCopy />}
                  onClick={(e) => handleDayMenuOpen(e, selectedTab)}
                >
                  Copy Jadwal
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleAddAlarm}
                >
                  Tambah Alarm
                </Button>
              </Box>
            </Box>

            <Tabs
              value={selectedTab}
              onChange={(e, newValue) => setSelectedTab(newValue)}
              variant="scrollable"
              scrollButtons="auto"
            >
              {DAYS.map(day => (
                <Tab 
                  key={day.id}
                  label={
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="body2">{day.short}</Typography>
                      <Chip 
                        label={studyAlarms[day.id]?.length || 0}
                        size="small"
                        color={day.id === selectedTab ? "primary" : "default"}
                        variant={day.id === selectedTab ? "filled" : "outlined"}
                      />
                    </Box>
                  }
                />
              ))}
            </Tabs>

            {/* Day Content */}
            <TabPanel value={selectedTab} index={selectedTab}>
              {currentDayAlarms.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 6, textAlign: 'center' }}>
                  <Schedule sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="textSecondary" gutterBottom>
                    Belum ada alarm untuk {DAYS[selectedTab].name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                    Tambah alarm untuk mengatur jadwal belajar dan kegiatan sekolah
                  </Typography>
                  <Button 
                    variant="contained" 
                    startIcon={<Add />}
                    onClick={handleAddAlarm}
                  >
                    Tambah Alarm Pertama
                  </Button>
                </Paper>
              ) : (
                <Box>
                  {/* Day Summary */}
                  <Alert 
                    severity="info" 
                    sx={{ mb: 3 }}
                    action={
                      <Box display="flex" gap={1}>
                        <Chip 
                          label={`${enabledAlarmsCount} Aktif`}
                          size="small"
                          color={enabledAlarmsCount > 0 ? "success" : "default"}
                        />
                        <Chip 
                          label={`${currentDayAlarms.length} Total`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    }
                  >
                    <Typography variant="body2">
                      {DAYS[selectedTab].name} memiliki {currentDayAlarms.length} alarm 
                      ({enabledAlarmsCount} aktif)
                    </Typography>
                  </Alert>

                  {/* Alarm List */}
                  <List>
                    {currentDayAlarms.map((alarm: any, index: number) => (
                      <ListItem
                        key={alarm.id}
                        divider={index < currentDayAlarms.length - 1}
                        sx={{
                          bgcolor: alarm.enabled ? 'background.paper' : 'action.hover',
                          borderLeft: alarm.enabled ? '4px solid' : '4px solid transparent',
                          borderColor: alarm.enabled ? 'primary.main' : 'transparent'
                        }}
                      >
                        <ListItemText
                          primaryTypographyProps={{ component: 'div' }}
                          secondaryTypographyProps={{ component: 'div' }}
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <Typography variant="h6">
                                {alarm.time}
                              </Typography>
                              <Chip 
                                label={alarm.repeatWeekly ? "Mingguan" : "Sekali"} 
                                size="small"
                                variant="outlined"
                              />
                              {alarm.notificationBefore > 0 && (
                                <Chip 
                                  label={`Notif ${alarm.notificationBefore}m`} 
                                  size="small"
                                  color="secondary"
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body1" fontWeight="medium" component="span">
                                {alarm.label}
                              </Typography>
                              <Typography variant="body2" color="textSecondary" component="span">
                                {DEFAULT_SOUNDS.find(s => s.value === alarm.sound)?.label || alarm.sound} 
                                • Volume: {alarm.volume}% • Durasi: {alarm.duration}s
                              </Typography>
                            </Box>
                          }
                        />
                        <ListItemSecondaryAction>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Switch
                              checked={alarm.enabled}
                              onChange={(e) => toggleAlarm(alarm.id, e.target.checked)}
                              color="primary"
                            />
                            <IconButton 
                              size="small"
                              onClick={() => testAlarmSound(alarm.sound, alarm.volume)}
                            >
                              <PlayArrow />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              onClick={() => handleEditAlarm(alarm)}
                            >
                              <Edit />
                            </IconButton>
                            <IconButton 
                              size="small" 
                              onClick={() => deleteStudyAlarm(alarm.id)}
                            >
                              <Delete />
                            </IconButton>
                          </Box>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </TabPanel>
          </CardContent>
        </Card>

        {/* Add/Edit Alarm Dialog */}
        <Dialog 
          open={alarmDialogOpen} 
          onClose={() => setAlarmDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            {editingAlarm ? 'Edit Alarm Belajar' : 'Tambah Alarm Belajar'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }} display="flex" flexDirection="column" gap={3}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Waktu"
                    type="time"
                    value={alarmForm.time}
                    onChange={(e) => setAlarmForm({ ...alarmForm, time: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Hari</InputLabel>
                    <Select
                      value={alarmForm.day}
                      label="Hari"
                      onChange={(e) => setAlarmForm({ ...alarmForm, day: e.target.value as number })}
                    >
                      {DAYS.map(day => (
                        <MenuItem key={day.id} value={day.id}>
                          {day.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Label / Deskripsi Alarm"
                    value={alarmForm.label}
                    onChange={(e) => setAlarmForm({ ...alarmForm, label: e.target.value })}
                    placeholder="Contoh: Masuk Kelas, Istirahat, Pulang Sekolah, dll."
                    fullWidth
                    helperText="Berikan deskripsi yang jelas untuk alarm ini"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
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
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Notifikasi Sebelum (menit)"
                    type="number"
                    value={alarmForm.notificationBefore}
                    onChange={(e) => setAlarmForm({ ...alarmForm, notificationBefore: parseInt(e.target.value) || 0 })}
                    inputProps={{ min: 0, max: 60 }}
                    helperText="0 untuk tidak ada notifikasi"
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12}>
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
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Durasi Alarm (detik)"
                    type="number"
                    value={alarmForm.duration}
                    onChange={(e) => setAlarmForm({ ...alarmForm, duration: parseInt(e.target.value) || 30 })}
                    inputProps={{ min: 5, max: 300 }}
                    helperText="Lama alarm berbunyi"
                    fullWidth
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box display="flex" flexDirection="column" gap={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Switch
                        checked={alarmForm.enabled}
                        onChange={(e) => setAlarmForm({ ...alarmForm, enabled: e.target.checked })}
                        color="primary"
                      />
                      <Typography>Aktifkan Alarm</Typography>
                    </Box>
                    
                    <Box display="flex" alignItems="center" gap={1}>
                      <Switch
                        checked={alarmForm.repeatWeekly}
                        onChange={(e) => setAlarmForm({ ...alarmForm, repeatWeekly: e.target.checked })}
                        color="secondary"
                      />
                      <Typography>Repeat Mingguan</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              <Button
                variant="outlined"
                startIcon={<PlayArrow />}
                onClick={handleTestSound}
                fullWidth
                sx={{ mt: 2 }}
              >
                Tes Suara Alarm
              </Button>

              {/* Preview */}
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
                <Typography variant="body2" gutterBottom>
                  Preview Alarm:
                </Typography>
                <Typography variant="body1" fontWeight="bold">
                  {alarmForm.time} - {alarmForm.label || '(Belum ada label)'}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {DAYS[alarmForm.day].name} • {alarmForm.repeatWeekly ? 'Repeat Mingguan' : 'Sekali'}
                  {alarmForm.notificationBefore > 0 && ` • Notifikasi ${alarmForm.notificationBefore} menit sebelum`}
                </Typography>
              </Paper>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAlarmDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              onClick={handleSaveAlarm} 
              variant="contained"
              disabled={!alarmForm.time || !alarmForm.label}
            >
              {editingAlarm ? 'Update' : 'Simpan'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Day Operations Menu */}
        <Menu
          anchorEl={dayMenuAnchor}
          open={Boolean(dayMenuAnchor)}
          onClose={handleDayMenuClose}
        >
          <MenuItem disabled>
            <Typography variant="body2" color="textSecondary">
              Copy jadwal {selectedDayForMenu !== null ? DAYS[selectedDayForMenu].name : ''} ke:
            </Typography>
          </MenuItem>
          <Divider />
          {DAYS.filter(day => day.id !== selectedDayForMenu).map(day => (
            <MenuItem key={day.id} onClick={() => handleCopyDay(day.id)}>
              <ContentCopy sx={{ mr: 1, fontSize: 20 }} />
              {day.name}
            </MenuItem>
          ))}
          <Divider />
          <MenuItem onClick={handleClearDay} sx={{ color: 'error.main' }}>
            <ClearAll sx={{ mr: 1, fontSize: 20 }} />
            Hapus Semua Alarm Hari Ini
          </MenuItem>
        </Menu>
      </Container>
    </div>
  );
}