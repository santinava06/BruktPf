import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';

export default function GroupCard({ group, onDeleteClick }) {
  const navigate = useNavigate();

  const initials = (group.nombre || group.name || 'G')
    .split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

  return (
    <Card
      sx={{
        cursor: 'pointer',
        '&:hover': { borderColor: 'primary.main' },
      }}
      onClick={() => navigate(`/groups/${group.id}`)}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: 40, height: 40, fontSize: '0.875rem', fontWeight: 500 }}>
          {initials}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {group.nombre || group.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {group.members?.length || 0} miembro{(group.members?.length || 0) !== 1 && 's'}
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); onDeleteClick?.(group); }}
          sx={{ opacity: 0.4, '&:hover': { opacity: 1, color: 'error.main' } }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardContent>
    </Card>
  );
}
