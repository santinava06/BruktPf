import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useLocation, useNavigate } from 'react-router-dom';

export default function AppTabs({ tabs = [] }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
      {tabs.map((tab) => {
        const active = isActive(tab.path);
        return (
          <Box key={tab.path} sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center' }}>
            <Button
              startIcon={tab.icon}
              onClick={() => navigate(tab.path)}
              disableRipple
              sx={{
                textTransform: 'none',
                fontWeight: active ? 500 : 400,
                fontSize: '0.8125rem',
                px: 2,
                color: active ? 'text.primary' : 'text.secondary',
                transition: 'color 150ms ease',
                '&:hover': { background: 'transparent', color: 'text.primary' },
              }}
            >
              {tab.label}
            </Button>
            {active && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  bgcolor: 'text.primary',
                  borderRadius: '1px 1px 0 0',
                }}
              />
            )}
          </Box>
        );
      })}
    </Box>
  );
}
