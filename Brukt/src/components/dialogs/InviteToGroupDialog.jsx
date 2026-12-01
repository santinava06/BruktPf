import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';

/**
 * InviteToGroupDialog — diálogo para invitar a un amigo a un grupo.
 * Props:
 *   open         — bool
 *   onClose      — () => void
 *   friends      — array de amigos { nombre, email }
 *   inviteEmail  — string actual del input
 *   onEmailChange — (email: string) => void
 *   onSubmit     — () => void
 */
export default function InviteToGroupDialog({
  open, onClose, friends, inviteEmail, onEmailChange, onSubmit
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Invitar a Grupo</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Selecciona un amigo de tu lista o escribe su email directamente:
          </Typography>
          <Autocomplete
            freeSolo
            options={friends}
            getOptionLabel={(option) =>
              typeof option === 'string' ? option : `${option.nombre} (${option.email})`
            }
            onInputChange={(_event, newValue) => onEmailChange?.(newValue)}
            onChange={(_event, newValue) => {
              if (newValue) onEmailChange?.(typeof newValue === 'string' ? newValue : newValue.email);
            }}
            renderInput={(params) => (
              <TextField {...params} label="Email del invitado" type="email" fullWidth />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>
          Cancelar
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={!inviteEmail?.trim()}
          sx={{
            borderRadius: 2, textTransform: 'none', fontWeight: 600,
            bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.light' }
          }}
        >
          Invitar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
