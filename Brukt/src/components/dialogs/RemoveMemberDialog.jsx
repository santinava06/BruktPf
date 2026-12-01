import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function RemoveMemberDialog({ open, onClose, member, onConfirm }) {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Eliminar Miembro</DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          ¿Eliminar a {member?.user?.email} del grupo?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button variant="contained" color="error" onClick={onConfirm}
          sx={{ textTransform: 'none', fontWeight: 500 }}>
          Eliminar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
