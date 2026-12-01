import { useCategories } from '../../hooks/useCategories';
import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Alert from '@mui/material/Alert';

export default function AddExpenseDialog({
  open, onClose, newExpense, editing, expenseError, onExpenseChange, onSubmit
}) {
  const { categories } = useCategories();
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editing ? 'Editar gasto' : 'Agregar gasto'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Monto"
              type="number"
              fullWidth
              value={newExpense.monto}
              onChange={(e) => onExpenseChange('monto', e.target.value)}
              error={!!expenseError && !newExpense.monto}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
              placeholder="0.00"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!expenseError && !newExpense.categoria}>
              <InputLabel>Categoría</InputLabel>
              <Select
                value={newExpense.categoria}
                label="Categoría"
                onChange={(e) => onExpenseChange('categoria', e.target.value)}
              >
                {[...new Set([...categories.map(c => c.name),newExpense.categoria].filter(Boolean))].map(name => <MenuItem key={name} value={name}>{name}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={2}
              value={newExpense.descripcion}
              onChange={(e) => onExpenseChange('descripcion', e.target.value)}
              error={!!expenseError && !newExpense.descripcion.trim()}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Fecha"
              type="date"
              fullWidth
              value={newExpense.fecha}
              onChange={(e) => onExpenseChange('fecha', e.target.value)}
              error={!!expenseError && !newExpense.fecha}
            />
          </Grid>
        </Grid>
        {expenseError && <Alert severity="error" sx={{ mt: 2 }}>{expenseError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>Cancelar</Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={!newExpense.monto || !newExpense.categoria || !newExpense.descripcion.trim() || !newExpense.fecha}
          sx={{ textTransform: 'none', fontWeight: 500 }}
        >
          {editing ? 'Guardar' : 'Agregar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
