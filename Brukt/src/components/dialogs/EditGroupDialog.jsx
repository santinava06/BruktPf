import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

export default function EditGroupDialog({ open, onClose, editGroupData, onChange, onSubmit }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Editar Grupo</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Nombre del Grupo"
            fullWidth
            value={editGroupData.nombre}
            onChange={(e) => onChange('nombre', e.target.value)}
          />
          <TextField
            label="Descripción"
            fullWidth
            multiline
            rows={3}
            value={editGroupData.descripcion}
            onChange={(e) => onChange('descripcion', e.target.value)}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button variant="contained" onClick={onSubmit} sx={{ textTransform: 'none', fontWeight: 500 }}>Guardar</Button>
      </DialogActions>
    </Dialog>
  );
}
