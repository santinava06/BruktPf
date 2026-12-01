import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Snackbar from '@mui/material/Snackbar';
import Menu from '@mui/material/Menu';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Fab from '@mui/material/Fab';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import { useTheme } from '@mui/material/styles';
import { useCategories } from '../hooks/useCategories';
import { usePreferences } from '../context/PreferencesContext';
import { today } from '../utils/format';
import { createPersonalExpense, deletePersonalExpense, getPersonalExpenses, updatePersonalExpense } from '../services/personalExpenses';
import { isAndroidRuntime } from '../config/runtime';

const blankExpense = () => ({ monto: '', categoria: '', descripcion: '', fecha: today() });
const PERIODS = [
  { id: 'current-month', label: 'Este mes' },
  { id: 'previous-month', label: 'Mes anterior' },
  { id: 'last-90-days', label: 'Últimos 90 días' },
  { id: 'custom', label: 'Personalizado' },
];

const CATEGORY_STYLES = [
  { color: '#4F8CFF', background: 'rgba(79, 140, 255, 0.16)' },
  { color: '#6EE7D8', background: 'rgba(110, 231, 216, 0.16)' },
  { color: '#F87171', background: 'rgba(248, 113, 113, 0.16)' },
  { color: '#FBBF24', background: 'rgba(251, 191, 36, 0.16)' },
];

const categoryIcon = name => {
  const normalized = String(name || '').toLowerCase();
  if (/(comida|super|rest|cafe|aliment)/.test(normalized)) return <RestaurantIcon fontSize="small" />;
  if (/(auto|transporte|nafta|uber|viaje)/.test(normalized)) return <DirectionsCarIcon fontSize="small" />;
  if (/(gimnas|deporte|fitness)/.test(normalized)) return <FitnessCenterIcon fontSize="small" />;
  if (/(compra|ropa|hogar)/.test(normalized)) return <ShoppingBagIcon fontSize="small" />;
  return <AccountBalanceWalletIcon fontSize="small" />;
};

const asDateInput = date => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const addDays = (date, days) => {
  const result = new Date(`${date}T12:00:00`);
  result.setDate(result.getDate() + days);
  return asDateInput(result);
};

const getPeriodRange = (period, customStart, customEnd) => {
  const currentDate = today();
  if (period === 'custom') return { start: customStart, end: customEnd, label: 'Período personalizado' };
  if (period === 'last-90-days') return { start: addDays(currentDate, -89), end: currentDate, label: 'Últimos 90 días' };

  const currentMonth = currentDate.slice(0, 7);
  if (period === 'current-month') return { start: `${currentMonth}-01`, end: currentDate, label: 'Este mes' };

  const firstCurrentMonth = new Date(`${currentMonth}-01T12:00:00`);
  const lastPreviousMonth = new Date(firstCurrentMonth);
  lastPreviousMonth.setDate(0);
  return {
    start: asDateInput(new Date(lastPreviousMonth.getFullYear(), lastPreviousMonth.getMonth(), 1, 12)),
    end: asDateInput(lastPreviousMonth),
    label: 'Mes anterior',
  };
};

