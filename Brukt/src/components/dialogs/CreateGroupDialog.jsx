import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function CreateGroupDialog({
  open, onClose, newGroup, groupErrors, onChange, onBlur, onSubmit, isFormValid
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Crear Grupo</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Nombre del grupo"
            name="nombre"
            fullWidth
            value={newGroup.nombre}
            onChange={onChange}
            onBlur={() => onBlur?.('nombre')}
            error={!!groupErrors.nombre}
            helperText={groupErrors.nombre}
            placeholder="Ej: Vacaciones 2024"
          />
          <TextField
            label="Descripción (opcional)"
            name="descripcion"
            fullWidth
            multiline
            rows={3}
            value={newGroup.descripcion}
            onChange={onChange}
            onBlur={() => onBlur?.('descripcion')}
            error={!!groupErrors.descripcion}
            helperText={groupErrors.descripcion}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button onClick={onSubmit} variant="contained" disabled={!isFormValid}
          sx={{ textTransform: 'none', fontWeight: 500 }}>
          Crear
        </Button>
      </DialogActions>
    </Dialog>
  );
}
