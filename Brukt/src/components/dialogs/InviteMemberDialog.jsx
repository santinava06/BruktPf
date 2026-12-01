import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

export default function InviteMemberDialog({ open, onClose, inviteEmail, inviteError, onEmailChange, onSubmit }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Invitar Miembro</DialogTitle>
      <DialogContent>
        <TextField
          label="Email"
          type="email"
          fullWidth
          value={inviteEmail}
          onChange={(e) => onEmailChange(e.target.value)}
          error={!!inviteError}
          helperText={inviteError}
          placeholder="ejemplo@email.com"
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button onClick={onSubmit} variant="contained" disabled={!inviteEmail.trim()}
          sx={{ textTransform: 'none', fontWeight: 500 }}>
          Invitar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
