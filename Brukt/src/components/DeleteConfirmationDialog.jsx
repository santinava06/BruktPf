import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

export default function DeleteConfirmationDialog({
  open, onClose, onConfirm, item,
  title = "Confirmar eliminación",
  message = "¿Estás seguro de que quieres eliminar este elemento?",
  confirmText = "Eliminar",
  cancelText = "Cancelar"
}) {
  const handleConfirm = () => {
    onConfirm(item);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 1 }}>{message}</Typography>
        {item && (
          <Typography variant="caption" color="text.secondary">
            {item.descripcion || item.description || ''}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
          Esta acción no se puede deshacer.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>{cancelText}</Button>
        <Button onClick={handleConfirm} variant="contained" color="error"
          sx={{ textTransform: 'none', fontWeight: 500 }}>
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
