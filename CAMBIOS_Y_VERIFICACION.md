# Correcciones y verificación de Brukt

## Funcionamiento

Brukt es una aplicación web React con API Express y PostgreSQL. La carpeta no contiene un proyecto Tauri. Los usuarios crean grupos, invitan miembros, registran gastos con reparto igualitario, consultan saldos y registran pagos para cancelar deudas. El registro de un pago no transfiere dinero real.

Los saldos se calculan en el servidor con centavos enteros. Cada gasto guarda los participantes y sus importes; agregar un miembro no cambia gastos anteriores. Los centavos sobrantes se asignan por ID de usuario de manera determinista. El plan de pagos compensa saldos mediante un algoritmo voraz; no garantiza el mínimo matemático de transferencias.

## Cambios

- Autenticación con sesiones de 24 horas, cierre de sesión revocable y cancelación de todas las sesiones al cambiar o recuperar contraseña. Eliminados los accesos públicos de desarrollo y los registros de credenciales.
- Recuperación con enlaces de un solo uso, caducidad de una hora y envío SMTP real. Sin SMTP configurado se informa un error; no se simula el envío.
- Permisos para administrar grupos, roles e invitaciones. El pagador y los administradores pueden editar o eliminar movimientos. No se puede retirar un miembro con saldo pendiente.
- Importes y fechas validados. Escrituras de movimientos y sus auditorías en transacciones; bloqueo por grupo para impedir pagos simultáneos que excedan la deuda.
- Edición de grupos y gastos, saldos centralizados, filtros de movimientos, historial de actividad y exportación CSV conectados. CSV protege valores que podrían ejecutarse como fórmulas en una planilla.
- Categorías personalizadas y preferencias persistentes: moneda de presentación, formato de fecha, visibilidad de correo y notificaciones. La moneda elegida cambia la presentación; no convierte importes entre divisas. Idioma disponible: español.
- Gastos personales privados: cada usuario puede registrar, filtrar por mes, editar y eliminar sus propios movimientos sin afectar grupos, deudas ni otros usuarios.
- Migraciones explícitas; el servidor no altera el esquema al iniciar. Salud devuelve error si PostgreSQL no está disponible. CORS restringido a los orígenes configurados.
- Rollup fijado a 4.63.0: la comprobación local con 4.64.0 consumía varios GB durante la optimización; 4.63.0 termina en segundos con la optimización activada.
- Dependencias actualizadas, pruebas reales y eliminación de implementaciones duplicadas sin uso. Importaciones directas de iconos y división del código de producción.

## Datos locales

Se respaldó la base local antes de migrar, en `backend/.local-backups/`. También se respaldó su configuración. Los registros y los importes existentes se compararon antes y después. Se reforzó la clave JWT local; las sesiones antiguas requieren iniciar sesión otra vez.

Los gastos históricos no guardaban sus participantes originales. La migración los reconstruye a partir de los miembros actuales y del pagador. Esta limitación de los datos originales no se puede recuperar automáticamente. Los gastos nuevos sí conservan su reparto.

## Ejecución

1. Iniciar PostgreSQL con Docker, usando la configuración de `backend/docker-compose.yml`.
2. Configurar `backend/.env` siguiendo `backend/.env.example`. Usar una clave JWT aleatoria de al menos 32 caracteres y contraseñas propias.
3. En `backend`: `npm ci`, `npm run db:migrate`, `npm run dev`.
4. En `Brukt`: `npm ci`, `npm run dev`. La API local usa `http://localhost:3001/api`; comprobar `VITE_API_URL`.

Para recuperación de contraseña, completar SMTP_HOST, SMTP_PORT, SMTP_FROM y, cuando corresponda, SMTP_USER y SMTP_PASSWORD. FRONTEND_URL debe apuntar al frontend. DEV_RESET_LINK solo admite enlaces de desarrollo con NODE_ENV=development; mantenerlo desactivado en producción.

Antes de desplegar: hacer una copia de la base, ejecutar las migraciones explícitamente, configurar HTTPS, DATABASE_URL, HOST, FRONTEND_URL y ALLOWED_ORIGINS. TRUST_PROXY solo debe activarse detrás de un proxy de confianza.

## Verificación reproducible

- Frontend: `npm run lint`, `npm test`, `npm run build`, `npm audit`.
- Backend: `npm test`, `npm audit`.
- Integración: levantar un PostgreSQL separado llamado `brukt_test` en localhost:55432; ejecutar `npm run test:integration` desde backend. El ejecutor rechaza nombres y destinos ajenos al entorno de prueba, y elimina únicamente sus datos de prueba.
- Ejemplo de contenedor aislado: `docker run --name brukt-test-db-20261004 -e POSTGRES_PASSWORD=brukt_test_only -e POSTGRES_DB=brukt_test -p 127.0.0.1:55432:5432 -d postgres:15`.

La integración cubre autorización, reparto histórico, roles, edición, pagos concurrentes, privacidad, preferencias, cierre de sesión, cambio de contraseña, recuperación de un solo uso, migración de datos antiguos y ejecución repetida de migraciones. También se comprobó en navegador la creación y edición persistente de un gasto, el reparto de centavos y su historial.

No se ha desplegado esta versión ni configurado un proveedor de correo externo. No se añadieron OCR, reparto por porcentajes, conversión de divisas, funcionamiento offline ni pagos bancarios.

## Aplicación de escritorio Tauri

El frontend también se puede ejecutar como aplicación de escritorio con Tauri 2. `Brukt/src-tauri` contiene la configuración Rust, permisos mínimos y los iconos generados desde el logo del proyecto. La ventana se conecta al mismo backend HTTP; no contiene datos de la base ni credenciales.

Al abrir la app Tauri sin sesión, la ruta inicial redirige directamente a Login. La landing permanece disponible únicamente en la versión web.

Desde `Brukt`, usar `npm run tauri:dev` para desarrollo y `npm run tauri:build` para empaquetar. Antes de distribuir, revisar `VITE_API_URL` en `.env.production` y asegurar que la URL de API esté incluida en la política de conexiones de `src-tauri/tauri.conf.json`.

## Resultado de esta ejecución

Pasaron 7 pruebas unitarias de backend, 11 flujos de integración con PostgreSQL, 4 pruebas de frontend, la actualización de esquema antiguo y la repetición de migraciones. ESLint y las auditorías de ambos proyectos terminaron sin errores ni vulnerabilidades detectadas. La compilación optimizada terminó en aproximadamente 8 segundos, sin advertencias de tamaño de JavaScript. Se verificó también en navegador la versión compilada con datos aislados.

El logo conserva el archivo original de aproximadamente 1,4 MB. La configuración `.env.production` existente apunta a Render; la prueba local de producción se compiló sobrescribiendo temporalmente VITE_API_URL hacia localhost, sin desplegar ni modificar la configuración de Render.
