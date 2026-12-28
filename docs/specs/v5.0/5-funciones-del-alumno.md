# Spec v5.0.0, parte 5: Funciones del alumno

- **Estado:** borrador
- **Fecha objetivo:** 8 de marzo, `v5.0.0-beta.1`
- **Depende de:** Spec 3

Los términos en mayúscula están definidos en `GLOSSARY.md`.

## Objetivo

Que el alumno vea todo lo que pide su plan, de dónde sale y qué puede cursar.

## Historias

### HU-1: Ver mi plan sin materias repetidas

**Como** alumno, **quiero** ver cada materia una sola vez **para** entender qué me falta cursar.

1. **Dado** que una materia tiene varios dictados, **cuando** la abro, **entonces** veo una sola materia con todos sus dictados.
2. **Dado** que elijo una orientación, **cuando** miro el plan, **entonces** veo las materias comunes y las de esa orientación.
3. **Dado** que marco el estado de una materia con varios dictados, **cuando** cambio de orientación, **entonces** el estado es el mismo.

### HU-2: Ver todo lo que pide una materia

**Como** alumno, **quiero** ver por separado qué necesito para cursar y qué para rendir **para** planificar el año.

1. **Dado** que una condición pide un módulo completo, una cantidad de materias con cierta etiqueta o un porcentaje, **cuando** abro la materia, **entonces** veo cada requisito explicado.
2. **Dado** que pide una parte de otra materia, como los trabajos prácticos, **cuando** la abro, **entonces** veo qué parte es.
3. **Dado** que la condición cambia según la orientación, **cuando** la abro, **entonces** veo cuál corresponde a cada una.
4. **Dado** que un requisito no se pudo interpretar, **cuando** la abro, **entonces** veo el texto original de la resolución.

### HU-3: Saber si puedo cursar una materia

**Como** alumno, **quiero** saber si cumplo la condición **para** no hacer la cuenta a mano.

1. **Dado** que cumplo todos los requisitos, **cuando** miro la materia, **entonces** dice que puedo cursarla.
2. **Dado** que me falta alguno, **cuando** la miro, **entonces** dice cuáles me faltan.
3. **Dado** que hay un requisito que solo está como texto y cumplo los demás, **cuando** la miro, **entonces** dice "Revisalo vos" y muestra ese texto.
4. **Dado** que pide una materia regular y la tengo aprobada, **cuando** la miro, **entonces** ese requisito está cumplido.

### HU-4: Ver las opciones de una optativa

**Como** alumno, **quiero** saber qué materias puedo elegir **para** completar una optativa.

1. **Dado** que hay opciones cargadas para este año, **cuando** abro la optativa, **entonces** veo la lista.
2. **Dado** que no hay opciones, **cuando** la abro, **entonces** veo "La facultad las define cada año".
3. **Dado** que una opción pertenece a otra orientación, **cuando** la abro, **entonces** se indica a cuál.

### HU-5: Saber de dónde sale un dato

**Como** alumno, **quiero** ver la fuente **para** decidir si confío en ese dato.

1. **Dado** que el plan se cotejó con su resolución, **cuando** lo abro, **entonces** veo el nombre de la resolución y la fecha en que se verificó.
2. **Dado** que todavía no se cotejó, **cuando** lo abro, **entonces** dice "Sin verificar".
3. **Dado** que la resolución tiene un error, **cuando** veo el dato corregido, **entonces** puedo leer también el texto original.
4. **Dado** que no se conoce el régimen de una materia, **cuando** la abro, **entonces** dice "Sin confirmar".

### HU-6: Enterarme de que cambió una mesa

**Como** alumno, **quiero** ver que una fecha cambió **para** no ir el día equivocado.

1. **Dado** que una mesa cambió, **cuando** abro la materia, **entonces** veo la fecha nueva, la anterior y la resolución del cambio.
2. **Dado** que una mesa cambió, **cuando** miro el calendario, **entonces** aparece solo en la fecha nueva.

### HU-10: Distinguir un error de una falta de datos

**Como** alumno, **quiero** saber cuándo algo no cargó **para** no tomarlo como cierto.

1. **Dado** que falla una consulta, **cuando** abro la página, **entonces** la sección afectada lo dice y el resto funciona.
2. **Dado** que fallan los feriados, **cuando** miro una mesa, **entonces** no se muestra un cierre de inscripción calculado sin ellos.
3. **Dado** que falla la carga de mi estado, **cuando** abro una materia, **entonces** no dice "Sin cursar".

## Terminado cuando

- Se cumplen los criterios de estas historias.
- Las páginas dejan de consultar las tablas viejas.
- Pasan los recorridos principales en Playwright.
