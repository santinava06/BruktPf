import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';

export default function UpdateRoleDialog({ open, onClose, member, error, onUpdateRole }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Actualizar Rol</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {member?.user?.email}
        </Typography>
        <FormControl fullWidth>
          <InputLabel>Rol</InputLabel>
          <Select
            value={member?.role || ''}
            label="Rol"
            onChange={(e) => onUpdateRole(e.target.value)}
          >
            <MenuItem value="admin">Administrador</MenuItem>
            <MenuItem value="moderator">Moderador</MenuItem>
            <MenuItem value="member">Miembro</MenuItem>
          </Select>
        </FormControl>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
