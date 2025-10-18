'use client';

import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
  Container,
  Avatar
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications,
  AccessTime,
  Mosque,
  School,
  DarkMode,
  LightMode
} from '@mui/icons-material';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; 

export default function Navbar() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [darkMode, setDarkMode] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const router = useRouter();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNavigation = (path: string) => {
    router.push(path);
    handleMenuClose();
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    // Implement dark mode toggle logic here
    document.documentElement.classList.toggle('dark');
  };

  return (
    <AppBar position="sticky" elevation={0} sx={{ 
      backgroundColor: 'var(--card-bg)', 
      color: 'var(--foreground)',
      borderBottom: '1px solid rgba(0,0,0,0.1)'
    }}>
      <Container maxWidth="lg">
        <Toolbar sx={{ px: { xs: 0 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ 
              backgroundColor: 'var(--primary)', 
              width: 40, 
              height: 40,
              mr: 1
            }}>
              <AccessTime />
            </Avatar>
            <Typography variant="h6" component="div" sx={{ 
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, var(--primary) 30%, var(--secondary) 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Alarm App
            </Typography>
          </Box>

          {isMobile ? (
            <>
              <Box sx={{ flexGrow: 1 }} />
              <IconButton
                size="large"
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={handleMenuOpen}
              >
                <MenuIcon />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                sx={{ mt: 1 }}
              >
                <MenuItem onClick={() => handleNavigation('/')}>
                  <AccessTime sx={{ mr: 1 }} /> Dashboard
                </MenuItem>
                <MenuItem onClick={() => handleNavigation('/prayer-time')}>
                  <Mosque sx={{ mr: 1 }} /> Waktu Sholat
                </MenuItem>
                <MenuItem onClick={() => handleNavigation('/study-time')}>
                  <School sx={{ mr: 1 }} /> Waktu Belajar
                </MenuItem>
                <MenuItem onClick={toggleDarkMode}>
                  {darkMode ? <LightMode sx={{ mr: 1 }} /> : <DarkMode sx={{ mr: 1 }} />}
                  {darkMode ? 'Mode Terang' : 'Mode Gelap'}
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Box sx={{ flexGrow: 1, display: 'flex', ml: 4 }}>
                <Button 
                  color="inherit" 
                  onClick={() => handleNavigation('/')}
                  sx={{ 
                    mr: 2,
                    borderRadius: '8px',
                    '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                  }}
                  startIcon={<AccessTime />}
                >
                  Dashboard
                </Button>
                <Button 
                  color="inherit" 
                  onClick={() => handleNavigation('/prayer-time')}
                  sx={{ 
                    mr: 2,
                    borderRadius: '8px',
                    '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                  }}
                  startIcon={<Mosque />}
                >
                  Waktu Sholat
                </Button>
                <Button 
                  color="inherit" 
                  onClick={() => handleNavigation('/study-time')}
                  sx={{ 
                    mr: 2,
                    borderRadius: '8px',
                    '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                  }}
                  startIcon={<School />}
                >
                  Waktu Belajar
                </Button>
              </Box>
              <IconButton color="inherit" onClick={toggleDarkMode}>
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
              <IconButton color="inherit">
                <Notifications />
              </IconButton>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}