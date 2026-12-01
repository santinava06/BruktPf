import React from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import Box from '@mui/material/Box';
import { useThemeMode } from '../../hooks/useThemeMode';

const iconVariants = {
  initial: { scale: 0, rotate: -90, opacity: 0 },
  animate: { scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 400, damping: 20 } },
  exit: { scale: 0, rotate: 90, opacity: 0, transition: { duration: 0.15 } },
};

function SunIcon({ color }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <Motion.line x1="12" y1="1" x2="12" y2="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2, duration: 0.3 }} />
      <Motion.line x1="12" y1="21" x2="12" y2="23" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.3 }} />
      <Motion.line x1="4.22" y1="4.22" x2="5.64" y2="5.64" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.3 }} />
      <Motion.line x1="18.36" y1="18.36" x2="19.78" y2="19.78" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.35, duration: 0.3 }} />
      <Motion.line x1="1" y1="12" x2="3" y2="12" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.3 }} />
      <Motion.line x1="21" y1="12" x2="23" y2="12" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 0.3 }} />
      <Motion.line x1="4.22" y1="19.78" x2="5.64" y2="18.36" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.3 }} />
      <Motion.line x1="18.36" y1="5.64" x2="19.78" y2="4.22" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.55, duration: 0.3 }} />
    </svg>
  );
}

function MoonIcon({ color }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Motion.path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />
    </svg>
  );
}

function SystemIcon({ color }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Motion.rect
        x="2" y="3" width="20" height="14" rx="2" ry="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      />
      <Motion.line x1="8" y1="21" x2="16" y2="21" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.3 }} />
      <Motion.line x1="12" y1="17" x2="12" y2="21" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.35, duration: 0.3 }} />
    </svg>
  );
}

export default function ThemeToggleIcon({ size = 24, forcedMode, sx = {} }) {
  const { mode, resolvedMode } = useThemeMode();
  const displayMode = forcedMode || mode;
  const color = resolvedMode === 'dark' ? '#fbbf24' : '#4ade80';

  return (
    <Box
      sx={{
        width: size,
        height: size,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
    >
      <AnimatePresence mode="wait">
        {displayMode === 'light' && (
          <Motion.div
            key="sun"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          >
            <SunIcon color={color} />
          </Motion.div>
        )}
        {displayMode === 'dark' && (
          <Motion.div
            key="moon"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          >
            <MoonIcon color={color} />
          </Motion.div>
        )}
        {displayMode === 'system' && (
          <Motion.div
            key="system"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          >
            <SystemIcon color={color} />
          </Motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
