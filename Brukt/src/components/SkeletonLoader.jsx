import React from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';

/**
 * Skeleton loader para tarjeta de grupo
 */
export function GroupCardSkeleton() {
  return (
    <Card sx={{ height: '100%', borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Skeleton variant="circular" width={48} height={48} />
          <Box sx={{ flexGrow: 1 }}>
            <Skeleton variant="text" width="60%" height={32} />
            <Skeleton variant="text" width="40%" height={24} />
          </Box>
        </Box>
        <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="80%" height={20} />
        <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Skeleton variant="text" width="50%" height={16} />
        </Box>
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton loader para lista de grupos
 */
export function GroupsListSkeleton({ count = 6 }) {
  return (
    <Grid container spacing={3}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
          <GroupCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
}

/**
 * Skeleton loader para tabla de gastos
 */
export function ExpenseTableSkeleton({ rows = 5 }) {
  return (
    <Box>
      <Skeleton variant="rectangular" width="100%" height={56} sx={{ mb: 1, borderRadius: 1 }} />
      {Array.from({ length: rows }).map((_, index) => (
        <Box key={index} sx={{ mb: 1 }}>
          <Skeleton variant="rectangular" width="100%" height={52} sx={{ borderRadius: 1 }} />
        </Box>
      ))}
    </Box>
  );
}

/**
 * Skeleton loader para tarjetas de estadísticas
 */
export function StatsCardSkeleton() {
  return (
    <Card sx={{ borderRadius: 3, height: '100%' }}>
      <CardContent sx={{ textAlign: 'center', p: 4 }}>
        <Skeleton variant="circular" width={70} height={70} sx={{ mx: 'auto', mb: 3 }} />
        <Skeleton variant="text" width="60%" height={48} sx={{ mx: 'auto', mb: 1 }} />
        <Skeleton variant="text" width="80%" height={24} sx={{ mx: 'auto' }} />
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton loader para tarjeta de amigo
 */
export function FriendCardSkeleton() {
  return (
    <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Skeleton variant="circular" width={42} height={42} />
            <Box>
              <Skeleton variant="text" width={120} height={20} />
              <Skeleton variant="text" width={160} height={16} />
            </Box>
          </Box>
          <Skeleton variant="rounded" width={32} height={32} sx={{ borderRadius: 1 }} />
        </Box>
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton loader para lista de amigos
 */
export function FriendsListSkeleton({ count = 4 }) {
  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
      <Box mb={2.5}>
        <Skeleton variant="text" width="30%" height={28} />
      </Box>
      <Grid container spacing={2}>
        {Array.from({ length: count }).map((_, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <FriendCardSkeleton />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}

/**
 * Skeleton loader para item de actividad
 */
export function ActivityItemSkeleton() {
  return (
    <Box display="flex" alignItems="flex-start" gap={2} py={2}>
      <Skeleton variant="circular" width={40} height={40} />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="70%" height={18} />
        <Skeleton variant="text" width="40%" height={14} sx={{ mt: 0.5 }} />
      </Box>
      <Skeleton variant="text" width={60} height={18} />
    </Box>
  );
}

/**
 * Skeleton loader para lista de actividad
 */
export function ActivityListSkeleton({ count = 5 }) {
  return (
    <Box>
      {Array.from({ length: count }).map((_, index) => (
        <React.Fragment key={index}>
          <ActivityItemSkeleton />
          {index < count - 1 && <Skeleton variant="rectangular" width="100%" height={1} sx={{ opacity: 0.3 }} />}
        </React.Fragment>
      ))}
    </Box>
  );
}

/**
 * Skeleton loader para tarjeta de miembro
 */
export function MemberCardSkeleton() {
  return (
    <Box display="flex" alignItems="center" gap={2} py={1.5}>
      <Skeleton variant="circular" width={44} height={44} />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width={140} height={20} />
        <Skeleton variant="text" width={100} height={14} sx={{ mt: 0.5 }} />
      </Box>
      <Skeleton variant="rounded" width={70} height={24} sx={{ borderRadius: 1 }} />
    </Box>
  );
}

/**
 * Skeleton loader para lista de miembros
 */
export function MembersListSkeleton({ count = 4 }) {
  return (
    <Box>
      {Array.from({ length: count }).map((_, index) => (
        <React.Fragment key={index}>
          <MemberCardSkeleton />
          {index < count - 1 && <Skeleton variant="rectangular" width="100%" height={1} sx={{ opacity: 0.3 }} />}
        </React.Fragment>
      ))}
    </Box>
  );
}

/**
 * Skeleton loader para página de detalles de grupo (inline loading)
 */
export function GroupDetailsLoadingSkeleton() {
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1000, mx: 'auto' }}>
      <Stack spacing={3}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Skeleton variant="circular" width={44} height={44} />
          <Skeleton variant="text" width="35%" height={40} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Skeleton variant="rounded" width={110} height={40} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" width={110} height={40} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" width={110} height={40} sx={{ borderRadius: 2 }} />
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={100} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3 }} />
      </Stack>
    </Box>
  );
}
