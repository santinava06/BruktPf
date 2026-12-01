import { usePreferences } from '../../context/PreferencesContext';
import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

export default function BalancesTab({ stats, debtAnalysis, onOpenDebtPayment }) {
  const { formatMoney } = usePreferences();
  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>Análisis de Deudas</Typography>
        <Typography variant="body2" color="text.secondary">
          Reparto guardado con los participantes de cada gasto
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 4 }}>
          <Box>
            <Typography variant="body2" color="text.secondary">Total Gastos</Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>{formatMoney(stats.totalExpenses)}</Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Promedio por Persona</Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>{formatMoney(stats.averagePerPerson)}</Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">Deudas Pendientes</Typography>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>{debtAnalysis.pendingTransactionsCount}</Typography>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Paper variant="outlined" sx={{ p: 3, flex: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Balance de Miembros</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {debtAnalysis.memberBalances.map((member) => (
              <Box key={member.userId} sx={{ p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar sx={{ width: 36, height: 36, bgcolor: member.isPositive ? 'success.main' : 'error.main', fontSize: '0.875rem' }}>
                    {member.name ? member.name.charAt(0).toUpperCase() : 'U'}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{member.name || member.email}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Gastó {formatMoney(member.totalSpent)} · {member.expenseCount} gastos
                    </Typography>
                  </Box>
                  <Chip label={formatMoney(member.balance)} color={member.balance === 0 ? 'default' : member.isPositive ? 'success' : 'error'} size="small" variant="outlined" />
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>

        <Paper variant="outlined" sx={{ p: 3, flex: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>Deudas Pendientes</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {debtAnalysis.pendingDebts.length > 0 ? (
              debtAnalysis.pendingDebts.map((debt, index) => (
                <Box key={index} sx={{ p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'warning.main', color: 'warning.contrastText' }}>
                      <SwapHorizIcon fontSize="small" />
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{debt.from} → {debt.to}</Typography>
                      <Typography variant="caption" color="text.secondary">{debt.from} debe a {debt.to}</Typography>
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>{formatMoney(debt.amount)}</Typography>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                No hay deudas pendientes
              </Typography>
            )}
          </Box>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
            <Button variant="contained" onClick={onOpenDebtPayment} startIcon={<SwapHorizIcon />}
              sx={{ textTransform: 'none', fontWeight: 500 }}>
              Registrar Pago
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
}
