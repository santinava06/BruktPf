import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import CircularProgress from '@mui/material/CircularProgress';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useThemeMode } from '../hooks/useThemeMode';
import ThemeToggleIcon from '../components/ui/ThemeToggleIcon';
import { usePreferences } from '../context/PreferencesContext';
import CategoryManager from '../components/CategoryManager';
import { useNavigate } from 'react-router-dom';

function SettingsSection({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, mb: 2 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>{title}</Typography>
      {children}
    </Paper>
  );
}

function Settings() {
  const { mode, setMode } = useThemeMode();
  const navigate = useNavigate();

  const {settings,loading,error,update}=usePreferences();
  const [categoriesOpen,setCategoriesOpen]=useState(false);
  const [saving,setSaving]=useState(false);
  const [snackbar,setSnackbar]=useState({open:false,message:'',severity:'success'});
  const handleSettingChange=async(key,value)=>{
    setSaving(true);
    try{await update(key,value);setSnackbar({open:true,message:'Configuración actualizada',severity:'success'});}
    catch(e){setSnackbar({open:true,message:e.message,severity:'error'});}
    finally{setSaving(false);}
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <IconButton onClick={() => navigate('/groups')} aria-label="Volver">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>Configuración</Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}
      <SettingsSection title="Tema">
        <ToggleButtonGroup value={mode} exclusive fullWidth
          onChange={(_, newMode) => { if (newMode !== null) setMode(newMode); }}>
          <ToggleButton value="light">
            <ThemeToggleIcon size={18} forcedMode="light" sx={{ mr: 1 }} />Claro
          </ToggleButton>
          <ToggleButton value="dark">
            <ThemeToggleIcon size={18} forcedMode="dark" sx={{ mr: 1 }} />Oscuro
          </ToggleButton>
          <ToggleButton value="system">
            <ThemeToggleIcon size={18} forcedMode="system" sx={{ mr: 1 }} />Sistema
          </ToggleButton>
        </ToggleButtonGroup>
      </SettingsSection>

      <SettingsSection title="Notificaciones">
        <FormControlLabel
          control={<Switch checked={settings.notifications_enabled}
            onChange={(e) => handleSettingChange('notifications_enabled', e.target.checked)} disabled={saving} />}
          label="Avisos de invitaciones y solicitudes dentro de la app"
        />
      </SettingsSection>

      <SettingsSection title="Cuenta">
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" disabled={saving}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Moneda</Typography>
              <Select value={settings.currency}
                onChange={(e) => handleSettingChange('currency', e.target.value)}>
                <MenuItem value="ARS">Peso argentino (ARS)</MenuItem>
                <MenuItem value="EUR">Euro (€)</MenuItem>
                <MenuItem value="USD">Dólar (USD)</MenuItem>
                <MenuItem value="GBP">Libra (£)</MenuItem>
                <MenuItem value="MXN">Peso mexicano (MXN)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" disabled={saving}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Formato de fecha</Typography>
              <Select value={settings.date_format}
                onChange={(e) => handleSettingChange('date_format', e.target.value)}>
                <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </SettingsSection>

      <SettingsSection title="Privacidad">
        <FormControlLabel
          control={<Switch checked={settings.privacy_show_email}
            onChange={(e) => handleSettingChange('privacy_show_email', e.target.checked)} disabled={saving} />}
          label="Mostrar email a otros miembros"
        />
      </SettingsSection>

      <SettingsSection title="Categorías">
        <Button onClick={()=>setCategoriesOpen(true)}>Administrar categorías</Button>
      </SettingsSection>
      <CategoryManager open={categoriesOpen} onClose={()=>setCategoriesOpen(false)} />
      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default Settings;
