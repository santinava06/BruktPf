# Flujo de gastos y pagos

```mermaid
flowchart TD
 A[Usuario autenticado] --> B[Validar datos y membresía]
 B --> C[Bloquear grupo en transacción]
 C --> D{Operación}
 D -->|Gasto| E[Guardar reparto de participantes en centavos]
 D -->|Pago| F[Comprobar deuda y crédito actuales]
 E --> G[Guardar movimiento e historial]
 F --> G
 G --> H[Confirmar transacción]
 H --> I[Consultar saldos desde el servidor]
```