function PersonalExpenses() {
  const { categories } = useCategories();
  const { formatDate, formatMoney } = usePreferences();
  const theme = useTheme();
  const isAndroid = isAndroidRuntime();
  const [expenses, setExpenses] = useState([]);
  const [period, setPeriod] = useState('current-month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankExpense);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [expenseMenu, setExpenseMenu] = useState(null);

  const categoryNames = useMemo(() => [...new Set(categories.map(category => category.name))], [categories]);
  const loadExpenses = useCallback(async () => {
    try {
      const data = await getPersonalExpenses();
      setExpenses(data.expenses || []);
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar tus gastos personales');
    }
  }, []);
  useEffect(() => { loadExpenses(); }, [loadExpenses]);

  const selectedRange = useMemo(() => getPeriodRange(period, customStart, customEnd), [period, customStart, customEnd]);
  const invalidCustomRange = period === 'custom' && customStart && customEnd && customStart > customEnd;
  const periodExpenses = useMemo(() => {
    if (!selectedRange.start || !selectedRange.end || invalidCustomRange) return [];
    return expenses.filter(expense => expense.fecha >= selectedRange.start && expense.fecha <= selectedRange.end);
  }, [expenses, invalidCustomRange, selectedRange]);
  const periodTotal = useMemo(() => periodExpenses.reduce((total, expense) => total + Number(expense.monto), 0), [periodExpenses]);
  const byCategory = useMemo(() => {
    const totals = new Map();
    periodExpenses.forEach(expense => totals.set(expense.categoria, (totals.get(expense.categoria) || 0) + Number(expense.monto)));
    return [...totals].sort((a, b) => b[1] - a[1]);
  }, [periodExpenses]);
  const categoryTotal = byCategory.reduce((total, [, amount]) => total + amount, 0);
  let accumulatedCategoryTotal = 0;
  const categoryChart = categoryTotal
    ? `conic-gradient(${byCategory.slice(0, 4).map(([_name, amount], index) => {
      const start = (accumulatedCategoryTotal / categoryTotal) * 100;
      accumulatedCategoryTotal += amount;
      const end = (accumulatedCategoryTotal / categoryTotal) * 100;
      return `${CATEGORY_STYLES[index % CATEGORY_STYLES.length].color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    }).join(', ')})`
    : 'conic-gradient(#303746 0deg 360deg)';

  const openCreate = () => {
    setEditing(null);
    setForm({ ...blankExpense(), categoria: categoryNames[0] || '' });
    setDialogOpen(true);
  };
  const openEdit = expense => {
    setEditing(expense);
    setForm({ monto: String(expense.monto), categoria: expense.categoria, descripcion: expense.descripcion, fecha: expense.fecha });
    setDialogOpen(true);
  };
  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
    setEditing(null);
  };
  const saveExpense = async () => {
    const amount = Number(form.monto);
    if (!Number.isFinite(amount) || amount <= 0 || !/^\d+(\.\d{1,2})?$/.test(String(form.monto).trim())) {
      setError('Ingresá un monto mayor a cero con hasta dos decimales');
      return;
    }
    if (!form.categoria || !form.descripcion.trim() || !form.fecha) {
      setError('Completá categoría, descripción y fecha');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, monto: amount, descripcion: form.descripcion.trim() };
      if (editing) await updatePersonalExpense(editing.id, payload);
      else await createPersonalExpense(payload);
      await loadExpenses();
      setDialogOpen(false);
      setEditing(null);
      setSuccess(editing ? 'Gasto personal actualizado' : 'Gasto personal agregado');
    } catch (requestError) {
      setError(requestError.message || 'No se pudo guardar el gasto');
    } finally {
      setSaving(false);
    }
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePersonalExpense(deleteTarget.id);
      await loadExpenses();
      setSuccess('Gasto personal eliminado');
    } catch (requestError) {
      setError(requestError.message || 'No se pudo eliminar el gasto');
    } finally {
      setDeleteTarget(null);
    }
  };

  const openExpenseMenu = (event, expense) => setExpenseMenu({ anchor: event.currentTarget, expense });
  const closeExpenseMenu = () => setExpenseMenu(null);

  return (
    <Box sx={{ minHeight: 'calc(100vh - 48px)', bgcolor: 'background.default' }}>
      <Container maxWidth="sm" disableGutters={isAndroid} sx={{ py: { xs: 2.5, md: 3 }, px: { xs: 2, md: 0 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.35rem', md: '1.5rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>Gastos personales</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>Tus gastos privados, separados de los grupos.</Typography>
          </Box>
          {!isAndroid && <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={openCreate}>Agregar gasto</Button>}
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>Período</Typography>
          <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, '&::-webkit-scrollbar': { display: 'none' } }}>
            {PERIODS.map(option => (
              <Button key={option.id} size="small" onClick={() => setPeriod(option.id)}
                sx={{ flex: '0 0 auto', borderRadius: 99, px: 1.75, color: period === option.id ? '#DCE8FF' : 'text.primary', border: '1px solid', borderColor: period === option.id ? 'primary.main' : 'divider', bgcolor: period === option.id ? 'rgba(79, 140, 255, 0.20)' : 'rgba(79, 140, 255, 0.08)' }}>
                {option.label}
              </Button>
            ))}
          </Box>
          {period === 'custom' && (
            <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
              <TextField label="Desde" type="date" value={customStart} onChange={event => setCustomStart(event.target.value)} size="small" fullWidth InputLabelProps={{ shrink: true }} />
              <TextField label="Hasta" type="date" value={customEnd} onChange={event => setCustomEnd(event.target.value)} size="small" fullWidth error={invalidCustomRange} helperText={invalidCustomRange ? 'Revisá la fecha' : ' '} InputLabelProps={{ shrink: true }} />
            </Box>
          )}
        </Box>

        <Card sx={{ mb: 2, overflow: 'hidden', background: theme.palette.mode === 'dark' ? 'linear-gradient(125deg, #232B3C 0%, #272A42 55%, #1A1D2A 100%)' : 'linear-gradient(125deg, #EEF4FF 0%, #E8EDFF 100%)' }}>
          <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>Resumen del período</Typography>
              <Typography sx={{ fontSize: { xs: '1.7rem', sm: '2rem' }, fontWeight: 750, letterSpacing: '-0.04em', lineHeight: 1.1 }}>{formatMoney(periodTotal)}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.25 }}>
                <TrendingDownIcon sx={{ fontSize: 17, color: 'error.light' }} />
                <Typography variant="caption">{periodExpenses.length} gasto{periodExpenses.length !== 1 && 's'} · {selectedRange.label}</Typography>
              </Box>
            </Box>
            <Box sx={{ width: 116, height: 116, borderRadius: '50%', flex: '0 0 auto', background: categoryChart, display: 'grid', placeItems: 'center' }}>
              <Box sx={{ width: 60, height: 60, borderRadius: '50%', bgcolor: theme.palette.mode === 'dark' ? '#26293A' : '#F8FAFF' }} />
            </Box>
          </CardContent>
        </Card>

        {byCategory.length > 0 && (
          <Card sx={{ mb: 3 }}><CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'grid', gap: 1.25 }}>
              {byCategory.slice(0, 4).map(([name, total], index) => {
                const style = CATEGORY_STYLES[index % CATEGORY_STYLES.length];
                const percent = categoryTotal ? (total / categoryTotal) * 100 : 0;
                return <Box key={name} sx={{ display: 'grid', gridTemplateColumns: '36px minmax(0, 1fr) auto', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 36, height: 36, display: 'grid', placeItems: 'center', borderRadius: 1.5, color: style.color, bgcolor: style.background }}>{categoryIcon(name)}</Box>
                  <Box sx={{ minWidth: 0 }}><Box sx={{ height: 12, borderRadius: 99, bgcolor: 'rgba(79, 140, 255, 0.14)', overflow: 'hidden' }}><Box sx={{ height: '100%', width: `${percent}%`, minWidth: percent ? 8 : 0, borderRadius: 99, bgcolor: style.color, transition: 'width 250ms ease' }} /></Box><Typography variant="caption" noWrap>{name}</Typography></Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatMoney(total)}</Typography>
                </Box>;
              })}
            </Box>
          </CardContent></Card>
        )}

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.25 }}>Movimientos <Box component="span" sx={{ color: 'text.secondary', fontWeight: 400 }}>· {selectedRange.label}</Box></Typography>
        {periodExpenses.length === 0 ? (
          <Card><CardContent sx={{ textAlign: 'center', py: 6 }}><ReceiptLongIcon sx={{ fontSize: 44, color: 'text.secondary', opacity: 0.35, mb: 1 }} /><Typography sx={{ fontWeight: 600 }}>{invalidCustomRange ? 'Revisá las fechas del período' : 'No hay gastos en este período'}</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{period === 'custom' && !customStart && !customEnd ? 'Elegí una fecha de inicio y una de finalización.' : 'Podés cambiar el período o registrar uno nuevo.'}</Typography></CardContent></Card>
        ) : (
          <Box sx={{ display: 'grid', gap: 1.25 }}>{periodExpenses.map((expense, index) => {
            const style = CATEGORY_STYLES[index % CATEGORY_STYLES.length];
            return <Card key={expense.id}><CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 }, display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ width: 43, height: 43, display: 'grid', placeItems: 'center', borderRadius: 1.5, color: style.color, bgcolor: style.background }}>{categoryIcon(expense.categoria)}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>{expense.descripcion}</Typography><Typography variant="caption">{formatDate(expense.fecha)} · {expense.categoria}</Typography></Box>
              <Typography variant="body2" sx={{ fontWeight: 750, whiteSpace: 'nowrap' }}>{formatMoney(expense.monto)}</Typography>
              <IconButton aria-label="Acciones del gasto" size="small" onClick={event => openExpenseMenu(event, expense)}><MoreHorizIcon fontSize="small" /></IconButton>
            </CardContent></Card>;
          })}</Box>
        )}
      </Container>

      {isAndroid && <Fab color="primary" aria-label="Agregar gasto" onClick={openCreate} sx={{ position: 'fixed', right: 22, bottom: 'calc(88px + env(safe-area-inset-bottom))', boxShadow: '0 8px 24px rgba(79, 140, 255, 0.38)' }}><AddIcon /></Fab>}

      <Menu anchorEl={expenseMenu?.anchor} open={Boolean(expenseMenu)} onClose={closeExpenseMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuItem onClick={() => { const expense = expenseMenu?.expense; closeExpenseMenu(); if (expense) openEdit(expense); }}><EditIcon fontSize="small" sx={{ mr: 1 }} />Editar</MenuItem>
        <MenuItem onClick={() => { const expense = expenseMenu?.expense; closeExpenseMenu(); if (expense) setDeleteTarget(expense); }} sx={{ color: 'error.main' }}><DeleteIcon fontSize="small" sx={{ mr: 1 }} />Eliminar</MenuItem>
      </Menu>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>{editing ? 'Editar gasto personal' : 'Agregar gasto personal'}</DialogTitle>
        <DialogContent sx={{ pt: '12px !important', display: 'grid', gap: 2 }}>
          <TextField label="Descripción" value={form.descripcion} onChange={event => setForm(current => ({ ...current, descripcion: event.target.value }))} autoFocus fullWidth inputProps={{ maxLength: 2000 }} />
          <TextField label="Monto" type="number" value={form.monto} onChange={event => setForm(current => ({ ...current, monto: event.target.value }))} fullWidth inputProps={{ min: '0.01', step: '0.01' }} />
          <FormControl fullWidth><InputLabel id="personal-category-label">Categoría</InputLabel><Select labelId="personal-category-label" label="Categoría" value={form.categoria} onChange={event => setForm(current => ({ ...current, categoria: event.target.value }))}>{categoryNames.map(name => <MenuItem key={name} value={name}>{name}</MenuItem>)}</Select></FormControl>
          <TextField label="Fecha" type="date" value={form.fecha} onChange={event => setForm(current => ({ ...current, fecha: event.target.value }))} fullWidth InputLabelProps={{ shrink: true }} />
        </DialogContent>
        <DialogActions><Button onClick={closeDialog}>Cancelar</Button><Button variant="contained" onClick={saveExpense} disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar gasto personal</DialogTitle><DialogContent><Typography variant="body2">¿Eliminar “{deleteTarget?.descripcion}”? Esta acción no se puede deshacer.</Typography></DialogContent><DialogActions><Button onClick={() => setDeleteTarget(null)}>Cancelar</Button><Button variant="contained" color="error" onClick={confirmDelete}>Eliminar</Button></DialogActions>
      </Dialog>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={() => setSuccess('')}><Alert severity="success" sx={{ width: '100%' }}>{success}</Alert></Snackbar>
      <Snackbar open={Boolean(error)} autoHideDuration={5000} onClose={() => setError('')}><Alert severity="error" sx={{ width: '100%' }}>{error}</Alert></Snackbar>
    </Box>
  );
}

export default PersonalExpenses;
