import React, { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PeopleIcon from '@mui/icons-material/People';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { getFriends, getPendingRequests, sendFriendRequest, acceptFriendRequest, deleteFriendship } from '../services/friends';
import { FriendsListSkeleton } from '../components/SkeletonLoader';

export default function Friends() {
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [friendEmail, setFriendEmail] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [friendsData, requestsData] = await Promise.all([
        getFriends(),
        getPendingRequests()
      ]);
      const friendsList = friendsData.friends || friendsData || [];
      const requestsList = requestsData.requests || requestsData || [];
      setFriends(Array.isArray(friendsList) ? friendsList : []);
      setPendingRequests(Array.isArray(requestsList) ? requestsList : []);
    } catch {
      setError('Error al cargar la información de amigos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSendRequest = async () => {
    if (!friendEmail.trim()) return;
    setSending(true);
    setError(null);
    try {
      await sendFriendRequest(friendEmail.trim());
      setSuccess('Solicitud de amistad enviada con éxito');
      setFriendEmail('');
      setAddDialogOpen(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error al enviar la solicitud');
    } finally {
      setSending(false);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    setError(null);
    try {
      await acceptFriendRequest(requestId);
      setSuccess('Solicitud de amistad aceptada');
      loadData();
    } catch {
      setError('Error al aceptar la solicitud');
    }
  };

  const handleRejectOrDelete = async (id, isFriend = false) => {
    setError(null);
    try {
      await deleteFriendship(id);
      setSuccess(isFriend ? 'Amigo eliminado' : 'Solicitud rechazada');
      loadData();
    } catch {
      setError('Error al procesar la acción');
    }
  };

  const getInitials = (name, email) => {
    const str = name || email || 'U';
    return str.split(' ').map(part => part.charAt(0)).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>Mis Amigos</Typography>
        <Button variant="contained" startIcon={<PersonAddIcon />}
          onClick={() => setAddDialogOpen(true)} sx={{ textTransform: 'none', fontWeight: 500 }}>
          Añadir
        </Button>
      </Box>

      {error && <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 2 }}>{success}</Alert>}

      {loading ? (
        <FriendsListSkeleton />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {pendingRequests.length > 0 && (
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
                Solicitudes Pendientes ({pendingRequests.length})
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {pendingRequests.map((req) => (
                  <Card key={req.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.875rem' }}>
                          {getInitials(req.sender_nombre, req.sender_email || req.email)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {req.sender_nombre || req.nombre || 'Usuario'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {req.sender_email || req.email}
                          </Typography>
                        </Box>
                      </Box>
                      <Box display="flex" gap={0.5}>
                        <Button size="small" variant="contained" startIcon={<CheckIcon />}
                          onClick={() => handleAcceptRequest(req.id)} sx={{ textTransform: 'none' }}>
                          Aceptar
                        </Button>
                        <Button size="small" variant="outlined" color="error" startIcon={<CloseIcon />}
                          onClick={() => handleRejectOrDelete(req.id, false)} sx={{ textTransform: 'none' }}>
                          Rechazar
                        </Button>
                      </Box>
                    </Box>
                  </Card>
                ))}
              </Box>
            </Paper>
          )}

          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
              Mis Amigos ({friends.length})
            </Typography>

            {friends.length === 0 ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Aún no tienes amigos. Haz clic en 'Añadir' para enviar una solicitud.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {friends.map((friend) => (
                  <Card key={friend.id || friend.friendship_id} variant="outlined" sx={{ p: 1.5 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.875rem' }}>
                          {getInitials(friend.nombre || friend.name, friend.email)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {friend.nombre || friend.name || 'Amigo'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">{friend.email}</Typography>
                        </Box>
                      </Box>
                      <Tooltip title="Eliminar amigo">
                        <IconButton size="small" color="error"
                          onClick={() => handleRejectOrDelete(friend.friendship_id || friend.id, true)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>
        </Box>
      )}

      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Añadir Amigo</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus fullWidth label="Email" type="email"
            value={friendEmail}
            onChange={(e) => setFriendEmail(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && friendEmail.trim()) handleSendRequest(); }}
            size="small" sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)} sx={{ textTransform: 'none' }}>Cancelar</Button>
          <Button variant="contained" onClick={handleSendRequest} disabled={!friendEmail.trim() || sending}
            sx={{ textTransform: 'none', fontWeight: 500 }}>
            {sending ? <CircularProgress size={20} color="inherit" /> : 'Enviar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
