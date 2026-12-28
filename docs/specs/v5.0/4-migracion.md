# Spec v5.0.0, parte 4: Migración

- **Estado:** borrador
- **Fecha objetivo:** Ensayo el 15 de febrero, producción el 23 de marzo
- **Depende de:** Specs 2, 3, 5 y 6 para producción

Los términos en mayúscula están definidos en `GLOSSARY.md`.

## Objetivo

Pasar a la base nueva sin que ningún alumno pierda nada.

## Historias

### HU-7: Conservar mi cuenta y mis avances

**Como** alumno registrado, **quiero** encontrar todo como lo dejé **para** no cargarlo de nuevo.

1. **Dado** que tenía cuenta, **cuando** entro a la v5, **entonces** uso el mismo correo y contraseña.
2. **Dado** que tenía estados y carreras favoritas, **cuando** entro, **entonces** siguen iguales.
3. **Dado** que guardaba estados sin iniciar sesión, **cuando** entro desde el mismo navegador, **entonces** también siguen.
4. **Dado** que tenía estados distintos para la misma materia, **cuando** se ensaya la migración, **entonces** se frena y muestra el caso para resolverlo.

## Pasos

1. **Ensayo local** con una copia de la base, que nunca se sube al repo.
2. **Comparación** entre la base vieja y la nueva. Toda diferencia tiene que estar en una lista de diferencias esperadas.
3. **Copia de seguridad** de producción, probando que se puede restaurar.
4. **Tablas nuevas** junto a las actuales, sin borrar nada.
5. **Pausa breve** para guardar avances, copia final y comparación completa.
6. **Publicación** de la v5.
7. **Dos semanas** con las tablas viejas conservadas. Después se borran.

Si la comparación falla, se cancela y la v4 sigue funcionando. Si el problema aparece después de publicar, volver a la v4 perdería los avances nuevos, así que antes hay que copiarlos a las tablas viejas. Ese paso también se ensaya.

**Estados guardados en el navegador:** quien no inició sesión los tiene guardados con el identificador viejo de cada materia. La web necesita una tabla de equivalencias entre identificadores viejos y nuevos, y tiene que conservarlos hasta terminar la conversión.

## Terminado cuando

- Se cumplen los criterios de la HU-7.
- La comparación en producción no tiene diferencias sin explicar.
- Se ensayó la vuelta a la v4.
- El tag `v5.0.0` y su release tienen notas para los usuarios.
