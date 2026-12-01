import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Paper from '@mui/material/Paper';
import { useNavigate } from 'react-router-dom';
import ReceiptIcon from '@mui/icons-material/ReceiptLong';
import GroupsIcon from '@mui/icons-material/Groups';
import BalanceIcon from '@mui/icons-material/Balance';
import PaymentsIcon from '@mui/icons-material/Payments';
import ShieldIcon from '@mui/icons-material/Shield';
import FlashIcon from '@mui/icons-material/FlashOn';
import CheckIcon from '@mui/icons-material/Check';
import ArrowIcon from '@mui/icons-material/ArrowForward';
import logo from '../assets/logoSinFondo.png';

const features = [
  { icon: <GroupsIcon sx={{ fontSize: 24 }} />, title: 'Grupos Inteligentes', description: 'Crea espacios compartidos para viajes, piso o salidas. Cada grupo mantiene saldos independientes.' },
  { icon: <ReceiptIcon sx={{ fontSize: 24 }} />, title: 'Gastos al Instante', description: 'Registra compras en segundos. Reparte por igual y conserva los participantes de cada gasto.' },
  { icon: <BalanceIcon sx={{ fontSize: 24 }} />, title: 'Balances Simplificados', description: 'Consulta los saldos y las transferencias sugeridas para saldar las cuentas.' },
  { icon: <PaymentsIcon sx={{ fontSize: 24 }} />, title: 'Pagos Transparentes', description: 'Registra liquidaciones al momento. Claridad total de quien debe a quien.' },
  { icon: <ShieldIcon sx={{ fontSize: 24 }} />, title: 'Acceso protegido', description: 'Contraseñas protegidas y permisos para administrar tus grupos.' },
  { icon: <FlashIcon sx={{ fontSize: 24 }} />, title: 'Ultra Fluido', description: 'Sin cargas lentas ni menús confusos. Responde en milisegundos.' },
];


export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ width: '100%', overflow: 'hidden', bgcolor: 'background.default' }}>
      {/* Hero */}
      <Box sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Chip label="La forma inteligente de compartir gastos" size="small"
                sx={{ mb: 3, fontWeight: 500, variant: 'outlined' }} />

              <Typography variant="h1" sx={{
                mb: 3, fontSize: { xs: '2.5rem', sm: '3rem', md: '3.5rem' },
                lineHeight: 1.1, fontWeight: 700
              }}>
                Divide gastos, multiplica amigos.
              </Typography>

              <Typography variant="h6" sx={{
                mb: 4, color: 'text.secondary', fontWeight: 400,
                fontSize: { xs: '1rem', md: '1.125rem' }, lineHeight: 1.6, maxWidth: 500
              }}>
                Registra gastos compartidos, divide cuentas sin enredos y salda deudas al instante.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4 }}>
                <Button variant="contained" size="large" endIcon={<ArrowIcon />}
                  onClick={() => navigate('/register')}
                  sx={{ px: 4, py: 1.5, textTransform: 'none', fontWeight: 500 }}>
                  Empezar gratis
                </Button>
                <Button variant="outlined" size="large" onClick={() => navigate('/login')}
                  sx={{ px: 4, py: 1.5, textTransform: 'none' }}>
                  Iniciar Sesión
                </Button>
              </Stack>

            </Grid>

            {/* Mockup */}
            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                      <GroupsIcon fontSize="small" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>Viaje a Barcelona</Typography>
                      <Typography variant="caption" color="text.secondary">4 miembros · 12 gastos</Typography>
                    </Box>
                  </Box>
                  <Chip label="Al día" size="small" color="success" variant="outlined" />
                </Box>

                <Grid container spacing={1.5} mb={2}>
                  <Grid item xs={6}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary">Te deben</Typography>
                      <Typography variant="h6" color="success.main" sx={{ fontWeight: 600 }}>$145.50</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={6}>
                    <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary">Debes</Typography>
                      <Typography variant="h6" color="error.main" sx={{ fontWeight: 600 }}>$32.00</Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, textTransform: 'uppercase', letterSpacing: 1 }}>
                  Últimos Movimientos
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {[
                    { title: 'Cena de Tapas', amount: '$84.00', sub: 'Dividido entre 4' },
                    { title: 'Alquiler Coche', amount: '$120.00', sub: 'Tu parte: $30.00' },
                    { title: 'Entradas Museo', amount: '$40.00', sub: 'Tu parte: $10.00' },
                  ].map((item, idx) => (
                    <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 28, height: 28, bgcolor: 'action.hover', fontSize: '0.75rem' }}>
                          {item.title.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="caption" sx={{ fontWeight: 500 }}>{item.title}</Typography>
                          <Typography variant="caption" color="text.secondary" display="block">{item.sub}</Typography>
                        </Box>
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>{item.amount}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features */}
      <Box sx={{ py: { xs: 8, md: 10 }, bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
              Diseñado para simplificar tu vida
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
              Herramientas poderosas e intuitivas para eliminar fricciones al compartir dinero.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card variant="outlined" sx={{ height: '100%', p: 2.5, bgcolor: 'background.paper' }}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                      {feature.icon}
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{feature.title}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">{feature.description}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA */}
      <Box sx={{ py: { xs: 6, md: 8 }, bgcolor: 'primary.main', color: 'primary.contrastText', textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
            ¿Listo para simplificar tus cuentas?
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.85, mb: 3, maxWidth: 500, mx: 'auto' }}>
            Crea una cuenta y organiza los gastos de tu próximo grupo.
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/register')}
            sx={{ px: 5, py: 1.5, textTransform: 'none', fontWeight: 500, bgcolor: 'background.paper', color: 'text.primary', '&:hover': { bgcolor: 'action.hover' } }}>
            Crear cuenta gratis
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box component="footer" sx={{ bgcolor: 'background.default', borderTop: '1px solid', borderColor: 'divider', pt: 6, pb: 3 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} mb={4}>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <img src={logo} alt="Brukt" style={{ height: 28 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Brukt</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
                La plataforma moderna para dividir gastos compartidos y saldar deudas sin discusiones.
              </Typography>
            </Grid>
          </Grid>
          <Divider sx={{ mb: 3 }} />
          <Typography variant="caption" color="text.secondary">
            © 2026 Brukt.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
