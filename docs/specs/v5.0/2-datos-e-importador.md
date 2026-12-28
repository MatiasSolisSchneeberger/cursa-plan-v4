# Spec v5.0.0, parte 2: Datos e importador

- **Estado:** borrador
- **Fecha objetivo:** 25 de enero para validar y comparar, 15 de febrero para escribir
- **Depende de:** Spec 1. La escritura también depende de la spec 3

Los términos en mayúscula están definidos en `GLOSSARY.md`.

## Objetivo

Que agregar o corregir un plan sea completar archivos y ejecutar un comando.

## Historias

### HU-8: Cargar una carrera con archivos

**Como** administrador, **quiero** cargar un plan desde CSV **para** no editar la base a mano.

1. **Dado** que los archivos son correctos, **cuando** ejecuto el importador, **entonces** veo qué se agrega, cambia o borra antes de confirmar.
2. **Dado** que hay un error, **cuando** lo ejecuto, **entonces** veo archivo, línea y motivo, y no se guarda nada.
3. **Dado** que un cambio borraría una materia con avances, **cuando** lo ejecuto, **entonces** se frena.
4. **Dado** que ya importé esos archivos, **cuando** repito el comando, **entonces** no hay cambios.
5. **Dado** que falla a mitad de camino, **cuando** reviso la base, **entonces** quedó como estaba.

## Archivos

```text
datos/
├── carreras.csv
├── materias.csv
├── resoluciones.csv
├── planes/<carrera>/<año>/
│   ├── plan.csv
│   ├── modulos.csv
│   ├── materias.csv
│   ├── dictados.csv
│   ├── optativas.csv
│   └── correlativas.csv
└── calendario/<año>/
    ├── turnos.csv
    ├── fechas-examenes.csv
    ├── inscripciones.csv
    ├── clases.csv
    └── feriados.csv
docs/resoluciones/
├── <carrera>/<plan>/{consejo-superior,consejo-directivo,decanato}/
└── generales/<año>/
```

- Los CSV mandan sobre la base en todo lo académico. Cuentas, favoritos y avances existen solo en la base.
- Los PDF quedan en tu computadora. Se sube un `.md` por resolución con los datos en crudo.
- Las materias se identifican por nombre. Si dos distintas se llaman igual, la excepción lleva la carrera entre paréntesis.
- Los primeros CSV se exportan de la base actual, y sus planes empiezan "Sin verificar".

## Reglas del importador

- Primero valida, después muestra las diferencias y recién al confirmar escribe.
- Escribe todo o nada.
- Nunca borra avances.

## Terminado cuando

- Se cumplen los criterios de la HU-8.
- Los datos actuales están en CSV y se pueden volver a importar sin diferencias.
- Sistemas 2025 está cotejado con su resolución.
