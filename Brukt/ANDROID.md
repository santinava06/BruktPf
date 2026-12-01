# Brukt para Android

La aplicación Android reutiliza el frontend React/MUI mediante Capacitor. Conserva los mismos módulos y diseño: acceso y registro, gastos personales, grupos, movimientos compartidos, balances, pagos, invitaciones, amistades, perfil, preferencias y cambio de contraseña.

La app usa `https://brukt-api.santnavarro08.workers.dev/api` en builds de producción y abre directamente el login cuando no existe una sesión.

## Comandos

```powershell
npm run android:sync
npm run android:open
```

Para generar un APK de depuración con Android SDK configurado:

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
npm run android:build
```

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

La versión para distribuir por Play Store debe usar una clave de firma de producción y el formato AAB; no se debe distribuir el APK `debug` fuera de pruebas personales.
