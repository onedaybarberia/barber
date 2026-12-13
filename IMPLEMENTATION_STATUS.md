# Estado de One Day Barbería

4 de diciembre de 2026.

- La URL existente apunta a un pool de Neon con PostgreSQL 18. Postgres.js 4.2 validó TLS con `verify-full`, channel binding obligatorio y la afinidad de conexión dentro de una transacción. El runtime, la migración y la inicialización comparten `DATABASE_URL`.
- Neon recibió `0000_baseline` y `0001_in_person_booking`. Verifiqué 16 tablas, las cinco relaciones de citas y las restricciones de solapamiento, duración e idempotencia. Una segunda ejecución confirmó que el esquema está al día.
- El administrador y la agenda inicial quedaron pendientes por decisión del propietario. `db:init` rechazó la contraseña configurada por longitud. Neon conserva cero administradores, servicios activos y citas.
- La aplicación local conectada a Neon respondió en el catálogo y en la disponibilidad sin caché. Chrome validó tamaños móvil y escritorio, la protección de administración y el rechazo de enlaces privados inválidos.
- Lint, TypeScript, siete pruebas unitarias, integración y Playwright pasaron. La base aislada permitió verificar concurrencia, creación y edición de citas, calendario administrativo, persistencia tras reinicio, cookies HTTPS y la inicialización idempotente con bcrypt.
- Falta inicializar el administrador, cargar servicios reales, confirmar la URL HTTPS de cada ambiente y verificar un Preview. La CLI de Vercel no encontró un proyecto de One Day Barbería accesible. El origen de `.env` sigue apuntando a localhost.
