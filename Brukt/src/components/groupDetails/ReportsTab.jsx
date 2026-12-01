import { usePreferences } from '../../context/PreferencesContext';
import React from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const COLORS = ['#133A1A', '#1a4d2a', '#2d6a4f', '#40916c', '#52b788', '#74c69d'];

export default function ReportsTab({ expenses, debtAnalysis }) {
  const { formatMoney } = usePreferences();
  const categoryData = Object.entries(
    expenses.reduce((acc, curr) => {
      acc[curr.categoria] = (acc[curr.categoria] || 0) + Number(curr.monto);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const memberData = debtAnalysis.memberBalances.map(m => ({
    name: m.name || m.email.split('@')[0],
    gastado: m.totalSpent
  }));

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>Reportes del Grupo</Typography>
      </Grid>
      <Grid item xs={12} md={6}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, minHeight: 400 }}>
          <Typography variant="h6" gutterBottom>Gastos por Categoría</Typography>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%" cy="50%" outerRadius={80} fill="#133A1A" dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip formatter={formatMoney} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 3, minHeight: 400 }}>
          <Typography variant="h6" gutterBottom>Gastos por Miembro</Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={memberData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <RechartsTooltip formatter={formatMoney} />
              <Legend />
              <Bar dataKey="gastado" fill="#133A1A" name="Total Gastado" />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      </Grid>
    </Grid>
  );
}
