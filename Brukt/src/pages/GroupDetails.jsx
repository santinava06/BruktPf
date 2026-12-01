import { filterMovements } from '../utils/movements';
import { today } from '../utils/format';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BusinessIcon from '@mui/icons-material/Business';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HistoryIcon from '@mui/icons-material/History';
import SettingsIcon from '@mui/icons-material/Settings';
import { getGroupBalances, updateGroupExpense, getGroupDetails, getGroupExpenses, deleteGroupExpense, addGroupExpense, inviteToGroup, updateMemberRole, removeMember, updateGroup } from '../services/groups.js';
import { createDebtPayment, getGroupDebtPayments, deleteDebtPayment } from '../services/debtPayments.js';
import DeleteConfirmationDialog from '../components/DeleteConfirmationDialog';
import ExpensesTab from '../components/groupDetails/ExpensesTab.jsx';
import BalancesTab from '../components/groupDetails/BalancesTab.jsx';
import MembersTab from '../components/groupDetails/MembersTab.jsx';
import ReportsTab from '../components/groupDetails/ReportsTab.jsx';
import ActivityList from '../components/ActivityList.jsx';
import { exportExpensesToCSV, exportDebtAnalysisToCSV } from '../utils/exportUtils.js';
import AddExpenseDialog from '../components/dialogs/AddExpenseDialog.jsx';
import DebtPaymentDialog from '../components/dialogs/DebtPaymentDialog.jsx';
import EditGroupDialog from '../components/dialogs/EditGroupDialog.jsx';
import InviteMemberDialog from '../components/dialogs/InviteMemberDialog.jsx';
import UpdateRoleDialog from '../components/dialogs/UpdateRoleDialog.jsx';
import RemoveMemberDialog from '../components/dialogs/RemoveMemberDialog.jsx';
import { GroupDetailsLoadingSkeleton } from '../components/SkeletonLoader';

