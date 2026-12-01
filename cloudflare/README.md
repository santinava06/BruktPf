# Brukt API en Cloudflare Workers + D1

Este directorio reemplaza el proceso Express/PostgreSQL por un Worker y una base D1. Mantiene el prefijo `/api` y los contratos usados por el frontend: autenticación, perfiles, gastos personales, categorías, preferencias, grupos, gastos compartidos, balances, invitaciones, amistades, pagos e historial.

## Antes del corte

1. Mantener Render y PostgreSQL activos: son la fuente de verdad hasta terminar la validación.
2. Crear una copia de seguridad de PostgreSQL.
3. Instalar dependencias y autenticar Wrangler:

   ```powershell
   cd cloudflare
   npm install
   npx wrangler login
   npm run db:create
   ```

4. Copiar el `database_id` que devuelve Wrangler en `wrangler.jsonc`, reemplazando `REPLACE_WITH_D1_DATABASE_ID`.
5. Crear los secretos, que nunca se guardan en `wrangler.jsonc`:

   ```powershell
   npx wrangler secret put JWT_SECRET
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put EMAIL_FROM
   ```

   `RESEND_API_KEY` y `EMAIL_FROM` sólo son necesarios para recuperación de contraseña. El Worker usa Resend en lugar de SMTP.
6. Configurar `ALLOWED_ORIGINS` y `FRONTEND_URL` con las URLs reales de la web y el dominio de producción. Para valores sensibles usar `wrangler secret put`; para estos dos valores se puede editar `vars` en `wrangler.jsonc`.

## Crear e importar D1

Ejecutar primero el esquema remoto:

```powershell
cd cloudflare
npm run db:migrate:remote
```

Durante una breve ventana de mantenimiento, detener escrituras en el backend anterior y exportar los datos desde la carpeta `backend`:

```powershell
New-Item -ItemType Directory -Force ../cloudflare/data
node scripts/export-to-d1.mjs > ../cloudflare/data/brukt.sql
cd ../cloudflare
npx wrangler d1 execute brukt --remote --file data/brukt.sql
```

El exportador conserva IDs y transforma importes decimales de PostgreSQL a centavos enteros en D1. No subir `data/brukt.sql`: puede contener hashes de contraseñas y datos personales.

Validar conteos antes del cambio de tráfico:

```powershell
npx wrangler d1 execute brukt --remote --command "SELECT COUNT(*) AS users FROM users"
npx wrangler d1 execute brukt --remote --command "SELECT COUNT(*) AS personal_expenses FROM personal_expenses"
npx wrangler d1 execute brukt --remote --command "SELECT COUNT(*) AS group_expenses FROM group_expenses"
```

## Despliegue y corte

```powershell
npm run check
npm run deploy
```

Tras obtener la URL del Worker, definir `VITE_API_URL` con `<URL_DEL_WORKER>/api`, reconstruir el frontend y actualizar la CSP de `Brukt/src-tauri/tauri.conf.json` para permitir esa URL. Probar registro o login, gastos personales, grupo, invitación y un pago antes de apagar Render.

Para desarrollo local: copiar `.dev.vars.example` a `.dev.vars`, completar `JWT_SECRET`, ejecutar `npm run db:migrate:local` y luego `npm run dev`.
