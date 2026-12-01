import { usePreferences } from '../../context/PreferencesContext';
import React from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';

export default function ExpensesTab({
  stats, searchTerm, setSearchTerm, categoryFilter, setCategoryFilter,
  filteredMovements, onDeleteMovement, onAddExpense, onEditMovement, canManageMovement
}) {
  const { formatMoney, formatDate } = usePreferences();
  return (
    <>
      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Paper variant="outlined" sx={{ p: 2.5, textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {formatMoney(stats.totalExpenses)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats.expenseCount || 0} gastos
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper variant="outlined" sx={{ p: 2.5, textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {stats.memberCount || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                miembros activos
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Paper variant="outlined" sx={{ p: 2.5, textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                {formatMoney(stats.equitableDistribution)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Promedio por persona
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar gastos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo</InputLabel>
              <Select value={categoryFilter} label="Tipo" onChange={(e) => setCategoryFilter(e.target.value)}>
                <MenuItem value="all">Todos</MenuItem>
                <MenuItem value="expense">Gastos</MenuItem>
                <MenuItem value="payment">Pagos</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button variant="text" onClick={() => { setSearchTerm(''); setCategoryFilter('all'); }}
              sx={{ height: 40, textTransform: 'none' }}>
              Limpiar
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button variant="contained" onClick={onAddExpense} startIcon={<AddIcon />}
              sx={{ height: 40, textTransform: 'none', fontWeight: 500 }}>
              Agregar Gasto
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: 1, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Descripción</TableCell>
                <TableCell align="right">Monto</TableCell>
                <TableCell>Pagado por</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredMovements.map((item) => (
                <TableRow key={`${item.type}-${item.id}`}>
                  <TableCell>{formatDate(item.date)}</TableCell>
                  <TableCell>
                    <Chip
                      label={item.type === 'expense' ? 'Gasto' : 'Pago'}
                      size="small"
                      color={item.type === 'expense' ? 'primary' : 'success'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 500 }}>
                    {formatMoney(item.amount)}
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main', fontSize: '0.75rem' }}>
                        {(item.paidBy && item.paidBy.charAt(0)) ? item.paidBy.charAt(0).toUpperCase() : 'U'}
                      </Avatar>
                      <Typography variant="body2">{item.paidBy || item.paidByEmail || 'Usuario'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    {canManageMovement(item) && <>
                    {item.type === 'expense' && <IconButton size="small" title="Editar gasto" onClick={()=>onEditMovement(item)}><EditIcon fontSize="small" /></IconButton>}
                    <Tooltip title="Eliminar">
                      <IconButton size="small" onClick={() => onDeleteMovement(item)} color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    </>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </>
  );
}
