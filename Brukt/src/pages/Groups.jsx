import { usePreferences } from '../context/PreferencesContext';
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGlobalDebts } from '../hooks/useGlobalDebts';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import GroupIcon from '@mui/icons-material/Group';
import AddIcon from '@mui/icons-material/Add';
import ReceiptIcon from '@mui/icons-material/Receipt';
import TrendingIcon from '@mui/icons-material/TrendingUp';
import DeleteIcon from '@mui/icons-material/Delete';
import { createGroup, getUserGroups, acceptInvitation, rejectInvitation, getPendingInvitations, deleteGroup } from '../services/groups.js';
import GroupCard from '../components/dashboard/GroupCard.jsx';
import InvitationCard from '../components/dashboard/InvitationCard.jsx';
import CreateGroupDialog from '../components/dialogs/CreateGroupDialog.jsx';

function Groups() {
  const { formatMoney, formatDate } = usePreferences();
  const { user } = useAuth();
  const { totalDebtDetails, globalActivities, calculateTotalDebts } = useGlobalDebts(user?.email);

  const [groups, setGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createDialog, setCreateDialog] = useState(false);
  const [newGroup, setNewGroup] = useState({ nombre: '', descripcion: '' });
  const [groupErrors, setGroupErrors] = useState({});
  const [deleteDialog, setDeleteDialog] = useState({ open: false, group: null });

  const validateField = useCallback((field, value) => {
    switch (field) {
      case 'nombre':
        if (!value.trim()) return 'El nombre del grupo es requerido';
        if (value.trim().length < 3) return 'Mínimo 3 caracteres';
        if (value.trim().length > 50) return 'Máximo 50 caracteres';
        return '';
      case 'descripcion':
        if (value && value.trim().length > 200) return 'Máximo 200 caracteres';
        return '';
      default: return '';
    }
  }, []);

  const isFormValid = useCallback(() => {
    return newGroup.nombre.trim().length >= 3 && newGroup.nombre.trim().length <= 50
      && (!newGroup.descripcion || newGroup.descripcion.trim().length <= 200);
  }, [newGroup]);

  const handleGroupChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewGroup(prev => ({ ...prev, [name]: value }));
    if (groupErrors[name]) setGroupErrors(prev => ({ ...prev, [name]: '' }));
  }, [groupErrors]);

  const handleGroupBlur = useCallback((field) => {
    setGroupErrors(prev => ({ ...prev, [field]: validateField(field, newGroup[field]) }));
  }, [newGroup, validateField]);

  const loadData = useCallback(async () => {
    try {
      const [groupsData, invitationsData] = await Promise.all([
        getUserGroups(), getPendingInvitations()
      ]);
      setGroups(groupsData.groups || groupsData || []);
      setInvitations(invitationsData.invitations || invitationsData || []);
      await calculateTotalDebts(groupsData.groups || groupsData || []);
    } catch (err) {
      console.error('Error loading groups:', err);
      setError('Error al cargar datos');
      setGroups([]);
      setInvitations([]);
    }
  }, [calculateTotalDebts]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreateGroup = async () => {
    if (!isFormValid()) return;
    try {
      await createGroup(newGroup);
      await loadData();
      setCreateDialog(false);
      setNewGroup({ nombre: '', descripcion: '' });
      setGroupErrors({});
      setSuccess('Grupo creado exitosamente');
    } catch (err) {
      console.error('Error creating group:', err);
      setError('Error al crear grupo');
    }
  };

  const handleCloseCreateDialog = () => {
    setCreateDialog(false);
    setNewGroup({ nombre: '', descripcion: '' });
    setGroupErrors({});
  };

  const handleAcceptInvitation = async (id) => {
    try { await acceptInvitation(id); setSuccess('Invitación aceptada'); loadData(); }
    catch { setError('Error al aceptar invitación'); }
  };

  const handleRejectInvitation = async (id) => {
    try { await rejectInvitation(id); setSuccess('Invitación rechazada'); loadData(); }
    catch { setError('Error al rechazar invitación'); }
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      await deleteGroup(groupId);
      setSuccess('Grupo eliminado');
      setDeleteDialog({ open: false, group: null });
      loadData();
    } catch { setError('Error al eliminar grupo'); }
  };

  const totalOwedToMe = totalDebtDetails.whoOwesMe.reduce((a, c) => a + c.amount, 0);
  const totalIOwe = totalDebtDetails.whoIOweTo.reduce((a, c) => a + c.amount, 0);

  return (
    <Box sx={{ minHeight: 'calc(100vh - 48px)', bgcolor: 'background.default' }}>
      <Container maxWidth="md" sx={{ py: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>Mis Grupos</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialog(true)} size="small">
            Crear Grupo
          </Button>
        </Box>

        {/* Invitations */}
        {invitations.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
              Invitaciones ({invitations.length})
            </Typography>
            {invitations.map(inv => (
              <InvitationCard key={inv.id} invitation={inv} onAccept={handleAcceptInvitation} onReject={handleRejectInvitation} />
            ))}
          </Box>
        )}

        {/* Debt summary */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6}>
            <Card>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography variant="caption" color="text.secondary">Te deben</Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'success.main' }}>
                  {formatMoney(totalOwedToMe)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {totalDebtDetails.whoOwesMe.length} persona{totalDebtDetails.whoOwesMe.length !== 1 && 's'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6}>
            <Card>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography variant="caption" color="text.secondary">Debes</Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, color: 'error.main' }}>
                  {formatMoney(totalIOwe)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {totalDebtDetails.whoIOweTo.length} persona{totalDebtDetails.whoIOweTo.length !== 1 && 's'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Groups grid */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
            Tus Grupos ({groups.length})
          </Typography>

          {groups.length > 0 ? (
            <Grid container spacing={2}>
              {groups.map((group) => (
                <Grid item xs={12} sm={6} key={group.id}>
                  <GroupCard group={group} onDeleteClick={(g) => setDeleteDialog({ open: true, group: g })} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <GroupIcon sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.3, mb: 1.5 }} />
              <Typography variant="body1" sx={{ fontWeight: 500, mb: 0.5 }}>Sin grupos aún</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Crea un grupo para compartir gastos
              </Typography>
              <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setCreateDialog(true)}>
                Crear Grupo
              </Button>
            </Box>
          )}
        </Box>

        {/* Recent global activity */}
        {globalActivities.length > 0 && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
              Actividad Reciente
            </Typography>
            <Card>
              <List sx={{ p: 0 }}>
                {globalActivities.slice(0, 5).map((activity, idx) => (
                  <React.Fragment key={`${activity.type}-${activity.id || idx}`}>
                    {idx > 0 && <Divider />}
                    <ListItem sx={{ py: 1.5, px: 2 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {activity.type === 'expense'
                          ? <ReceiptIcon fontSize="small" color="primary" />
                          : <TrendingIcon fontSize="small" color="success" />}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {activity.type === 'expense' ? (activity.description || activity.descripcion) : 'Pago registrado'}
                          </Typography>
                        }
                        secondary={
                          <Typography variant="caption" color="text.secondary">
                            {activity.groupName} · {formatDate(activity.created_at || activity.fecha || activity.payment_date)}
                          </Typography>
                        }
                      />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: activity.type === 'expense' ? 'error.main' : 'success.main' }}>
                        {formatMoney(activity.monto || activity.amount)}
                      </Typography>
                    </ListItem>
                  </React.Fragment>
                ))}
              </List>
            </Card>
          </Box>
        )}
      </Container>

      <CreateGroupDialog
        open={createDialog}
        onClose={handleCloseCreateDialog}
        newGroup={newGroup}
        groupErrors={groupErrors}
        onChange={handleGroupChange}
        onBlur={handleGroupBlur}
        onSubmit={handleCreateGroup}
        isFormValid={isFormValid()}
      />

      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, group: null })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Eliminar Grupo</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Eliminar "{deleteDialog.group?.nombre || deleteDialog.group?.name}"? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, group: null })} size="small">Cancelar</Button>
          <Button onClick={() => handleDeleteGroup(deleteDialog.group?.id)} variant="contained" color="error" size="small">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!success} autoHideDuration={3000} onClose={() => setSuccess('')}>
        <Alert severity="success" sx={{ width: '100%' }}>{success}</Alert>
      </Snackbar>
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError('')}>
        <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>
      </Snackbar>
    </Box>
  );
}

export default Groups;
