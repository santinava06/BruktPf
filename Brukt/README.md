# Frontend de Brukt

React, Vite y Material UI. Ejecutar `npm ci` y `npm run dev`. Configurar `VITE_API_URL=http://localhost:3001/api` para usar la API local.

Validar con `npm run lint`, `npm test` y `npm run build`. Consultar [funcionamiento y correcciones](../CAMBIOS_Y_VERIFICACION.md).

## Aplicación de escritorio

El mismo frontend funciona como aplicación Tauri para Windows. Requiere Rust estable, las herramientas de compilación de Visual Studio y WebView2.

- `npm run tauri:dev` abre la aplicación nativa y ejecuta Vite automáticamente.
- `npm run tauri:build` genera el ejecutable y el instalador configurado por Tauri.

## Aplicación Android

La aplicación Android usa Capacitor y comparte el frontend, los módulos y el diseño con la web y el escritorio. Consultar [ANDROID.md](./ANDROID.md) para sincronizar el proyecto, abrirlo en Android Studio y generar un APK.

En desarrollo, usá `VITE_API_URL=http://localhost:3001/api` junto con el backend local. La compilación de producción toma el valor de `.env.production`; ajustalo antes de distribuir la aplicación. La app de escritorio consume la API por HTTPS o HTTP local y no incluye ni arranca PostgreSQL o Express dentro del ejecutable.
