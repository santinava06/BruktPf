import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';

export default function DebtPaymentDialog({
  open, onClose, group, currentUserId, newPayment, paymentError, onPaymentChange, onSubmit
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Registrar Pago</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!paymentError && !newPayment.receiver_id}>
              <InputLabel>Pagar a</InputLabel>
              <Select
                value={newPayment.receiver_id}
                label="Pagar a"
                onChange={(e) => onPaymentChange('receiver_id', e.target.value)}
              >
                {group?.members?.filter(m => m.user?.id !== currentUserId).map((member) => (
                  <MenuItem key={member.user?.id} value={member.user?.id}>
                    {member.user?.nombre || member.user?.email}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Monto"
              type="number"
              fullWidth
              value={newPayment.amount}
              onChange={(e) => onPaymentChange('amount', e.target.value)}
              error={!!paymentError && !newPayment.amount}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
              placeholder="0.00"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Descripción"
              fullWidth
              value={newPayment.description}
              onChange={(e) => onPaymentChange('description', e.target.value)}
              error={!!paymentError && !newPayment.description.trim()}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Método de Pago</InputLabel>
              <Select
                value={newPayment.payment_method}
                label="Método de Pago"
                onChange={(e) => onPaymentChange('payment_method', e.target.value)}
              >
                <MenuItem value="Efectivo">Efectivo</MenuItem>
                <MenuItem value="Transferencia">Transferencia</MenuItem>
                <MenuItem value="Tarjeta">Tarjeta</MenuItem>
                <MenuItem value="Otro">Otro</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Notas (opcional)"
              fullWidth
              multiline
              rows={2}
              value={newPayment.notes}
              onChange={(e) => onPaymentChange('notes', e.target.value)}
            />
          </Grid>
        </Grid>
        {paymentError && <Alert severity="error" sx={{ mt: 2 }}>{paymentError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={!newPayment.receiver_id || !newPayment.amount || !newPayment.description.trim()}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        >
          Registrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
