import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '../services/auth.js';

function Profile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
    username: user?.username || '',
    email: user?.email || ''
  });

  useEffect(() => {
    setFormData({
      nombre: user?.nombre || '',
      apellido: user?.apellido || '',
      username: user?.username || '',
      email: user?.email || ''
    });
  }, [user]);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      nombre: user?.nombre || '',
      apellido: user?.apellido || '',
      username: user?.username || '',
      email: user?.email || ''
    });
  };

  const handleSave = async () => {
    try {
      if (!formData.username.trim()) {
        setSnackbar({ open: true, message: 'El nombre de usuario es obligatorio', severity: 'error' });
        return;
      }
      if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
        setSnackbar({ open: true, message: 'Solo puede contener letras, números y guiones bajos', severity: 'error' });
        return;
      }
      if (formData.username.length < 3 || formData.username.length > 20) {
        setSnackbar({ open: true, message: 'Debe tener entre 3 y 20 caracteres', severity: 'error' });
        return;
      }
      await updateProfile(formData);
      if (updateUser) updateUser({ ...user, ...formData });
      setIsEditing(false);
      setSnackbar({ open: true, message: 'Perfil actualizado correctamente', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error.message || 'Error al actualizar el perfil', severity: 'error' });
    }
  };

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({ ...prev, [field]: event.target.value }));
  };

  const getUserInitials = () => {
    if (!user?.nombre && !user?.apellido) return 'U';
    return ((user?.nombre || '').charAt(0) + (user?.apellido || '').charAt(0)).toUpperCase();
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <IconButton onClick={() => navigate('/groups')} aria-label="Volver">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>Mi Perfil</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card variant="outlined">
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Avatar sx={{ width: 96, height: 96, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: '2rem', fontWeight: 600 }}>
                {getUserInitials()}
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {user?.nombre && user?.apellido ? `${user.nombre} ${user.apellido}` : user?.nombre || 'Usuario'}
              </Typography>
              {user?.username ? (
                <Typography variant="body2" color="text.secondary">@{user.username}</Typography>
              ) : (
                <Typography variant="body2" color="error.main" sx={{ fontStyle: 'italic' }}>
                  Nombre de usuario no configurado
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {user?.email}
              </Typography>
              <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setIsEditing(true)}
                sx={{ mt: 2, textTransform: 'none' }}>
                Editar
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Información Personal</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Nombre" value={formData.nombre}
                  onChange={handleInputChange('nombre')} disabled={!isEditing} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Apellido" value={formData.apellido}
                  onChange={handleInputChange('apellido')} disabled={!isEditing} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Nombre de usuario" value={formData.username}
                  onChange={handleInputChange('username')} disabled={!isEditing} required={!user?.username}
                  helperText={!user?.username ? '*Obligatorio' : 'Obligatorio'} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Email" value={formData.email}
                  onChange={handleInputChange('email')} disabled={!isEditing} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Fecha de Registro" disabled
                  value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'} />
              </Grid>
            </Grid>

            {isEditing && (
              <Box sx={{ mt: 3, display: 'flex', gap: 1.5 }}>
                <Button variant="contained" onClick={handleSave} sx={{ textTransform: 'none', fontWeight: 500 }}>
                  Guardar
                </Button>
                <Button variant="outlined" color="error" onClick={handleCancel} sx={{ textTransform: 'none' }}>
                  Cancelar
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Snackbar open={snackbar.open} autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}>
        <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default Profile;
