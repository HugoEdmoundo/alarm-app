'use client';
import { useState, useRef, useCallback } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Switch,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Paper,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Chip,
  Grid,
  Tab,
  Tabs
} from '@mui/material';
import {
  PlayArrow,
  Delete,
  Upload,
  VolumeUp,
  Settings,
  MusicNote,
  Notifications,
  School
} from '@mui/icons-material';
import Navbar from '../../components/Navbar';
import { useAudio } from '../../hooks/useAudio';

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
      id={`audio-tabpanel-${index}`}
      aria-labelledby={`audio-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function AudioSettings() {
  const {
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
  } = useAudio();

  const [selectedTab, setSelectedTab] = useState(0);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      await addAudioFile(file);
      setUploadDialogOpen(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Gagal mengupload file');
    } finally {
      setUploading(false);
    }
  };

  const handleTestAllCategory = (category: string) => {
    const categoryFiles = getAudioByCategory(category);
    if (categoryFiles.length > 0) {
      testAudio(categoryFiles[0].path, 50);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'adhan': return <MusicNote />;
      case 'bells': return <School />;
      case 'notifications': return <Notifications />;
      case 'custom': return <Upload />;
      default: return <MusicNote />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'adhan': return 'primary';
      case 'bells': return 'secondary';
      case 'notifications': return 'success';
      case 'custom': return 'warning';
      default: return 'default';
    }
  };

  const categories = ['adhan', 'bells', 'notifications', 'custom'];
  const customAudioFiles = getAudioByCategory('custom');

  // Check current silent mode status
  const silentActive = isSilentMode();

  return (
    <div>
      <Navbar />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Pengaturan Audio & Suara
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Kelola suara alarm, volume, dan pengaturan audio lainnya
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Main Settings */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  <Settings sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Pengaturan Umum
                </Typography>

                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                  <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)}>
                    <Tab label="Volume & Device" />
                    <Tab label="Silent Mode" />
                    <Tab label="Suara Bawaan" />
                    <Tab label="Suara Custom" />
                  </Tabs>
                </Box>

                {/* Volume & Device Tab */}
                <TabPanel value={selectedTab} index={0}>
                  <Box display="flex" flexDirection="column" gap={3}>
                    <Box>
                      <Typography gutterBottom>
                        Volume Global: {settings.globalVolume}%
                      </Typography>
                      <Slider
                        value={settings.globalVolume}
                        onChange={(e, newValue) => updateSettings({ globalVolume: newValue as number })}
                        min={0}
                        max={100}
                        valueLabelDisplay="auto"
                      />
                      <Typography variant="body2" color="textSecondary">
                        Volume utama untuk semua alarm (dapat ditimpa per alarm)
                      </Typography>
                    </Box>

                    <FormControl fullWidth>
                      <InputLabel>Output Device</InputLabel>
                      <Select
                        value={settings.outputDevice}
                        label="Output Device"
                        onChange={(e) => updateSettings({ outputDevice: e.target.value })}
                      >
                        <MenuItem value="default">Default Speaker</MenuItem>
                        {availableOutputDevices.map(device => (
                          <MenuItem key={device.deviceId} value={device.deviceId}>
                            {device.label || `Speaker ${device.deviceId.slice(0, 8)}`}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <Button
                      variant="outlined"
                      onClick={refreshDevices}
                      size="small"
                    >
                      Refresh Device List
                    </Button>

                    <Box display="flex" alignItems="center" gap={1}>
                      <Switch
                        checked={settings.offlineMode}
                        onChange={(e) => updateSettings({ offlineMode: e.target.checked })}
                        color="primary"
                      />
                      <Box>
                        <Typography>Mode Offline</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Gunakan cache audio tanpa koneksi internet
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </TabPanel>

                {/* Silent Mode Tab */}
                <TabPanel value={selectedTab} index={1}>
                  <Box display="flex" flexDirection="column" gap={3}>
                    <Alert 
                      severity={silentActive ? "warning" : "info"}
                      action={
                        <Chip 
                          label={silentActive ? "AKTIF" : "NONAKTIF"} 
                          color={silentActive ? "warning" : "default"}
                          size="small"
                        />
                      }
                    >
                      <Typography variant="body2">
                        {silentActive 
                          ? "Silent mode sedang aktif - alarm akan dibisukan"
                          : "Silent mode tidak aktif - semua alarm normal"
                        }
                      </Typography>
                    </Alert>

                    <Box display="flex" alignItems="center" gap={1}>
                      <Switch
                        checked={settings.autoSilent}
                        onChange={(e) => updateSettings({ autoSilent: e.target.checked })}
                        color="primary"
                      />
                      <Box>
                        <Typography>Aktifkan Auto Silent Mode</Typography>
                        <Typography variant="body2" color="textSecondary">
                          Otomatis membisukan alarm pada jam tertentu
                        </Typography>
                      </Box>
                    </Box>

                    {settings.autoSilent && (
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            label="Mulai Silent"
                            type="time"
                            value={settings.silentStart}
                            onChange={(e) => updateSettings({ silentStart: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            label="Selesai Silent"
                            type="time"
                            value={settings.silentEnd}
                            onChange={(e) => updateSettings({ silentEnd: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                          />
                        </Grid>
                      </Grid>
                    )}

                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
                      <Typography variant="body2" gutterBottom>
                        Jadwal Silent Mode:
                      </Typography>
                      <Typography variant="body1">
                        {settings.silentStart} - {settings.silentEnd}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Pada jam ini, volume alarm akan otomatis dikurangi 80%
                      </Typography>
                    </Paper>
                  </Box>
                </TabPanel>

                {/* Default Sounds Tab */}
                <TabPanel value={selectedTab} index={2}>
                  <Box display="flex" flexDirection="column" gap={2}>
                    {categories.filter(cat => cat !== 'custom').map(category => (
                      <Paper key={category} variant="outlined" sx={{ p: 2 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getCategoryIcon(category)}
                            <Typography variant="h6" textTransform="capitalize">
                              {category === 'adhan' ? 'Adzan' : 
                               category === 'bells' ? 'Bell Sekolah' : 
                               'Notifikasi'}
                            </Typography>
                            <Chip 
                              label={getAudioByCategory(category).length} 
                              size="small" 
                              color={getCategoryColor(category) as any}
                            />
                          </Box>
                          <Button
                            size="small"
                            startIcon={<PlayArrow />}
                            onClick={() => handleTestAllCategory(category)}
                          >
                            Test All
                          </Button>
                        </Box>

                        <List dense>
                          {getAudioByCategory(category).map((file, index) => (
                            <ListItem key={file.path} divider={index < getAudioByCategory(category).length - 1}>
                              <ListItemText
                                primary={file.name}
                                secondary={file.path}
                              />
                              <ListItemSecondaryAction>
                                <IconButton
                                  size="small"
                                  onClick={() => testAudio(file.path, 50)}
                                >
                                  <PlayArrow />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    ))}
                  </Box>
                </TabPanel>

                {/* Custom Sounds Tab */}
                <TabPanel value={selectedTab} index={3}>
                  <Box display="flex" flexDirection="column" gap={3}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6">
                        Suara Custom
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<Upload />}
                        onClick={() => setUploadDialogOpen(true)}
                      >
                        Upload Suara Baru
                      </Button>
                    </Box>

                    {customAudioFiles.length === 0 ? (
                      <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
                        <Upload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                        <Typography variant="h6" color="textSecondary" gutterBottom>
                          Belum ada suara custom
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                          Upload file audio MP3, WAV untuk digunakan sebagai alarm
                        </Typography>
                        <Button 
                          variant="contained"
                          onClick={() => setUploadDialogOpen(true)}
                        >
                          Upload File Pertama
                        </Button>
                      </Paper>
                    ) : (
                      <List>
                        {customAudioFiles.map((file, index) => (
                          <ListItem
                            key={file.path}
                            divider={index < customAudioFiles.length - 1}
                          >
                            <ListItemText
                              primary={file.name}
                              secondary={file.path}
                            />
                            <ListItemSecondaryAction>
                              <Box display="flex" gap={1}>
                                <IconButton
                                  size="small"
                                  onClick={() => testAudio(file.path, 50)}
                                >
                                  <PlayArrow />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => deleteAudioFile(file.name)}
                                  color="error"
                                >
                                  <Delete />
                                </IconButton>
                              </Box>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    )}

                    <Alert severity="info">
                      <Typography variant="body2">
                        Format yang didukung: MP3, WAV, OGG
                        <br />
                        Ukuran maksimal: 5MB per file
                      </Typography>
                    </Alert>
                  </Box>
                </TabPanel>
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar - Quick Actions & Status */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Status Sistem
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Volume Global:</Typography>
                    <Chip 
                      label={`${settings.globalVolume}%`} 
                      size="small"
                      color={settings.globalVolume > 80 ? "success" : "default"}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Silent Mode:</Typography>
                    <Chip 
                      label={silentActive ? "AKTIF" : "NONAKTIF"} 
                      size="small"
                      color={silentActive ? "warning" : "default"}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Output Device:</Typography>
                    <Chip 
                      label={settings.outputDevice === 'default' ? "Default" : "Custom"} 
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Total Suara:</Typography>
                    <Chip 
                      label={audioFiles.length} 
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Test
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Button
                    variant="outlined"
                    startIcon={<VolumeUp />}
                    onClick={() => testAudio('bells/bell-1.mp3', 50)}
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Test Bell Sekolah
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<MusicNote />}
                    onClick={() => testAudio('adhan/dzuhur.mp3', 50)}
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Test Adzan
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Notifications />}
                    onClick={() => testAudio('notifications/chime.mp3', 50)}
                    fullWidth
                    sx={{ justifyContent: 'flex-start' }}
                  >
                    Test Notifikasi
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Upload Dialog */}
        <Dialog 
          open={uploadDialogOpen} 
          onClose={() => setUploadDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Upload Suara Custom
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }} display="flex" flexDirection="column" gap={3}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="audio/*"
                style={{ display: 'none' }}
              />

              <Paper 
                variant="outlined" 
                sx={{ 
                  p: 4, 
                  textAlign: 'center',
                  borderStyle: 'dashed',
                  cursor: 'pointer'
                }}
                onClick={handleUploadClick}
              >
                <Upload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Klik untuk memilih file
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Drag & drop file audio atau klik untuk browse
                  <br />
                  MP3, WAV, OGG • Maks. 5MB
                </Typography>
              </Paper>

              {uploadError && (
                <Alert severity="error">
                  {uploadError}
                </Alert>
              )}

              {uploading && (
                <Alert severity="info">
                  Mengupload file...
                </Alert>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setUploadDialogOpen(false)}>
              Batal
            </Button>
            <Button 
              onClick={handleUploadClick}
              variant="contained"
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Pilih File'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </div>
  );
}