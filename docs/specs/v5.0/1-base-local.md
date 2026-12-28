# Spec v5.0.0, parte 1: Base local

- **Estado:** borrador
- **Fecha objetivo:** 25 de enero, `v5.0.0-alpha.1`
- **Depende de:** v4.1.0

Los términos en mayúscula están definidos en `GLOSSARY.md`.

## Objetivo

Poder cambiar y probar la base en la computadora, sin tocar la de producción.

## Qué incluye

- Renombrar el repo a `cursa-plan`. La dirección de la web no cambia.
- Supabase CLI y Docker para levantar la base local.
- Las migraciones SQL dentro del repo. Hoy `.gitignore` excluye `supabase/migrations`, así que hay que quitar esa línea.
- El esquema actual documentado en `docs/base/esquema.dbml`.
- Datos de prueba inventados. Nunca se usan datos de personas reales.

## Fuera de alcance

- Cambiar el esquema. Eso es la spec 3.

## Terminado cuando

- Un comando crea la base local desde cero, con el esquema actual y los datos de prueba.
- La web funciona en local contra esa base.
- El DBML coincide con las migraciones.
