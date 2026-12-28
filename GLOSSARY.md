# CursaPlan

Información académica de las carreras de la facultad: qué se cursa, qué se necesita para cursar o rendir cada materia y cuándo se rinde.

## Language

### Estructura de una carrera

**Carrera**:
Oferta académica de la facultad que otorga un título final. Tiene uno o más **Planes**, y al menos uno está vigente.

**Plan**:
Versión de una **Carrera** aprobada por **Resolución**, con sus materias y condiciones.
_Avoid_: Plan de estudio, malla curricular

**Módulo**:
Conjunto de materias de un **Plan** que, al completarse, otorga un **Título intermedio**.

**Título intermedio**:
Título que se obtiene al completar un **Módulo**, antes del título final de la **Carrera**.

**Orientación**:
Especialización que el alumno elige dentro de un **Plan**, con materias propias.

### Materias

**Materia**:
Asignatura con identidad propia, que puede compartirse entre **Carreras**. Si dos materias distintas se llaman igual, la excepción lleva la **Carrera** entre paréntesis: "Cálculo Diferencial e Integral (Sistemas)".
_Avoid_: Asignatura, espacio curricular

**Dictado**:
Lugar en el que una **Materia** se cursa dentro de un **Plan**: año, período y, si corresponde, **Orientación**. Una materia puede tener varios.
_Avoid_: Cursada, repetición

**Optativa**:
Lugar de un **Plan** que el alumno completa con una **Materia** a elección. Sus opciones pueden no estar definidas en la **Resolución**.
_Avoid_: Electiva

**Etiqueta**:
Marca que agrupa materias de un **Plan** según su **Resolución**, como "disciplinar" o "ciclo superior". A diferencia de un **Módulo**, no otorga título.
_Avoid_: Tag, grupo

### Condiciones

**Condición**:
Todo lo que exige un **Plan** para cursar una **Materia**, o para rendirla. Está formada por uno o más **Requisitos**, y hay que cumplirlos todos.

**Requisito**:
Exigencia individual dentro de una **Condición**, como otra **Materia**, parte de ella, una cantidad de materias con cierta **Etiqueta**, un **Módulo** o un porcentaje de la **Carrera**.

**Correlativa**:
**Requisito** que consiste en tener otra **Materia** del mismo **Plan** regular o aprobada.

### Fuentes y exámenes

**Resolución**:
Documento oficial de la facultad o la universidad que respalda un dato académico.

**Mesa de examen**:
Fecha en la que se puede rendir una **Materia**. Cada materia tiene diez por año, y pueden cambiar durante el año.
_Avoid_: Final, fecha de examen