function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [group, setGroup] = useState(null);
  const [accounting, setAccounting] = useState({ memberBalances: [], pendingDebts: [] });
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [moreAnchor, setMoreAnchor] = useState(null);

  const [deleteDialog, setDeleteDialog] = useState({ open: false, expense: null });
  const [deletePaymentDialog, setDeletePaymentDialog] = useState({ open: false, payment: null });
  const [inviteDialog, setInviteDialog] = useState({ open: false });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [addExpenseDialog, setAddExpenseDialog] = useState({ open: false });
  const [newExpense, setNewExpense] = useState({ monto: '', categoria: '', descripcion: '', fecha: today() });
  const [expenseError, setExpenseError] = useState('');
  const [debtPaymentDialog, setDebtPaymentDialog] = useState({ open: false, debt: null });
  const [newPayment, setNewPayment] = useState({ receiver_id: '', amount: '', description: '', payment_method: 'Efectivo', notes: '' });
  const [paymentError, setPaymentError] = useState('');
  const [updateRoleDialog, setUpdateRoleDialog] = useState({ open: false, member: null });
  const [roleUpdateError, setRoleUpdateError] = useState('');
  const [editGroupDialog, setEditGroupDialog] = useState({ open: false });
  const [editGroupData, setEditGroupData] = useState({ nombre: '', descripcion: '' });
  const [removeMemberDialog, setRemoveMemberDialog] = useState({ open: false, member: null });

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const loadGroupData = useCallback(async () => {
    try {
      setLoading(true);
      const [groupData, expensesData, debtPaymentsData, balancesData] = await Promise.all([
        getGroupDetails(groupId),
        getGroupExpenses(groupId),
        getGroupDebtPayments(groupId), getGroupBalances(groupId)
      ]);
      const group = groupData.group || groupData;
      const groupWithData = {
        ...group,
        expenses: Array.isArray(expensesData) ? expensesData : [],
        debtPayments: Array.isArray(debtPaymentsData) ? debtPaymentsData : []
      };
      setGroup(groupWithData);
      setAccounting(balancesData);
      setExpenses(Array.isArray(expensesData) ? expensesData : []);
    } catch {
      setError('Error al cargar datos del grupo');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => { loadGroupData(); }, [loadGroupData]);

  const combinedMovements = useMemo(() => {
    const exps = group?.expenses || [];
    const debtPayments = group?.debtPayments || [];
    const expenseMovements = exps.map(expense => ({
      id: expense.id, payerId: expense.paid_by, type: 'expense', amount: Number(expense.monto || 0),
      description: expense.descripcion, category: expense.categoria, date: expense.fecha,
      paidBy: expense.paid_by_name || expense.paid_by_email?.split('@')[0] || 'Usuario',
      paidByEmail: expense.paid_by_email
    }));
    const paymentMovements = debtPayments.map(payment => ({
      id: payment.id, payerId: payment.payer?.id, type: 'payment', amount: Number(payment.amount || 0),
      description: payment.description || 'Pago de deuda', category: 'Pago',
      date: payment.payment_date,
      paidBy: payment.payer?.nombre || payment.payer?.email?.split('@')[0] || 'Usuario',
      paidByEmail: payment.payer?.email,
      receiver: payment.receiver?.nombre || payment.receiver?.email?.split('@')[0] || 'Usuario',
      receiverEmail: payment.receiver?.email
    }));
    return [...expenseMovements, ...paymentMovements].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [group?.expenses, group?.debtPayments]);

  const filteredMovements = useMemo(() => filterMovements(combinedMovements, searchTerm, categoryFilter), [combinedMovements, searchTerm, categoryFilter]);

  const stats = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.monto || 0), 0);
    const memberCount = group?.members?.length || 1;
    const averagePerPerson = memberCount > 0 ? totalExpenses / memberCount : 0;
    const totalPayments = (group?.debtPayments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return {
      totalExpenses, memberCount, averagePerPerson, equitableDistribution: averagePerPerson,
      expenseCount: expenses.length, totalPayments, paymentCount: group?.debtPayments?.length || 0
    };
  }, [expenses, group?.members, group?.debtPayments]);

  const debtAnalysis = useMemo(() => ({
    ...accounting,
    completedPayments: (group?.debtPayments || []).map(p => ({ ...p, from: p.payer?.nombre, to: p.receiver?.nombre })),
    completedPaymentsCount: group?.debtPayments?.length || 0,
    totalCompletedPayments: (group?.debtPayments || []).reduce((sum,p) => sum + Number(p.amount),0)
  }), [accounting, group?.debtPayments]);

  const handleDeleteExpense = useCallback(async (expenseId) => {
    try {
      await deleteGroupExpense(groupId, expenseId);
      await loadGroupData();
      setSuccess('Gasto eliminado exitosamente');
      setDeleteDialog({ open: false, expense: null });
    } catch (err) {
      setError(err.message || 'Error al eliminar gasto');
    }
  }, [groupId, loadGroupData]);

  const handleDeletePayment = useCallback(async (paymentId) => {
    try {
      await deleteDebtPayment(groupId, paymentId);
      setSuccess('Pago eliminado exitosamente');
      setDeletePaymentDialog({ open: false, payment: null });
      await loadGroupData();
    } catch (err) {
      setError(err.message || 'Error al eliminar pago');
    }
  }, [groupId, loadGroupData]);

  const handleUpdateRole = async (role) => {
    try {
      setRoleUpdateError('');
      if (!updateRoleDialog.member) return;
      await updateMemberRole(groupId, updateRoleDialog.member.user.id, role);
      setSuccess('Rol actualizado exitosamente');
      setUpdateRoleDialog({ open: false, member: null });
      await loadGroupData();
    } catch (err) {
      setRoleUpdateError(err.message || 'Error al actualizar rol');
    }
  };

  const handleRemoveMember = async () => {
    try {
      if (!removeMemberDialog.member) return;
      await removeMember(groupId, removeMemberDialog.member.user.id);
      setSuccess('Miembro eliminado exitosamente');
      setRemoveMemberDialog({ open: false, member: null });
      await loadGroupData();
    } catch (err) {
      setError(err.message || 'Error al eliminar miembro');
    }
  };

  const handleUpdateGroup = async () => {
    try {
      if (!editGroupData.nombre.trim()) { setError('El nombre del grupo es requerido'); return; }
      await updateGroup(groupId, { name: editGroupData.nombre, description: editGroupData.descripcion });
      setSuccess('Grupo actualizado exitosamente');
      setEditGroupDialog({ open: false });
      await loadGroupData();
    } catch (err) {
      setError(err.message || 'Error al actualizar grupo');
    }
  };

  const handleInviteMember = async () => {
    try {
      setInviteError('');
      if (!inviteEmail.trim()) { setInviteError('El email es requerido'); return; }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(inviteEmail)) { setInviteError('Formato de email inválido'); return; }
      await inviteToGroup(groupId, inviteEmail);
      setInviteDialog({ open: false });
      setInviteEmail('');
      setSuccess('Invitación enviada exitosamente');
      await loadGroupData();
    } catch (err) {
      setInviteError(err.message || 'Error al enviar invitación');
    }
  };

  const handleAddExpense = async () => {
    try {
      setExpenseError('');
      if (!newExpense.monto || newExpense.monto <= 0) { setExpenseError('El monto es requerido y debe ser mayor a 0'); return; }
      if (!newExpense.categoria) { setExpenseError('La categoría es requerida'); return; }
      if (!newExpense.descripcion.trim()) { setExpenseError('La descripción es requerida'); return; }
      if (!newExpense.fecha) { setExpenseError('La fecha es requerida'); return; }
      const expenseData = {
        monto: Number(newExpense.monto), categoria: newExpense.categoria,
        descripcion: newExpense.descripcion.trim(), fecha: newExpense.fecha
      };
      if (editingExpense) await updateGroupExpense(groupId, editingExpense.id, expenseData);
      else await addGroupExpense(groupId, expenseData);
      setEditingExpense(null);
      setAddExpenseDialog({ open: false });
      setSuccess('Gasto agregado exitosamente');
      await loadGroupData();
    } catch (err) {
      setExpenseError(err.message || 'Error al agregar gasto');
    }
  };

  const handleCreateDebtPayment = async () => {
    try {
      setPaymentError('');
      if (!newPayment.receiver_id) { setPaymentError('Debes seleccionar a quién pagar'); return; }
      if (!newPayment.amount || newPayment.amount <= 0) { setPaymentError('El monto es requerido y debe ser mayor a 0'); return; }
      if (!newPayment.description.trim()) { setPaymentError('La descripción es requerida'); return; }
      const paymentData = {
        receiver_id: Number(newPayment.receiver_id), amount: Number(newPayment.amount),
        description: newPayment.description.trim(), payment_method: newPayment.payment_method,
        notes: newPayment.notes.trim()
      };
      await createDebtPayment(groupId, paymentData);
      setDebtPaymentDialog({ open: false, debt: null });
      setSuccess('Pago de deuda registrado exitosamente');
      await loadGroupData();
    } catch (err) {
      setPaymentError(err.message || 'Error al registrar pago de deuda');
    }
  };

  const handleExpenseChange = (field, value) => {
    setNewPayment(prev => ({ ...prev, [field]: value }));
    if (paymentError) setPaymentError('');
  };

  const handleExpenseFieldChange = (field, value) => {
    setNewExpense(prev => ({ ...prev, [field]: value }));
    if (expenseError) setExpenseError('');
  };

  const resetExpenseDialog = () => {
    setEditingExpense(null);
    setAddExpenseDialog({ open: true });
    setNewExpense({ monto: '', categoria: '', descripcion: '', fecha: today() });
    setExpenseError('');
  };

  const resetDebtPaymentDialog = () => {
    setDebtPaymentDialog({ open: true, debt: null });
    setNewPayment({ receiver_id: '', amount: '', description: '', payment_method: 'Efectivo', notes: '' });
    setPaymentError('');
  };

  const openEditGroupDialog = () => {
    setEditGroupData({ nombre: group.nombre || group.name, descripcion: group.descripcion || '' });
    setEditGroupDialog({ open: true });
  };

  const moreMenuItems = [
    { label: 'Miembros', icon: <PeopleIcon />, tabIndex: 2 },
    { label: 'Reportes', icon: <AssessmentIcon />, tabIndex: 3 },
    { label: 'Actividad', icon: <HistoryIcon />, tabIndex: 4 },
  ];

  const handleMoreMenuOpen = (event) => setMoreAnchor(event.currentTarget);
  const handleMoreMenuClose = () => setMoreAnchor(null);
  const handleMoreMenuItemClick = (tabIndex) => {
    setActiveTab(tabIndex);
    handleMoreMenuClose();
  };

  if (loading) {
    return <GroupDetailsLoadingSkeleton />;
  }

  if (!group) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>Grupo no encontrado</Alert>
        <Button variant="contained" onClick={() => navigate('/groups')}>Volver a grupos</Button>
      </Container>
    );
  }

  const isAdmin = group?.creator_id === user?.id || group?.members?.find(m => m.user?.id === user?.id)?.role === 'admin';

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/groups')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {group.nombre || group.name}
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={resetExpenseDialog}
            sx={{ textTransform: 'none', fontWeight: 500 }}>
            Agregar Gasto
          </Button>
          {isAdmin && (
            <Button variant="outlined" startIcon={<PersonAddIcon />}
              onClick={() => { setInviteDialog({ open: true }); setInviteEmail(''); setInviteError(''); }}
              sx={{ textTransform: 'none', fontWeight: 500 }}>
              Invitar
            </Button>
          )}
          {isAdmin && (
            <Button variant="outlined" startIcon={<SettingsIcon />} onClick={openEditGroupDialog}
              sx={{ textTransform: 'none', fontWeight: 500 }}>
              Config
            </Button>
          )}
        </Box>
      </Box>

      <Box sx={{ mb: 4, borderRadius: 1, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <Tabs
          value={activeTab <= 1 ? activeTab : false}
          onChange={(_, v) => { if (v <= 1) setActiveTab(v); }}
          aria-label="Detalles del grupo"
        >
          <Tab icon={<AttachMoneyIcon />} label="Gastos" iconPosition="start" sx={{ fontWeight: 500, textTransform: 'none' }} />
          <Tab icon={<BusinessIcon />} label="Saldos" iconPosition="start" sx={{ fontWeight: 500, textTransform: 'none' }} />
          <Tab
            icon={<MoreVertIcon />}
            label={activeTab >= 2 ? moreMenuItems.find(i => i.tabIndex === activeTab)?.label || 'Más' : 'Más'}
            iconPosition="start"
            sx={{ fontWeight: 500, textTransform: 'none' }}
            aria-haspopup="menu"
            onClick={(e) => { e.stopPropagation(); handleMoreMenuOpen(e); }}
          />
        </Tabs>
        <Menu
          anchorEl={moreAnchor}
          open={Boolean(moreAnchor)}
          onClose={handleMoreMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        >
          {moreMenuItems.map((item) => (
            <MenuItem
              key={item.tabIndex}
              onClick={() => handleMoreMenuItemClick(item.tabIndex)}
              selected={activeTab === item.tabIndex}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText>{item.label}</ListItemText>
            </MenuItem>
          ))}
        </Menu>
      </Box>

      <Box display="flex" gap={1} mb={2}>
        <Button disabled={!expenses.length} onClick={() => exportExpensesToCSV(expenses, group)}>Exportar gastos CSV</Button>
        <Button disabled={!expenses.length} onClick={() => exportDebtAnalysisToCSV(debtAnalysis, group)}>Exportar saldos CSV</Button>
      </Box>
      <Box>
        {activeTab === 0 && (
          <ExpensesTab
            stats={stats}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            filteredMovements={filteredMovements}
            onDeleteMovement={(item) => {
              if (item.type === 'expense') setDeleteDialog({ open: true, expense: item });
              else if (item.type === 'payment') setDeletePaymentDialog({ open: true, payment: item });
            }}
            onAddExpense={resetExpenseDialog}
            canManageMovement={item => isAdmin || item.payerId === user?.id}
            onEditMovement={item => {
              const expense = expenses.find(e => e.id === item.id);
              setEditingExpense(expense);
              setNewExpense({ monto: expense.monto, categoria: expense.categoria, descripcion: expense.descripcion, fecha: expense.fecha });
              setExpenseError(''); setAddExpenseDialog({ open: true });
            }}
          />
        )}
        {activeTab === 1 && (
          <BalancesTab stats={stats} debtAnalysis={debtAnalysis} onOpenDebtPayment={resetDebtPaymentDialog} />
        )}
        {activeTab === 2 && (
          <MembersTab
            group={group}
            user={user}
            onUpdateRole={(member) => setUpdateRoleDialog({ open: true, member })}
            onRemoveMember={(member) => setRemoveMemberDialog({ open: true, member })}
          />
        )}
        {activeTab === 3 && (
          <ReportsTab expenses={expenses} debtAnalysis={debtAnalysis} />
        )}
        {activeTab === 4 && (
          <ActivityList groupId={groupId} />
        )}
      </Box>

      <DeleteConfirmationDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, expense: null })}
        onConfirm={() => handleDeleteExpense(deleteDialog.expense?.id)}
        title="Eliminar Gasto"
        message={`¿Eliminar el gasto "${deleteDialog.expense?.description}"?`}
      />
      <DeleteConfirmationDialog
        open={deletePaymentDialog.open}
        onClose={() => setDeletePaymentDialog({ open: false, payment: null })}
        onConfirm={() => handleDeletePayment(deletePaymentDialog.payment?.id)}
        title="Eliminar Pago"
        message={`¿Estás seguro de que quieres eliminar el pago "${deletePaymentDialog.payment?.description}"?`}
      />
      <InviteMemberDialog
        open={inviteDialog.open}
        onClose={() => { setInviteDialog({ open: false }); setInviteEmail(''); setInviteError(''); }}
        inviteEmail={inviteEmail}
        inviteError={inviteError}
        onEmailChange={setInviteEmail}
        onSubmit={handleInviteMember}
      />
      <AddExpenseDialog
        open={addExpenseDialog.open}
        onClose={() => setAddExpenseDialog({ open: false })}
        editing={Boolean(editingExpense)}
        newExpense={newExpense}
        expenseError={expenseError}
        onExpenseChange={handleExpenseFieldChange}
        onSubmit={handleAddExpense}
      />
      <DebtPaymentDialog
        open={debtPaymentDialog.open}
        onClose={() => setDebtPaymentDialog({ open: false, debt: null })}
        group={group}
        currentUserId={user?.id}
        newPayment={newPayment}
        paymentError={paymentError}
        onPaymentChange={handleExpenseChange}
        onSubmit={handleCreateDebtPayment}
      />
      <EditGroupDialog
        open={editGroupDialog.open}
        onClose={() => setEditGroupDialog({ open: false })}
        editGroupData={editGroupData}
        onChange={(field, value) => setEditGroupData(prev => ({ ...prev, [field]: value }))}
        onSubmit={handleUpdateGroup}
      />
      <UpdateRoleDialog
        open={updateRoleDialog.open}
        onClose={() => setUpdateRoleDialog({ open: false, member: null })}
        member={updateRoleDialog.member}
        error={roleUpdateError}
        onUpdateRole={handleUpdateRole}
      />
      <RemoveMemberDialog
        open={removeMemberDialog.open}
        onClose={() => setRemoveMemberDialog({ open: false, member: null })}
        member={removeMemberDialog.member}
        onConfirm={handleRemoveMember}
      />

      <Snackbar open={!!success} autoHideDuration={3000} onClose={() => setSuccess('')}>
        <Alert severity="success" sx={{ width: '100%' }}>{success}</Alert>
      </Snackbar>
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError('')}>
        <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>
      </Snackbar>
    </Container>
  );
}

export default GroupDetails;
