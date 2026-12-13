# One Day Barbería

Agenda de citas de una hora para una barbería en `America/Monterrey`. Los clientes reservan con su nombre y teléfono, y pueden agregar un correo opcional. El pago se realiza en persona. El equipo administra citas, servicios, disponibilidad y cobros registrados desde el panel.

## Arranque local

1. Instala Node.js 22 o posterior y ejecuta `npm ci`.
2. Crea una base de PostgreSQL vacía en Neon o una rama de desarrollo. Copia `.env.example` a `.env` y configura las variables.
3. Ejecuta `npm run db:migrate` con la conexión de esa base.
4. Ejecuta `npm run db:init` para crear el administrador y la agenda inicial. El script usa bcrypt y conserva la contraseña si el administrador ya existe.
5. Ejecuta `npm run dev` y entra a `http://localhost:3000/auth/iniciar-sesion`.
6. Crea al menos un servicio activo en **Servicios**. Verifica horarios, zona de la agenda y reglas en **Configuración**. Abre `/reservar` en una ventana privada para revisar la disponibilidad.

| Variable | Dónde se utiliza |
| --- | --- |
| `DATABASE_URL` | Servidor y comandos de base de datos. Usa una sola cadena. La URL de Neon con pool funciona también para migrar e inicializar. |
| `AUTH_SECRET` | Servidor. Al menos 32 caracteres aleatorios. Firma sesiones, enlaces privados y claves del límite de solicitudes. Usa un valor diferente por entorno. |
| `ADMIN_EMAIL` | Solo `db:init`. Correo para el administrador inicial. |
| `ADMIN_PASSWORD` | Solo `db:init` para un administrador nuevo. Mínimo de 12 caracteres y máximo de 72 bytes. |

