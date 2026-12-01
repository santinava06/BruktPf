import React from 'react';
import Box from '@mui/material/Box';

/**
 * Animated SVG checkmark for success states.
 * Uses CSS keyframes for the draw-on effect.
 *
 * Usage:
 *   <SuccessCheckmark size={64} />
 */
export default function SuccessCheckmark({ size = 64, sx = {} }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 52 52"
        style={{ overflow: 'visible' }}
      >
        <circle
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          style={{
            strokeDasharray: 166,
            strokeDashoffset: 166,
            animation: 'checkmark-circle 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards',
            color: 'var(--mui-palette-success-main, #10b981)',
          }}
        />
        <path
          d="M14.1 27.2l7.1 7.2 16.7-16.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 48,
            strokeDashoffset: 48,
            animation: 'checkmark-check 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.4s forwards',
            color: 'var(--mui-palette-success-main, #10b981)',
          }}
        />
      </svg>
    </Box>
  );
}
