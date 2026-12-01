import { useRef, useEffect } from 'react';

/**
 * Hook that triggers a CSS shake animation when an error string becomes non-empty.
 * Returns a ref to attach to the element that should shake.
 *
 * Usage:
 *   const shakeRef = useShakeError(error);
 *   <Paper ref={shakeRef}>...</Paper>
 */
export function useShakeError(error) {
  const ref = useRef(null);

  useEffect(() => {
    if (!error || !ref.current) return;
    const el = ref.current;

    el.style.animation = 'none';
    // Force reflow
    void el.offsetHeight;
    el.style.animation = 'shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both';

    const timer = setTimeout(() => {
      el.style.animation = '';
    }, 500);

    return () => clearTimeout(timer);
  }, [error]);

  return ref;
}
