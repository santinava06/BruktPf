export function isTauriRuntime() {
  return typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);
}

export function isNativeRuntime() {
  return isTauriRuntime() || (typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.() === true);
}

export function isAndroidRuntime() {
  return typeof window !== 'undefined' && window.Capacitor?.getPlatform?.() === 'android';
}
