# PRD · Travesía

| Campo | Valor |
| --- | --- |
| Proyecto | Travesía |
| Repositorio | `ginops11/travesia` |
| Versión del documento | v0.1 |
| Fecha | 2026-12-24 |
| Commit base de `main` | `40f216e` (merge del PR #1, 2026-12-24 17:23 hora de Ecuador, UTC-5) |
| Estado actual | Primera versión funcional publicada en Vercel (`https://travesia-three.vercel.app`). Sin README ni documentación de producto previa en el repo. |

> **Criterio de este documento.** Describe lo que existe hoy en `origin/main`, verificado en el código, las migraciones y la configuración. Lo que está implementado se separa de los pendientes y de las decisiones abiertas (sección 6). No hay requisitos de producto escritos fuera del código, así que los objetivos de la sección 1 se infieren de lo que la app hace y de sus textos.

---

## 1. Resumen y propósito del producto

**Travesía** es una aplicación web en español para **cotizar y repartir los gastos de un viaje en grupo**. La descripción de la página lo resume así: «Cotizaciones y reparto de gastos para un viaje en grupo».

Problema que resuelve, según lo que hace la app:

- Reunir en un solo lugar las cotizaciones de un viaje (vuelos, hospedaje, cruceros, alimentación, actividades, movilización, alquiler de auto y otros).
- Definir quiénes viajan y qué parte de cada cotización le corresponde a cada persona, en partes iguales o por porcentaje.
- Calcular cuánto le corresponde a cada persona, cuánto pagó cada una y **quién le paga a quién** para quedar a mano.
- Ver el viaje en un calendario o como itinerario día por día.
- Guardar los viajes en una cuenta para abrirlos desde otro dispositivo, y compartir una copia mediante un archivo CSV o un PDF imprimible.

La app arranca con un viaje de ejemplo («Quito con amigos») que se puede editar o reemplazar por uno propio.

---

## 2. Usuarios, roles y permisos

No hay roles de administración ni permisos diferenciados en el código. Hay dos modos de uso:

| Modo | Qué puede hacer | Dónde se guardan los datos |
| --- | --- | --- |
| **Visitante sin cuenta** | Usar todas las funciones del viaje: personas, cotizaciones, calendario, saldos, CSV y PDF. | Solo en el navegador (`localStorage`, clave `travesia-viaje-v1`). La app avisa: «Este viaje está solo en este navegador». |
| **Usuario con cuenta** | Lo mismo, más: guardar el viaje en su cuenta, ver «Mis viajes», abrir, guardar cambios y eliminar viajes guardados. | En el navegador y, si lo guarda, en la base de datos, asociado a su `user_id`. |

Reglas de acceso verificadas:

- La página principal (`/`) es pública: no exige iniciar sesión.
- Las cuatro funciones de servidor de viajes (`listCloudTrips`, `fetchCloudTrip`, `saveCloudTrip`, `deleteCloudTrip`) usan `authMiddleware`, que exige una sesión válida y obtiene el `userId` verificado en el servidor. Nunca se confía en un identificador enviado por el cliente.
- Cada consulta filtra por `user_id`: un usuario solo lista, lee y borra sus propios viajes. Al guardar, el `upsert` solo actualiza la fila si pertenece al mismo usuario; si el identificador es de otra cuenta, responde «No se pudo guardar. Ese viaje pertenece a otra cuenta.».
- Las **personas del viaje** (quienes viajan) no son usuarios de la app: son datos dentro del viaje. Su correo y teléfono son opcionales y, según el formulario, «no se envía nada».
- No hay viajes compartidos ni colaboración entre cuentas. Compartir se hace exportando el CSV.

Formas de iniciar sesión (`/login`):

- Correo y contraseña, con registro de cuenta nueva (mínimo 8 caracteres). Está activado en `src/lib/auth/email-password.ts`.
- «Continuar con Google» y «Continuar con X», federados a través del broker de autenticación de la plantilla (Grok).

---

## 3. Alcance funcional actual (implementado en `main`)

### 3.1 Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Aplicación del viaje (`TripApp`). Las secciones se cambian en el cliente, sin rutas propias. |
| `/login` | Inicio de sesión y creación de cuenta. Si ya hay sesión, redirige a `/`. |
| `/api/auth/*` | Endpoints de Better Auth (sesión, registro, inicio de sesión, OAuth). |

### 3.2 Secciones de la app

Navegación lateral en escritorio y barra inferior en móvil, con cinco secciones:

1. **Tablero**
   - Totales: «Total del viaje», «Ya asumido» y «Por saldar» (suma de las transferencias pendientes).
   - Aviso si hay cotizaciones con el reparto incompleto.
   - Tarjetas por categoría con monto, cantidad y barra proporcional; al tocar una se abre Cotizaciones filtrada por esa categoría.
   - Las primeras cuatro cotizaciones por fecha.
   - Banner externo «¿Van cubiertos?» que enlaza a la cotización de seguro de viaje de Chubb para salidas desde Ecuador (`studio-la.chubb.com`, con parámetros UTM `utm_source=travesia`).
2. **Calendario**, con dos modos:
   - **Calendario** mensual: marca los días con cotizaciones; hospedaje, crucero y alquiler ocupan todos los días entre inicio y fin. Muestra el detalle del día seleccionado y las cotizaciones sin fecha.
   - **Itinerario**: lista día por día con paradas ordenadas por hora y rol (Ida, Vuelta, Entrada, Salida, Estadía, Embarque, Recogida, Devolución, etc.), «Día libre» y una sección «Sin día». Tiene su propio botón PDF.
3. **Cotizaciones**: lista ordenada por fecha, con filtros por categoría, persona y rango de fechas (avisa cuántas cotizaciones sin fecha quedan fuera del rango). Crear, editar y eliminar (con confirmación).
4. **Personas**: alta, edición y baja de quienes viajan, con su cobertura y lo que les corresponde.
5. **Saldos**: por persona, «Le corresponde», «Ha pagado», «Pendiente de asumir» y «Saldo»; la lista «Para quedar a mano» con botón «Marcar como realizado»; y «Pagos ya realizados» con «Deshacer».

Acciones de la cabecera: **Editar viaje**, **Importar** (CSV), **CSV** (descarga), **PDF** (impresión del resumen de gastos) y la barra de cuenta (**Entrar**, o usuario + «Guardar en mi cuenta» + «Mis viajes»). Al pie, si no es el ejemplo: **Vaciar viaje** y **Ver el ejemplo**.

### 3.3 Datos del viaje

- Campos: nombre (obligatorio), destino, salida, regreso y moneda.
- El regreso no puede ser anterior a la salida.
- Monedas disponibles: USD, MXN, EUR, COP, CRC, ARS, CLP, PEN, GTQ, BRL. Cambiar la moneda **solo cambia cómo se muestran los montos; no los convierte**.
- Los montos se formatean con `Intl.NumberFormat("es-EC")`.

### 3.4 Personas y cobertura

Cada persona tiene nombre (obligatorio, hasta 80 caracteres), correo (opcional, con formato válido), teléfono (opcional, al menos 7 dígitos) y una **cobertura**:

| Cobertura | Efecto al crear una cotización |
| --- | --- |
| Todo el viaje | Se sugiere en cualquier cotización. |
| Solo una categoría | Se sugiere solo en cotizaciones de esa categoría. |
| Un tramo de fechas | Se sugiere solo si las fechas de la cotización se cruzan con el tramo. |

La cobertura solo decide la sugerencia inicial: se puede corregir persona por persona en cada cotización, y cambiarla después no reescribe las cotizaciones ya guardadas.

Al eliminar una persona, sale del viaje, de las partes de las cotizaciones y de los pagos registrados; si era quien pagó una cotización, esa cotización queda sin pagador.

### 3.5 Cotizaciones

Categorías y campos obligatorios (validación en `src/lib/validate.ts`):

| Categoría | Obligatorios | Notas |
| --- | --- | --- |
| Vuelos | Fecha y hora, aeropuertos de salida y llegada, número de vuelo, precio. Ida y vuelta: además fecha y hora de vuelta, posterior a la ida. | Tipo «One way» o «Ida y vuelta». |
| Hospedaje | Nombre, ciudad, precio por noche, entrada y salida (al menos una noche). | El total = precio por noche × noches. Opcionales: dirección, web, parqueo, desayuno, cocina. |
| Cruceros | Naviera, al menos un destino, duración en días (1–366), precio, salida, regreso, puerto de salida. | Admite varios destinos. |
| Alimentación | Nombre, tipo de comida, ciudad, rango ($, $$, $$$), al menos un momento (desayuno, almuerzo, cena, postre) y monto. | El rango es solo referencia; se reparte el monto. |
| Alquiler de auto | Compañía, fecha y hora de recogida y de devolución (devolución posterior), valor. | Opcionales: tipo de auto, incluye seguro. |
| Actividades, Movilización, Otros | Nombre y precio (se permite 0 si aún no se conoce). | Opcionales: descripción, fecha, ubicación, notas. |

Reglas comunes:

- Montos: número con hasta 2 decimales, sin símbolos ni separador de miles, máximo 1 000 000 000.
- «¿Quién asumió este pago?»: una persona o «Nadie todavía».
- Reparto: **partes iguales** o **por porcentaje**. Hay que elegir al menos una persona; en porcentaje, cada valor entre 0 y 100 y la suma exactamente 100 % (tolerancia 0,05).
- Para crear una cotización debe existir al menos una persona; si no, la app lleva a Personas.
- No se puede crear una cotización con reparto inválido desde el formulario, pero una cotización puede quedar inválida después (por ejemplo, al eliminar personas); en ese caso se marca con una advertencia y no entra en los saldos.

### 3.6 Cálculo de reparto y saldos (`summarize`)

- Todo se calcula en centavos.
- Partes iguales: el total se divide y los centavos sobrantes se asignan uno a uno a las primeras personas.
- Por porcentaje: se redondea hacia abajo y los centavos sobrantes van a las fracciones mayores.
- Una cotización sin personas o con porcentajes que no suman 100 % queda **sin repartir** (`unassignedCents`) y no afecta saldos.
- Si la cotización tiene pagador: se suma a lo que pagó y a su saldo; a cada participante se le resta su parte.
- Si nadie la ha pagado: la parte de cada participante queda como «Pendiente de asumir» y **no genera deuda**.
- Cada pago registrado suma al saldo de quien pagó y resta al de quien recibió.
- **Para quedar a mano**: se simplifican las deudas emparejando deudores y acreedores de mayor a menor monto.
- «Marcar como realizado» registra un pago por el monto de la transferencia, con la nota «Marcado como realizado». Se puede deshacer.

### 3.7 Exportar, importar e imprimir

- **CSV**: archivo `travesia-<nombre>.csv` con versión (`travesia_version,1`) y secciones `viaje`, `personas`, `cotizaciones`, `partes`, `pagos` y `resumen`. Incluye BOM UTF-8.
- **Importar CSV**: valida versión, nombre, personas repetidas, referencias a personas o cotizaciones inexistentes, porcentajes y fechas. Reemplaza el viaje del navegador tras confirmación y lo deja sin vínculo a la cuenta.
- **PDF**: usa la impresión del navegador. El botón de la cabecera imprime el resumen de gastos (totales, categorías, cotizaciones, personas, saldos, pagos); el botón del itinerario imprime solo el itinerario.

### 3.8 Guardado en la cuenta

- El viaje en edición vive en el navegador (`zustand` con `persist`).
- «Guardar en mi cuenta» crea el viaje en la base con un identificador nuevo (`crypto.randomUUID()`).
- Si el viaje ya está en la cuenta, los cambios se **guardan solos** unos 0,9 s después de cada edición.
- «Mis viajes» lista los viajes de la cuenta (más recientes primero), permite abrirlos, eliminarlos o empezar uno nuevo. Si hay cambios sin guardar, pide confirmación antes de abrir otro o crear uno nuevo.
- El viaje de ejemplo no se guarda en la cuenta.

---

## 4. Arquitectura técnica y stack

### 4.1 Stack

| Capa | Tecnología (según `package.json`) |
| --- | --- |
| Framework | TanStack Start (`@tanstack/react-start` ^1.168) + TanStack Router, con SSR |
| UI | React 19, Tailwind CSS 4, Radix UI, lucide-react; fuentes Fraunces y Outfit desde Google Fonts |
| Estado | Zustand 5 con `persist` (localStorage) |
| Servidor | Nitro 3 (beta), preset `vercel`; Vite 8 |
| Autenticación | Better Auth ~1.6.30 (correo/contraseña, `genericOAuth` hacia el broker, `bearer`) |
| Base de datos | Postgres en Neon vía `pg` si hay `DATABASE_URL`; si no, PGLite embebido (vista previa/local) |
| Lenguaje | TypeScript estricto |
| Pruebas | `node --test` (scripts y módulos de la plantilla); Playwright instalado para pruebas de navegador |

El proyecto parte de la plantilla «App Builder» de Grok: `package.json` se llama `app-builder-workspace` y `AGENTS.md` y `.grok/` son instrucciones de esa plantilla, no documentación de Travesía.

### 4.2 Estructura principal

```
migrations/0001_auth.sql        Esquema de Better Auth
migrations/0002_trips.sql       Tabla trips
migrations/auth/0001_auth.sql   Copia del esquema de auth de la plantilla (no se aplica: subcarpeta)
scripts/migrate.mjs             Aplica migraciones en el build
src/routes/__root.tsx           Layout, metadatos, manifest PWA
src/routes/index.tsx            Página principal
src/routes/login.tsx            Inicio de sesión / registro
src/routes/api/auth/$.ts        Handler de Better Auth
src/components/trip-app.tsx     Estructura, navegación, CSV, confirmaciones, datos del viaje
src/components/trip-views.tsx   Tablero, Calendario/Itinerario, Cotizaciones, Personas, Saldos
src/components/quote-form.tsx   Formulario de cotización por categoría
src/components/person-form.tsx  Formulario de persona
src/components/account-trips.tsx Barra de cuenta, guardado y «Mis viajes»
src/components/print-report.tsx Vistas de impresión (resumen e itinerario)
src/lib/trip-model.ts           Modelo, cálculos, itinerario, CSV
src/lib/validate.ts             Validación de formularios
src/lib/trip-store.ts           Estado del viaje y persistencia local
src/lib/trips.functions.ts      Funciones de servidor de viajes
src/lib/auth/*                  Autenticación (plantilla)
src/lib/db.ts                   Acceso a la base (Neon o PGLite)
```

Hay módulos de la plantilla que la app no usa para su lógica de negocio: `src/lib/multiplayer/*` y `src/lib/app-data/*` (este último solo se referencia desde el puente de la vista previa).

### 4.3 Modelo de datos

**Base de datos**

- Tablas de Better Auth (`0001_auth.sql`): `user`, `session`, `account`, `verification`.
- `trips` (`0002_trips.sql`):

| Columna | Tipo | Nota |
| --- | --- | --- |
| `id` | text, PK | Generado en el cliente |
| `user_id` | text, not null | Dueño; **sin clave foránea** a `user` |
| `name` | text, not null | |
| `destination`, `start_date`, `end_date` | text | Fechas como texto |
| `currency` | text, default `USD` | |
| `payload` | jsonb, not null | Viaje completo |
| `updated_at` | timestamptz | |

  Índice `trips_user_updated_idx (user_id, updated_at desc)`.

**Documento del viaje (`TripData`, dentro de `payload`)**

- `name`, `destination`, `startDate`, `endDate`, `currency`, `example`.
- `people[]`: `id`, `name`, `email`, `phone`, `scope` (`todo` | `categoria` | `tramo`).
- `quotes[]`: campos comunes `id`, `amount`, `payerId`, `splitMode` (`igual` | `porcentaje`), `shares[]` (`personId`, `percent`), `notes`, `date`, `dateEnd`, más un bloque específico por categoría (`flight`, `lodging`, `food`, `cruise`, `car`, `basic`).
- `payments[]`: `id`, `fromId`, `toId`, `amount`, `note`, `createdAt`.

Personas, cotizaciones y pagos no son tablas: viven dentro del JSON del viaje.

### 4.4 Funciones de servidor

| Función | Método | Descripción |
| --- | --- | --- |
| `listCloudTrips` | GET | Lista los viajes de la cuenta (sin `payload`). |
| `fetchCloudTrip` | POST | Devuelve un viaje por id, si es de la cuenta. |
| `saveCloudTrip` | POST | Crea o actualiza un viaje de la cuenta. |
| `deleteCloudTrip` | POST | Borra un viaje de la cuenta. |

Validación del servidor al guardar: id con formato `[A-Za-z0-9_-]{8,80}`; el viaje debe tener la forma esperada (`looksLikeTrip`: nombre de texto y arreglos `people`, `quotes`, `payments`); nombre obligatorio recortado a 120 caracteres; destino a 160; fechas a 10; moneda a 3 letras en mayúsculas; tamaño máximo 500 000 caracteres.

### 4.5 Integraciones externas

- Broker de autenticación de la plantilla para Google y X.
- Google Fonts (tipografías).
- Enlace saliente a la cotización de seguro de viaje de Chubb (no hay integración de datos).

### 4.6 Variables de entorno (solo nombres)

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión a Postgres/Neon. Sin ella se usa PGLite. |
| `BETTER_AUTH_SECRET` | Firma de sesiones de Better Auth. |
| `BETTER_AUTH_URL` | URL pública de la app para Better Auth. |
| `VITE_AUTH_ENABLED` | Interruptor de autenticación (`false` la apaga). |
| `GROK_AUTH_ISSUER`, `GROK_AUTH_CLIENT_ID`, `GROK_AUTH_CLIENT_SECRET` | Credenciales del broker para Google/X. |
| `GROK_PROJECT_ID`, `GROK_GATE_ORIGIN` | Distinguen despliegue de vista previa (plantilla). |
| `GROK_CONNECTORS_URL`, `GROK_CONNECTOR_ACCESS_TOKEN` | Conectores de la plantilla, no usados por la lógica de Travesía. |

No hay archivo `.env.example` en el repo.

---

## 5. Seguridad, calidad, pruebas y despliegue

### 5.1 Controles de seguridad existentes

- Sesión verificada en el servidor para todas las funciones de viajes (`authMiddleware` + `requireUserId`).
- Aislamiento por usuario en todas las consultas de `trips`.
- Protección contra peticiones cruzadas entre sitios o apps hermanas mediante cabeceras Fetch Metadata (`isolation.server.ts`).
- Cookies de sesión con prefijo `__Host-`, `Secure` y `SameSite=Lax`.
- Tokens OAuth del broker cifrados en reposo (`encryptOAuthTokens`).
- Orígenes confiables restringidos en Better Auth (protección CSRF en los POST de autenticación).
- Si la autenticación está apagada y hay `DATABASE_URL`, el servidor rechaza todo (falla cerrado) en vez de usar un usuario de desarrollo compartido.
- Consultas SQL parametrizadas.

No se encontraron cabeceras de seguridad propias (por ejemplo CSP) ni límite de intentos en el código de la app.

### 5.2 Pruebas y calidad (ejecutado localmente sobre `40f216e`)

| Comando | Resultado |
| --- | --- |
| `npm run typecheck` | Pasa. |
| `npm test` | 197 pruebas, 184 pasan, **13 fallan**. Las 13 son de la plantilla (`grok-pwa`, `app-env`, `with-app-env`, invariantes de auth de la plantilla). |
| `npm run lint` | **1 error** previo en `src/lib/app-data/client.server.ts:281` (`no-empty`) y 3 advertencias. |
| `npm run check:auth` | No concluyente sin servidor de desarrollo levantado. |

**No hay pruebas de la lógica de Travesía** (reparto, saldos, itinerario, CSV, validaciones, funciones de servidor).

### 5.3 CI/CD y despliegue

- No hay workflows en `.github/`: el repo no tiene CI propio.
- Vercel despliega `main` y reporta su estado como check del commit. En `40f216e` el estado de Vercel es «success».
- `npm run build` = `vite build` + `npm run db:migrate`; las migraciones se aplican a `DATABASE_URL` durante el build.
- `vercel.json`: `installCommand` = `npm install --omit=dev --no-audit --no-fund`. Las herramientas de build están en `dependencies`.
- `.gitignore` excluye `.vercel/`.
- **Historial**: el commit inicial (`9fc132b`, «first») incluía 71 archivos de `.vercel/output`. Vercel publicaba ese build precompilado sin correr `npm run build` ni las migraciones, y producción respondía 500. El PR #1 (`b4afc03`, mergeado como `40f216e`) quitó esa carpeta. Comprobado hoy: `/`, `/login` y `/api/auth/get-session` en producción responden 200.

---

## 6. Pendientes, brechas y decisiones abiertas

### 6.1 Brechas técnicas verificadas

1. **Sin control de concurrencia al guardar.** `saveCloudTrip` sobrescribe el `payload` completo sin versión ni `rev`. Si el mismo viaje se edita en dos dispositivos, el último guardado pisa al otro sin aviso.
2. **Validación superficial en el servidor.** `looksLikeTrip` solo comprueba que existan el nombre y los tres arreglos; no valida el contenido de personas, cotizaciones ni pagos. `normalizeTrip` solo ajusta vuelos.
3. **Datos locales al cerrar sesión.** El viaje abierto se guarda en `localStorage` y no se borra al cerrar sesión; en un dispositivo compartido, la siguiente persona vería ese viaje.
4. **Sin clave foránea** entre `trips.user_id` y `user`: borrar una cuenta no borra sus viajes automáticamente.
5. **Pruebas**: no hay pruebas del dominio; 13 pruebas de la plantilla fallan y `lint` tiene 1 error.
6. **Sin CI** en el repositorio y sin `.env.example` ni README.
7. **Restos de la plantilla**: `AGENTS.md` y `.grok/` con instrucciones del App Builder, `migrations/auth/` duplicada, módulos `multiplayer` y `app-data` sin uso en el producto, nombre `app-builder-workspace`.
8. **Guardado automático solo si el viaje ya está en la cuenta.** Un viaje nuevo requiere pulsar «Guardar en mi cuenta»; mientras tanto vive solo en el navegador.

### 6.2 Decisiones abiertas para Gino

1. **Colaboración**: ¿un viaje debe poder compartirse y editarse entre varias cuentas, o basta con el CSV como hoy?
2. **Uso sin cuenta**: ¿se mantiene el uso completo sin iniciar sesión, o se exige cuenta para guardar?
3. **Monedas**: ¿hace falta convertir entre monedas o registrar gastos en monedas distintas dentro de un mismo viaje? Hoy un viaje tiene una sola moneda y no convierte.
4. **Privacidad**: hay datos personales de terceros (nombre, correo y teléfono de quienes viajan) guardados por el dueño de la cuenta. Falta definir política de privacidad, retención y borrado de cuenta.
5. **Banner de Chubb**: confirmar si es una alianza comercial o temporal y si debe mantenerse.
6. **Calidad**: decidir si se agregan pruebas del dominio (reparto, saldos, CSV), se arreglan las pruebas y el lint de la plantilla y se configura CI.
7. **Limpieza**: decidir si se retiran los archivos de la plantilla que no usa el producto.
