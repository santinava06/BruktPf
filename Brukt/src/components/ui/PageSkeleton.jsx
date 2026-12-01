import React from 'react';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

function NavbarSkeleton() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Skeleton variant="circular" width={32} height={32} />
        <Skeleton variant="text" width={100} height={28} />
      </Box>
      <Stack direction="row" spacing={2}>
        <Skeleton variant="text" width={80} height={24} />
        <Skeleton variant="text" width={80} height={24} />
        <Skeleton variant="circular" width={34} height={34} />
      </Stack>
    </Box>
  );
}

function GroupsPageSkeleton() {
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={3}>
        <Skeleton variant="text" width="40%" height={40} />
        <Skeleton variant="text" width="60%" height={24} />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr', lg: '1fr 1fr 1fr 1fr' }, gap: 3, mt: 2 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Box key={i} sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 3 }} />
            </Box>
          ))}
        </Box>
      </Stack>
    </Box>
  );
}

function DetailsPageSkeleton() {
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1000, mx: 'auto' }}>
      <Stack spacing={3}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Skeleton variant="circular" width={56} height={56} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="40%" height={36} />
            <Skeleton variant="text" width="25%" height={20} />
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Skeleton variant="rounded" width={100} height={36} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" width={100} height={36} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" width={100} height={36} sx={{ borderRadius: 2 }} />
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

function FormPageSkeleton() {
  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 480, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Skeleton variant="text" width="50%" height={36} />
        <Skeleton variant="rounded" height={56} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rounded" height={56} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rounded" height={56} sx={{ borderRadius: 1 }} />
        <Skeleton variant="rounded" width="100%" height={48} sx={{ borderRadius: 1 }} />
      </Stack>
    </Box>
  );
}

/**
 * Full-page skeleton loader shown during lazy chunk loading.
 * Detects the current route to show a relevant skeleton shape.
 */
export default function PageSkeleton({ route = 'default' }) {
  const content = (() => {
    switch (route) {
      case 'groups':
        return <GroupsPageSkeleton />;
      case 'details':
        return <DetailsPageSkeleton />;
      case 'form':
        return <FormPageSkeleton />;
      default:
        return <GroupsPageSkeleton />;
    }
  })();

  return (
    <Box sx={{ minHeight: '60vh' }}>
      <NavbarSkeleton />
      <Box sx={{ opacity: 0.7 }}>
        {content}
      </Box>
    </Box>
  );
}
