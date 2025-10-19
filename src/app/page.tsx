'use client';
import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { PlayArrow, Stop, AccessTime, Notifications } from '@mui/icons-material';
import Navbar from '../components/Navbar';
import CountdownTimer from '../components/CountdownTimer';
import { useAlarmEngine } from '../hooks/useAlarmEngine';
import { usePrayerTime } from '../hooks/usePrayerTime';
import { useAlarm } from '../hooks/useAlarm';

export default function Dashboard() {
  const { currentAlarm, isPlaying, stopAlarm, activeAlarms } = useAlarmEngine();
  const { prayerTimes, location } = usePrayerTime();
  const { prayerAlarms, studyAlarms } = useAlarm();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getNextAlarm = () => {
    if (activeAlarms.length > 0) return activeAlarms[0];
    return null;
  };

  const getActiveAlarmCount = () => {
    const prayerCount = Object.values(prayerAlarms)
      .flat()
      .filter(alarm => alarm.enabled).length;
    
    const studyCount = Object.values(studyAlarms)
      .flat()
      .filter(alarm => alarm.enabled).length;

    return prayerCount + studyCount;
  };

  return (
    <div>
      <Navbar />
      
      {/* Alarm Alert Dialog */}
      <Dialog
        open={isPlaying && !!currentAlarm}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          🔔 Alarm Berbunyi
        </DialogTitle>
        <DialogContent>
          <Typography variant="h6" gutterBottom>
            {currentAlarm?.label}
          </Typography>
          <Typography color="textSecondary">
            Waktu: {currentTime?.toLocaleTimeString('id-ID') ?? '--:--:--'}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Stop />}
            onClick={stopAlarm}
          >
            Stop Alarm
          </Button>
        </DialogActions>
      </Dialog>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* Header with Current Time */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h2" component="div" gutterBottom>
            {currentTime?.toLocaleTimeString('id-ID') ?? '--:--:--'}
          </Typography>
          <Typography variant="h6" color="textSecondary">
            {currentTime?.toLocaleDateString('id-ID', { 
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }) ?? ''}
          </Typography>
          <Chip 
            label={`Lokasi: ${location?.city ?? 'Menunggu data'}`}
            variant="outlined"
            sx={{ mt: 1 }}
          />
        </Box>

        <Grid container spacing={3}>
          {/* Countdown to Next Alarm */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AccessTime sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Alarm Berikutnya
                </Typography>
                {getNextAlarm() ? (
                  <>
                    <Typography variant="h4" color="primary" gutterBottom>
                      <CountdownTimer targetTime={getNextAlarm()!.time} />
                    </Typography>
                    <Typography variant="body1">
                      {getNextAlarm()!.label}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {getNextAlarm()!.time.toLocaleTimeString('id-ID')}
                    </Typography>
                  </>
                ) : (
                  <Typography variant="body1" color="textSecondary">
                    Tidak ada alarm mendatang
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Active Alarms Summary */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Notifications sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Ringkasan Alarm
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
                  <Paper variant="outlined" sx={{ p: 2, minWidth: 100 }}>
                    <Typography variant="h4" color="primary">
                      {Object.values(prayerAlarms).flat().filter(a => a.enabled).length}
                    </Typography>
                    <Typography variant="body2">
                      Alarm Sholat
                    </Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 2, minWidth: 100 }}>
                    <Typography variant="h4" color="secondary">
                      {Object.values(studyAlarms).flat().filter(a => a.enabled).length}
                    </Typography>
                    <Typography variant="body2">
                      Alarm Belajar
                    </Typography>
                  </Paper>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Today's Prayer Times */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Waktu Sholat Hari Ini
                </Typography>
                {prayerTimes ? (
                  <Box>
                    {Object.entries(prayerTimes).map(([key, time]) => (
                      <Box key={key} sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        py: 1,
                        borderBottom: '1px solid',
                        borderColor: 'divider'
                      }}>
                        <Typography>
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </Typography>
                        <Typography fontWeight="bold">
                          {time}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography color="textSecondary">
                    Memuat waktu sholat...
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Upcoming Alarms List */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Alarm Mendatang
                </Typography>
                {activeAlarms.slice(0, 5).map((alarm, index) => (
                  <Box
                    key={alarm.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1,
                      borderBottom: index < activeAlarms.length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider'
                    }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {alarm.label}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {alarm.time.toLocaleTimeString('id-ID')}
                      </Typography>
                    </Box>
                    <Chip
                      label={alarm.type === 'prayer' ? 'Sholat' : 'Belajar'}
                      size="small"
                      color={alarm.type === 'prayer' ? 'primary' : 'secondary'}
                    />
                  </Box>
                ))}
                {activeAlarms.length === 0 && (
                  <Typography color="textSecondary" textAlign="center" sx={{ py: 2 }}>
                    Tidak ada alarm dalam 60 menit ke depan
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </div>
  );
}
