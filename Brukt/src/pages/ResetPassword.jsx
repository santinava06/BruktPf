import React, { useState, useEffect } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockIcon from '@mui/icons-material/Lock';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useShakeError } from '../hooks/useShakeError';
import SuccessCheckmark from '../components/ui/SuccessCheckmark';
import { resetPassword } from '../services/auth.js';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState('');
  const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState({ new: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const shakeRef = useShakeError(error);

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (!tokenFromUrl) { setError('Token de recuperación no encontrado'); return; }
    setToken(tokenFromUrl);
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token) { setError('Token no válido'); return; }
    if (!formData.newPassword) { setError('La nueva contraseña es requerida'); return; }
    if (formData.newPassword.length < 8) { setError('Debe tener al menos 8 caracteres'); return; }
    if (formData.newPassword !== formData.confirmPassword) { setError('Las contraseñas no coinciden'); return; }
    setLoading(true);
    try {
      await resetPassword(token, formData.newPassword);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.message || 'Error al resetear la contraseña');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
        <Container maxWidth="sm">
          <Paper ref={shakeRef} elevation={0} sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}>
            <Alert severity="error" sx={{ mb: 2 }}>Token no válido o expirado</Alert>
            <Button fullWidth variant="contained" onClick={() => navigate('/login')} sx={{ py: 1.5 }}>
              Volver al Login
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
      <Container maxWidth="sm">
        <Paper ref={shakeRef} elevation={0} sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}>
          {!success ? (
            <>
              <Box display="flex" alignItems="center" mb={3}>
                <Button onClick={() => navigate('/login')} startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none' }}>
                  Volver
                </Button>
              </Box>

              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>Nueva Contraseña</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ingresa tu nueva contraseña para completar la recuperación.
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <Box component="form" onSubmit={handleSubmit}>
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

                <TextField fullWidth label="Confirmar Contraseña" name="confirmPassword"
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
                  {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
                </Button>

                <Button fullWidth variant="outlined" onClick={() => navigate('/login')} sx={{ py: 1.5 }}>
                  Cancelar
                </Button>
              </Box>
            </>
          ) : (
            <Box textAlign="center">
              <SuccessCheckmark size={64} sx={{ mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>¡Contraseña Actualizada!</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Serás redirigido al login en unos segundos.
              </Typography>
              <Button fullWidth variant="contained" onClick={() => navigate('/login')} sx={{ py: 1.5 }}>
                Ir al Login
              </Button>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
}

export default ResetPassword;
