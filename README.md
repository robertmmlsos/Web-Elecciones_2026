
mi resopitorio Robert Isidro
https://github.com/robertmmlsos/Web-Elecciones_2026.git



# SOLPERU - Sistema de Elecciones

Aplicación Node.js + Express + MySQL para la gestión de procesos, trabajadores, candidatos, propuestas y sufragios.

## Requisitos

- Node.js 18 o superior
- MySQL 8 o compatible
- npm

## Instalación

1. Copie `.env.example` como `.env` y configure sus credenciales MySQL.
2. Instale las dependencias:

   ```bash
   npm install
   ```

   Esto instalará también `multer`, utilizado para cargar fotografías.

3. Base de datos:
   - Instalación nueva: cree la base con `database/db.sql`. Este script es únicamente para una base vacía.
   - Instalación existente: haga primero una copia de seguridad y ejecute `database/migracion_candidatos_fotos.sql` si la columna de fotos aún no existe. Para asignar las fotos de muestra a las nueve candidaturas de ejemplo, ejecute también `database/migracion_fotos_candidatos_demo.sql`.
   - Para completar la lista de ejemplo de 29 trabajadores, ejecute `database/migracion_20_trabajadores.sql`. Sus nueve DNI de prueba son ficticios y la migración se puede ejecutar más de una vez.

4. Inicie el servidor:

   ```bash
   npm start
   ```

5. Abra `http://localhost:3000`.

## Identidad de candidatos

En **Procesos > Gestionar candidato**:
- Para una nueva candidatura, seleccione el proceso y el trabajador registrado. El backend toma sus nombres y apellidos desde `trabajadores`.
- Al editar una candidatura existente, el DNI vinculado queda bloqueado para evitar reasignarla por error a otra persona. Se pueden cambiar el eslogan, la fotografía y las propuestas.
- Una nueva candidatura requiere al menos tres propuestas; cada proceso admite hasta cinco candidatos.
- Una candidatura solo se puede eliminar si todavía no tiene votos. Las propuestas se eliminan junto con ella.
- Si el candidato real todavía no está en `trabajadores`, regístrelo primero en la página Trabajadores con sus datos reales y DNI verificado.
- Cargue su fotografía real (JPG, PNG o WEBP; máximo 3 MB).

Las asociaciones de trabajadores existentes no se pueden cambiar desde el formulario. Verifique la identidad antes de registrar una nueva candidatura. La opción **Ver candidatos y propuestas** abre la ficha del proceso en una página separada.

## Validaciones del sufragio

- Un trabajador solo puede votar una vez por proceso (índice único de la base de datos).
- El backend impide votar por la propia candidatura.
- La votación se bloquea para un proceso mientras existan candidaturas cuyo nombre/apellido guardado no coincida con el trabajador vinculado. Verifique y corrija esos datos con el responsable de la base antes de abrir el sufragio.
- La validación también comprueba estado, fecha y horario del proceso.

## Fotografías

Las nueve fotos de muestra se guardan en `public/images/candidatos/` y se muestran en las tarjetas de sus procesos y candidaturas. Las nuevas fotografías cargadas desde el formulario se almacenan en `public/uploads/candidatos/`; el campo `candidatos.foto` conserva la ruta pública. Si no existe fotografía se muestra `public/images/candidato-default.svg`.

## Seguridad antes de producción

Este proyecto conserva el esquema funcional existente y no incluye autenticación administrativa ni control de roles. Antes de publicarlo en Internet, agregue inicio de sesión, autorización para crear/editar candidatos y procesos, HTTPS, protección CSRF/rate limiting y respaldos. El DNI no debe tratarse como único factor de autenticación en una elección real.
