import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Switch,
  Menu,
  MenuItem,
  Chip,
  Fade,
  Tooltip
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Delete,
  AccessTime,
  VolumeUp,
  Alarm
} from '@mui/icons-material';
import { PrayerAlarm, StudyAlarm } from '../types';

interface AlarmCardProps {
  alarm: PrayerAlarm | StudyAlarm;
  onToggle: (alarmId: string, enabled: boolean) => void;
  onEdit: (alarm: PrayerAlarm | StudyAlarm) => void;
  onDelete: (alarmId: string) => void;
  type?: 'study' | 'prayer';
}

export default function AlarmCard({ 
  alarm, 
  onToggle, 
  onEdit, 
  onDelete,
  type = 'study'
}: AlarmCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>): void => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const getAlarmTypeColor = (): "primary" | "secondary" | "warning" => {
    if (type === 'prayer') {
      const prayerAlarm = alarm as PrayerAlarm;
      return prayerAlarm.alarmType === 'pra-adzan' ? 'warning' : 'primary';
    }
    return 'secondary';
  };

  return (
    <Fade in={true} timeout={500}>
      <Card 
        sx={{ 
          mb: 2,
          transition: 'all 0.3s ease',
          transform: isHovered ? 'translateY(-4px)' : 'none',
          boxShadow: isHovered ? '0 8px 16px rgba(0,0,0,0.1)' : 'var(--card-shadow)',
          borderRadius: 'var(--border-radius)',
          position: 'relative',
          overflow: 'visible',
          '&::before': alarm.enabled ? {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '4px',
            backgroundColor: type === 'prayer' ? 'var(--primary)' : 'var(--secondary)',
            borderTopLeftRadius: 'var(--border-radius)',
            borderBottomLeftRadius: 'var(--border-radius)'
          } : {}
        }} 
        className={alarm.enabled ? 'alarm-active' : ''}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box flex={1}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                {type === 'prayer' ? 
                  <Mosque sx={{ fontSize: 20, color: 'var(--primary)' }} /> : 
                  <Alarm sx={{ fontSize: 20, color: 'var(--secondary)' }} />
                }
                <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                  {type === 'study' 
                    ? (alarm as StudyAlarm).time 
                    : `${(alarm as PrayerAlarm).prayerTime} ${(alarm as PrayerAlarm).minutesBefore ? `(${(alarm as PrayerAlarm).minutesBefore}m sebelum)` : ''}`
                  }
                </Typography>
                <Chip 
                  label={type === 'study' ? 'Belajar' : ((alarm as PrayerAlarm).alarmType === 'pra-adzan' ? 'Pra-Adzan' : 'Adzan')}
                  size="small"
                  color={getAlarmTypeColor()}
                  sx={{ 
                    fontWeight: 500,
                    borderRadius: '12px',
                    height: '24px'
                  }}
                />
              </Box>
              
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <VolumeUp sx={{ fontSize: 16 }} />
                  {alarm.sound}
                </Typography>
                
                {type === 'study' && (
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                    {(alarm as StudyAlarm).label}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box display="flex" alignItems="center" gap={0.5}>
              <Tooltip title={alarm.enabled ? "Aktif" : "Nonaktif"}>
                <Switch
                  checked={alarm.enabled}
                  onChange={(e) => onToggle(alarm.id, e.target.checked)}
                  color={type === 'prayer' ? 'primary' : 'secondary'}
                  size="small"
                />
              </Tooltip>
              
              <IconButton onClick={handleMenuOpen} size="small">
                <MoreVert />
              </IconButton>
              
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem onClick={() => { onEdit(alarm); handleMenuClose(); }}>
                  <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
                </MenuItem>
                <MenuItem onClick={() => { onDelete(alarm.id); handleMenuClose(); }}>
                  <Delete fontSize="small" sx={{ mr: 1 }} /> Hapus
                </MenuItem>
              </Menu>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
}