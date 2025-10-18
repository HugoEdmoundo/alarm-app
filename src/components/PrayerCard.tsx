import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  Switch
} from '@mui/material';
import {
  ExpandMore,
  ExpandLess,
  AccessTime
} from '@mui/icons-material';
import { PrayerAlarm } from '../types';

interface PrayerCardProps {
  prayerTime: string;
  time: string;
  alarms: PrayerAlarm[];
  onAlarmToggle: (alarmId: string, enabled: boolean) => void;
}

export default function PrayerCard({ prayerTime, time, alarms, onAlarmToggle }: PrayerCardProps) {
  const [expanded, setExpanded] = useState<boolean>(false);

  const activeAlarms = alarms.filter(alarm => alarm.enabled);

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h6" component="div">
              {prayerTime}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              <AccessTime sx={{ fontSize: 16, mr: 0.5 }} />
              {time}
            </Typography>
          </Box>
          
          <Box display="flex" alignItems="center" gap={1}>
            {activeAlarms.length > 0 && (
              <Chip 
                label={`${activeAlarms.length} Alarm`}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            <IconButton onClick={() => setExpanded(!expanded)}>
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          </Box>
        </Box>

        <Collapse in={expanded}>
          <Box sx={{ mt: 2 }}>
            {alarms.length === 0 ? (
              <Typography variant="body2" color="text.secondary" align="center">
                Tidak ada alarm yang diatur
              </Typography>
            ) : (
              <List dense>
                {alarms.map((alarm) => (
                  <ListItem key={alarm.id} divider>
                    <ListItemText
                      primary={`${alarm.alarmType === 'pra-adzan' ? 'Pra-Adzan' : 'Adzan'} ${alarm.minutesBefore ? `(${alarm.minutesBefore} menit sebelum)` : ''}`}
                      secondary={`Suara: ${alarm.sound}`}
                    />
                    <Switch
                      checked={alarm.enabled}
                      onChange={(e) => onAlarmToggle(alarm.id, e.target.checked)}
                      color="primary"
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}