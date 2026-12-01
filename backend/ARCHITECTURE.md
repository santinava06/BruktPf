# Arquitectura

React → API Express → Sequelize → PostgreSQL.

La autenticación valida JWT, usuario, versión de credencial y revocación. Las rutas de grupos comprueban membresía y rol. `services/groupAccounting.js` carga los movimientos; `services/balances.js` calcula saldos en centavos a partir del reparto persistido. Los cambios de movimientos y su auditoría comparten transacción y bloqueo por grupo.

El esquema se modifica explícitamente con `scripts/migrate.js`. El arranque solo verifica la conexión. Consulte [documentación operativa](../CAMBIOS_Y_VERIFICACION.md).
