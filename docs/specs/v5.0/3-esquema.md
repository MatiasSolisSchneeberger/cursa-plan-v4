# Spec v5.0.0, parte 3: Esquema nuevo

- **Estado:** borrador
- **Fecha objetivo:** 15 de febrero, `v5.0.0-alpha.2`
- **Depende de:** Specs 1 y 2

Los términos en mayúscula están definidos en `GLOSSARY.md`.

## Objetivo

Que la base pueda guardar lo que dicen las resoluciones, sin repetir materias ni perder condiciones.

## Modelo

El diseño completo irá en `docs/base/esquema.dbml`. Las migraciones SQL son las que mandan.

| Concepto | Qué guarda |
| --- | --- |
| Carrera, Plan, Orientación, Módulo | La estructura. El módulo incluye su título intermedio |
| Materia | Nombre único y slug, compartida entre carreras |
| Materia del plan | Una sola fila por materia y plan, con régimen y etiquetas |
| Dictado | Año, período y orientación de una materia del plan |
| Optativa y opciones | El lugar en el plan y las materias elegibles por año |
| Requisito | Materia del plan, si es para cursar o rendir, tipo, valor y orientación opcional |
| Resolución | Nombre, fecha, enlace y a qué dato respalda |
| Mesa | Fecha vigente y fechas anteriores, con su resolución |
| Avance | Usuario, materia del plan y estado. Uno solo por materia |

**Tipos de requisito:** materia regular o aprobada, parte de una materia, cantidad de materias con una etiqueta, módulo completo, porcentaje de la carrera y texto libre. Se tienen que cumplir todos.

La orientación opcional del requisito existe por casos como Ecología Animal, que en Zoología pide una correlativa más.

## Casos que tiene que resolver

- Paleontología: una materia con cinco dictados.
- Ecología Animal: una correlativa que solo vale para Zoología.
- Biogeografía: distinto número de optativa según la orientación.
- Una condición que pide un módulo completo o una cantidad de materias con cierta etiqueta.
- Dos materias distintas con el mismo nombre.

## Permisos

- Los datos académicos los lee cualquiera y los cambia solo un administrador.
- Cada alumno ve y cambia solo sus avances y favoritos.
- Nadie puede cambiar su propio rol.

## Columnas de control

Las tablas de datos académicos llevan `created_at`, `updated_at` y `active`, con los mismos nombres que ya usa `carreras`.

- `created_at` y `updated_at` los completa la base, no la aplicación.
- Dar de baja es poner `active` en falso, sin borrar la fila.
- Las consultas públicas solo muestran filas activas.
- Las relaciones que apuntan a datos académicos usan `ON DELETE RESTRICT`, sin cascada: la base rechaza borrar una fila mientras otras dependan de ella, como una materia con correlativas, fechas o avances. Borrar una cuenta sigue eliminando sus avances y favoritos.

## Terminado cuando

- Matías aprobó el DBML después de probarlo con Sistemas 2025 y Biológicas 2014.
- Las migraciones crean el esquema en la base local, junto a las tablas actuales.
- Pasan los tests de permisos.
