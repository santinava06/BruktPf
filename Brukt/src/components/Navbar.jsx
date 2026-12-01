import { usePreferences } from '../context/PreferencesContext';
import React, { useState, useEffect, useCallback } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import Popover from '@mui/material/Popover';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import GroupIcon from '@mui/icons-material/Group';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PeopleIcon from '@mui/icons-material/People';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import LockIcon from '@mui/icons-material/Lock';
import LogoutIcon from '@mui/icons-material/Logout';
import EmailIcon from '@mui/icons-material/Email';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/logoSinFondo.png';
import UserProfileMenu from './UserProfileMenu';
import AppTabs from './ui/AppTabs';
import { getPendingInvitations, acceptInvitation, rejectInvitation } from '../services/groups';
import { getPendingRequests, acceptFriendRequest, deleteFriendship } from '../services/friends';
import { isAndroidRuntime } from '../config/runtime';

const navTabs = [
  { label: 'Personal', path: '/personal-expenses', icon: <ReceiptLongIcon fontSize="small" /> },
  { label: 'Mis Grupos', path: '/groups', icon: <GroupIcon fontSize="small" /> },
  { label: 'Amigos', path: '/friends', icon: <PeopleIcon fontSize="small" /> },
];

function Navbar() {
  const { settings } = usePreferences();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isAndroid = isAndroidRuntime();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [groupInvitations, setGroupInvitations] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [notifAnchor, setNotifAnchor] = useState(null);

  const fetchNotifications = useCallback(async () => {
    if (!user || !settings.notifications_enabled) { setGroupInvitations([]); setFriendRequests([]); return; }
    try {
      const [invRes, reqRes] = await Promise.allSettled([
        getPendingInvitations(),
        getPendingRequests()
      ]);
      if (invRes.status === 'fulfilled' && invRes.value) {
        const invList = invRes.value.invitations || invRes.value || [];
        setGroupInvitations(Array.isArray(invList) ? invList : []);
      }
      if (reqRes.status === 'fulfilled' && reqRes.value) {
        const reqList = reqRes.value.requests || reqRes.value || [];
        setFriendRequests(Array.isArray(reqList) ? reqList : []);
      }
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  }, [user, settings.notifications_enabled]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  if (['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname)) {
    return null;
  }

  const totalNotifs = groupInvitations.length + friendRequests.length;

  const handleNotifClick = (e) => setNotifAnchor(e.currentTarget);
  const handleNotifClose = () => setNotifAnchor(null);
  const handleMobileNav = (path) => { setMobileOpen(false); navigate(path); };
  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const drawerItems = [
    ...navTabs,
    { label: 'Mi Perfil', path: '/profile', icon: <PersonIcon fontSize="small" /> },
    { label: 'Configuración', path: '/settings', icon: <SettingsIcon fontSize="small" /> },
    { label: 'Cambiar Contraseña', path: '/change-password', icon: <LockIcon fontSize="small" /> },
  ];

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: `1px solid ${theme.palette.divider}`,
          zIndex: 1100,
        }}
      >
        <Toolbar
          sx={{
            minHeight: '48px !important',
            height: '48px',
            px: { xs: 2, md: 3 },
            justifyContent: 'space-between',
            maxWidth: 1120,
            mx: 'auto',
            width: '100%',
          }}
        >
          {/* Left: Logo */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              userSelect: 'none',
              gap: 1,
            }}
            onClick={() => navigate(user ? '/personal-expenses' : '/')}
          >
            <img
              src={logo}
              alt="Brukt"
              style={{ height: isAndroid ? '32px' : '28px', objectFit: 'contain' }}
            />
            {!isAndroid && <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.125rem', color: 'text.primary' }}>Brukt</Typography>}
          </Box>

          {/* Center: Tabs (Desktop) */}
          {user && !isMobile && !isAndroid && (
            <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', height: '100%' }}>
              <AppTabs tabs={navTabs} />
            </Box>
          )}

          {/* Right */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {user ? (
              <>
                <Tooltip title="Notificaciones">
                  <IconButton onClick={handleNotifClick} size="small">
                    <Badge badgeContent={totalNotifs} color="error" variant="dot" invisible={totalNotifs === 0}>
                      <NotificationsIcon fontSize="small" />
                    </Badge>
                  </IconButton>
                </Tooltip>
                <UserProfileMenu />
                {isMobile && !isAndroid && (
                  <IconButton onClick={() => setMobileOpen(true)} aria-label="Abrir menú" size="small">
                    <MenuIcon fontSize="small" />
                  </IconButton>
                )}
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Button color="inherit" onClick={() => navigate('/login')} sx={{ fontSize: '0.8125rem' }}>
                  Iniciar Sesión
                </Button>
                <Button variant="contained" size="small" onClick={() => navigate('/register')}>
                  Registrarse
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={handleNotifClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 320, maxHeight: 400, p: 1.5, mt: 1 } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, px: 0.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Notificaciones</Typography>
          {totalNotifs > 0 && <Badge badgeContent={totalNotifs} color="error" size="small" />}
        </Box>

        {totalNotifs === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
            <Typography variant="body2">Sin notificaciones</Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {groupInvitations.map((inv) => (
              <Card key={inv.id} variant="outlined" sx={{ borderRadius: 1 }}>
                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <EmailIcon color="primary" fontSize="small" sx={{ mt: 0.25 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        Invitación a {inv.group?.nombre || 'un grupo'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        De: {inv.invited_by?.nombre || inv.invited_by?.email}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                        <Button size="small" variant="contained" disableElevation
                          onClick={async () => { await acceptInvitation(inv.id); fetchNotifications(); }}
                          sx={{ textTransform: 'none', py: 0.25, px: 1.5, fontSize: '0.75rem' }}
                        >Aceptar</Button>
                        <Button size="small" variant="outlined" color="error"
                          onClick={async () => { await rejectInvitation(inv.id); fetchNotifications(); }}
                          sx={{ textTransform: 'none', py: 0.25, px: 1.5, fontSize: '0.75rem' }}
                        >Rechazar</Button>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
            {friendRequests.map((req) => (
              <Card key={req.id} variant="outlined" sx={{ borderRadius: 1 }}>
                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <PeopleIcon color="primary" fontSize="small" sx={{ mt: 0.25 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>Solicitud de Amistad</Typography>
                      <Typography variant="caption" color="text.secondary">
                        De: {req.sender_nombre || req.sender_email || req.email || 'Un usuario'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, mt: 1 }}>
                        <Button size="small" variant="contained" disableElevation
                          onClick={async () => { await acceptFriendRequest(req.id); fetchNotifications(); }}
                          sx={{ textTransform: 'none', py: 0.25, px: 1.5, fontSize: '0.75rem' }}
                        >Aceptar</Button>
                        <Button size="small" variant="outlined" color="error"
                          onClick={async () => { await deleteFriendship(req.id); fetchNotifications(); }}
                          sx={{ textTransform: 'none', py: 0.25, px: 1.5, fontSize: '0.75rem' }}
                        >Rechazar</Button>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Popover>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 260, bgcolor: 'background.paper', borderLeft: '1px solid', borderColor: 'divider' } }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Menú</Typography>
          <IconButton onClick={() => setMobileOpen(false)} size="small" aria-label="Cerrar menú">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Divider />
        <List sx={{ px: 1 }}>
          {drawerItems.map((item) => (
            <ListItem
              key={item.path}
              onClick={() => handleMobileNav(item.path)}
              sx={{
                borderRadius: 1,
                mb: 0.25,
                cursor: 'pointer',
                bgcolor: isActive(item.path) ? 'action.selected' : 'transparent',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: isActive(item.path) ? 'primary.main' : 'text.secondary' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: isActive(item.path) ? 600 : 400,
                  fontSize: '0.875rem',
                  color: isActive(item.path) ? 'primary.main' : 'text.primary',
                }}
              />
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 0.5 }} />
        <List sx={{ px: 1 }}>
          <ListItem
            onClick={async () => { setMobileOpen(false); try { await signOut(); } catch (error) { window.alert(error.message); return; } navigate('/login', { replace: true }); }}
            sx={{ borderRadius: 1, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'error.main' }}><LogoutIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary="Cerrar Sesión" primaryTypographyProps={{ fontSize: '0.875rem', color: 'error.main' }} />
          </ListItem>
        </List>
      </Drawer>

      {user && isAndroid && (
        <Paper
          component="nav"
          elevation={4}
          aria-label="Navegación principal"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: theme.zIndex.appBar,
            borderTop: '1px solid',
            borderColor: 'divider',
            pb: 'env(safe-area-inset-bottom)',
          }}
        >
          <BottomNavigation
            showLabels
            value={navTabs.findIndex(tab => isActive(tab.path))}
            onChange={(_event, value) => navigate(navTabs[value].path)}
            sx={{ height: 64, bgcolor: 'background.paper' }}
          >
            {navTabs.map(tab => (
              <BottomNavigationAction
                key={tab.path}
                label={tab.label}
                icon={tab.icon}
                sx={{ minWidth: 0, '& .MuiBottomNavigationAction-label': { fontSize: '0.6875rem', mt: 0.25 } }}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </>
  );
}

export default Navbar;
