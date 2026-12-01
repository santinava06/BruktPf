import React, { useState } from 'react';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import EmailIcon from '@mui/icons-material/Email';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useShakeError } from '../hooks/useShakeError';
import SuccessCheckmark from '../components/ui/SuccessCheckmark';
import { forgotPassword } from '../services/auth.js';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resetUrl, setResetUrl] = useState('');
  const navigate = useNavigate();
  const shakeRef = useShakeError(error);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('El email es requerido'); return; }
    setLoading(true);
    try {
      const response = await forgotPassword(email);
      setSuccess(true);
      if (response.resetUrl) setResetUrl(response.resetUrl);
    } catch (err) {
      setError(err.message || 'Error al solicitar recuperación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
      <Container maxWidth="sm">
        <Paper ref={shakeRef} elevation={0} sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}>
          <Box display="flex" alignItems="center" mb={3}>
            <Button onClick={() => navigate('/login')} startIcon={<ArrowBackIcon />} sx={{ textTransform: 'none' }}>
              Volver
            </Button>
          </Box>

          {!success ? (
            <>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>Recuperar Contraseña</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ingresa tu email y te enviaremos un enlace para restablecer tu contraseña.
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <Box component="form" onSubmit={handleSubmit}>
                <TextField fullWidth label="Email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} required sx={{ mb: 2 }} />

                <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ py: 1.5, mb: 2 }}>
                  {loading ? 'Enviando...' : 'Enviar Enlace'}
                </Button>

                <Box sx={{ textAlign: 'center' }}>
                  <RouterLink to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                    <Typography variant="caption" color="text.secondary">Volver al inicio</Typography>
                  </RouterLink>
                </Box>
              </Box>
            </>
          ) : (
            <Box textAlign="center">
              <SuccessCheckmark size={64} sx={{ mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>¡Enlace Enviado!</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Si el email existe en nuestra base de datos, recibirás un enlace de recuperación.
              </Typography>
              {resetUrl && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>Enlace de desarrollo:</Typography>
                  <Link href={resetUrl} target="_blank" sx={{ wordBreak: 'break-all', fontSize: '0.75rem' }}>{resetUrl}</Link>
                </Alert>
              )}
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

export default ForgotPassword;
