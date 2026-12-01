import { useAuth } from '../hooks/useAuth';
import React, { useState } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockIcon from '@mui/icons-material/Lock';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { useShakeError } from '../hooks/useShakeError';
import { changePassword } from '../services/auth.js';

function ChangePassword() {
  const { logout } = useAuth();
  const [formData, setFormData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const shakeRef = useShakeError(error);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.currentPassword) { setError('La contraseña actual es requerida'); return; }
    if (!formData.newPassword) { setError('La nueva contraseña es requerida'); return; }
    if (formData.newPassword.length < 8) { setError('Debe tener al menos 8 caracteres'); return; }
    if (formData.newPassword !== formData.confirmPassword) { setError('Las contraseñas no coinciden'); return; }
    if (formData.currentPassword === formData.newPassword) { setError('La nueva debe ser diferente a la actual'); return; }
    setLoading(true);
    try {
      await changePassword(formData.currentPassword, formData.newPassword);
      setSnackbar({ open: true, message: 'Contraseña actualizada', severity: 'success' });
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Error al cambiar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
      <Container maxWidth="sm">
        <Paper ref={shakeRef} elevation={0} sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}>
          <Box display="flex" alignItems="center" mb={3}>
            <Button onClick={() => navigate('/groups')} startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none' }}>
              Volver
            </Button>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>Cambiar Contraseña</Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField fullWidth label="Contraseña Actual" name="currentPassword"
              type={showPasswords.current ? 'text' : 'password'} value={formData.currentPassword}
              onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPasswords(p => ({ ...p, current: !p.current }))} edge="end" size="small">
                      {showPasswords.current ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }} />

            <TextField fullWidth label="Nueva Contraseña" name="newPassword"
              type={showPasswords.new ? 'text' : 'password'} value={formData.newPassword}
              onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPasswords(p => ({ ...p, new: !p.new }))} edge="end" size="small">
                      {showPasswords.new ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }} />

            <TextField fullWidth label="Confirmar Nueva Contraseña" name="confirmPassword"
              type={showPasswords.confirm ? 'text' : 'password'} value={formData.confirmPassword}
              onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPasswords(p => ({ ...p, confirm: !p.confirm }))} edge="end" size="small">
                      {showPasswords.confirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }} />

            <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ py: 1.5, mb: 2 }}>
              {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
            </Button>

            <Button fullWidth variant="outlined" onClick={() => navigate('/groups')} sx={{ py: 1.5 }}>
              Cancelar
            </Button>
          </Box>
        </Paper>
      </Container>

      <Snackbar open={snackbar.open} autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default ChangePassword;
