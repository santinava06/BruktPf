import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export default function InvitationCard({ invitation, onAccept, onReject }) {
  return (
    <Card variant="outlined" sx={{ mb: 1.5, borderColor: 'primary.main', borderStyle: 'dashed' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {invitation.group?.nombre || invitation.group?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            De: {invitation.invited_by?.email || invitation.invited_by?.nombre}
          </Typography>
        </Box>
        <Box display="flex" gap={0.5}>
          <Button variant="contained" size="small" onClick={() => onAccept?.(invitation.id)} sx={{ textTransform: 'none' }}>
            Aceptar
          </Button>
          <Button variant="outlined" color="error" size="small" onClick={() => onReject?.(invitation.id)} sx={{ textTransform: 'none' }}>
            Rechazar
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
