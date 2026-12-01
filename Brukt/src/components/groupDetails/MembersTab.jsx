import React from 'react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PeopleIcon from '@mui/icons-material/People';

export default function MembersTab({ group, user, onUpdateRole, onRemoveMember }) {
  const isAdmin = group?.members?.find(m => m.user?.id === user?.id)?.role === 'admin';

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>Miembros del Grupo</Typography>
        <Typography variant="body2" color="text.secondary">
          {group?.members?.length || 0} miembros
        </Typography>
      </Box>

      {(!group?.members || group.members.length === 0) ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <PeopleIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
          <Typography variant="subtitle1" color="text.secondary">No hay miembros aún</Typography>
          <Typography variant="body2" color="text.secondary">
            Invita a familiares, amigos o compañeros para comenzar a compartir gastos
          </Typography>
        </Paper>
      ) : (
        <Paper variant="outlined">
          {group.members.map((member, index) => (
            <React.Fragment key={member.id}>
              <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontSize: '0.875rem', fontWeight: 500 }}>
                  {(member.user?.email?.charAt(0) || 'U').toUpperCase()}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>{member.user?.nombre || 'Usuario'}{member.user?.email ? ` (${member.user.email})` : ''}</Typography>
                  <Box display="flex" gap={0.5} mt={0.5}>
                    <Chip
                      label={member.role === 'admin' ? 'Admin' : member.role === 'moderator' ? 'Moderador' : 'Miembro'}
                      size="small"
                      variant="outlined"
                      color={member.role === 'admin' ? 'error' : member.role === 'moderator' ? 'warning' : 'default'}
                    />
                    {member.user?.id === group.creator_id && (
                      <Chip label="Propietario" size="small" variant="outlined" color="info" />
                    )}
                  </Box>
                </Box>
                {isAdmin && member.user?.id !== group.creator_id && member.user?.id !== user?.id && (
                  <Box display="flex" gap={0.5}>
                    <IconButton size="small" onClick={() => onUpdateRole(member)} title="Cambiar Rol">
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => onRemoveMember(member)} title="Eliminar Miembro">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
              {index < group.members.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </Paper>
      )}
    </>
  );
}