Para generar `AUTH_SECRET`, ejecuta `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Guarda el resultado en el gestor de secretos del entorno. Rotarlo invalida las sesiones y los enlaces privados existentes. `.env` está en `.gitignore`.

## Operación del panel

| Ruta | Uso |
| --- | --- |
| `/admin` | Citas del día, ocupación, horarios disponibles y próximas citas. Cifras distintas para ingresos potenciales y cobros registrados. |
| `/admin/agenda` | Vistas de día, semana y mes. Filtra por estado. Desde un horario libre puedes crear una cita o bloquearlo. Retira bloqueos en la vista diaria. |
| `/admin/citas` | Busca por nombre, teléfono o código. Abre una cita para actualizar contacto, agregar notas, reprogramar, cancelar o registrar el resultado. |
| `/admin/citas/nueva` | Registra una cita recibida por teléfono, WhatsApp o en la barbería. |
| `/admin/servicios` | Crea, edita, ordena y desactiva servicios. El costo y el nombre guardados en citas anteriores conservan su valor original. |
| `/admin/configuracion` | Contacto mostrado en la confirmación, minutos de agenda fijos en 60, anticipación, plazo de cancelación y límite de citas activas por teléfono. |
| `/admin/configuracion/horarios` | Configura tramos por día. Deja un intervalo entre tramos para un descanso. Una excepción por fecha permite festivos, vacaciones o un horario especial. |

El horario inicial reutiliza el horario visible del sitio, de lunes a sábado de 11:00 a 20:00. La anticipación inicial es de 2 horas a 30 días, la cancelación en línea permite hasta 24 horas de anticipación y el límite inicial es de dos citas futuras por teléfono. Para vacaciones, registra un cierre con fecha inicial y final. Confirma los datos de contacto antes de abrir el catálogo.

El cliente recibe un enlace privado y un código. Desde el enlace puede consultar el estado, descargar un archivo `.ics` y cancelar dentro del plazo. Para cancelar fuera del plazo, se indica cómo contactar a la barbería. Los correos y mensajes quedan a cargo del equipo.

## Arquitectura y persistencia

- Next.js 16 App Router y Auth.js Credentials. El panel comprueba el rol y estado del usuario en servidor. Las mutaciones pasan por Server Actions o Route Handlers protegidos. Las contraseñas iniciales se convierten a hashes bcrypt y las sesiones vencen.
- Drizzle sobre PostgreSQL con Postgres.js. El runtime reutiliza un pool por instancia Node.js con hasta tres conexiones, cinco segundos de inactividad y un límite de doce segundos por consulta. Las migraciones abren una conexión, usan una transacción con bloqueo y registran los cambios en el historial de Drizzle. Neon usa TLS con verificación del servidor y respeta `channel_binding` en la URL.
- `users` conserva administradores y usuarios históricos. `appointments` contiene contacto de invitado, relación al servicio, precio exacto, estados, código e identificador idempotente. `appointment_status_history` registra cambios. `working_hours`, `schedule_exceptions`, `schedule_blocks` y `business_settings` controlan la agenda. `rate_limits` persiste contadores con caducidad.
- Crear, reprogramar, cancelar o cambiar disponibilidad usa el mismo bloqueo transaccional de la agenda. Una exclusión GiST impide citas activas superpuestas en PostgreSQL. El estado `booked` representa una cita confirmada. El método `cash` representa pago en persona y el estado queda `unpaid` hasta que administración registra el cobro.
- `GET /api/disponibilidad?month=YYYY-MM` y `GET /api/disponibilidad?date=YYYY-MM-DD` devuelven estados de horarios sin contactos o notas. `/api/availability` es un alias. `POST /api/reservaciones` crea citas sin cuenta. La confirmación y su calendario quedan en `/reservar/cita/[token]` y `/reservar/cita/[token]/calendario`.
- Las tablas y los valores históricos de pagos siguen en el esquema para preservar registros. Las rutas de webhooks y el cliente de pagos electrónicos se retiraron del runtime.

## Verificación

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

**Integración con PostgreSQL.** Usa una base desechable vacía. Aplica las migraciones apuntando explícitamente a esa base, sin ejecutar `db:init`. Proporciona esa conexión como `TEST_DATABASE_URL` y ejecuta `npm run test:integration`. La suite crea datos sintéticos y falla si detecta usuarios en la base. Usa conexiones distintas para desarrollo y pruebas.

**Pruebas de navegador.** Ejecuta `npx playwright install chromium`. Levanta la app con una segunda base de prueba migrada e inicializada, y configura `TEST_BASE_URL` con el origen local, `TEST_ADMIN_EMAIL` y `TEST_ADMIN_PASSWORD` con las credenciales de prueba. Ejecuta `npm run test:e2e`. La suite crea datos de ejemplo y prueba 375, 390, 768, 1024 y 1440 px. Puedes fijar `TEST_BROWSER_BINARY` para usar Chromium o Chrome local y `TEST_SCREENSHOTS_DIR` para guardar capturas.

## Preparación de producción en Vercel

1. Configura Node.js 22, `DATABASE_URL` y `AUTH_SECRET` en Vercel. Usa una rama Neon separada para Preview. La app usa los dominios del proyecto y de la solicitud para resolver las URL HTTPS.
2. Ejecuta `npm run db:migrate` con la misma `DATABASE_URL` antes de desplegar. El build solo compila. Si Neon contiene un esquema antiguo creado con `db:push` y carece del historial, clona la rama y compara el esquema con `0000_baseline.sql` antes de adoptar esa línea base. La migración se detiene si detecta citas activas superpuestas o un historial que difiere del repositorio.
3. Ejecuta `npm run db:init` una vez con los datos del administrador. Crea los servicios y revisa los horarios y datos del negocio.
4. Valida el dominio, la sesión, los horarios y la confirmación desde un Preview con su base. Despliega la versión aprobada y confirma que `/robots.txt` y `/sitemap.xml` usan el dominio canónico.

Vercel proporciona la dirección de cliente para el límite por IP. Si se aloja fuera de Vercel, usa un proxy confiable que sobrescriba los encabezados de IP antes de reenviar solicitudes. La agenda usa la zona de negocio fija `America/Monterrey`. Confirma que el equipo comunica esa zona porque la página pública identifica la barbería como ubicada en Chihuahua.

El dominio de producción que informa Vercel se usa para las URL canónicas y el mapa del sitio. Las vistas previas se excluyen de la indexación y el inicio de sesión conserva el dominio desde el que se abrió. El build funciona sin datos de un despliegue. [Variables del sistema de Vercel](https://vercel.com/docs/environment-variables/system-environment-variables)
