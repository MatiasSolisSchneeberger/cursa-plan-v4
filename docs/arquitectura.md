# Arquitectura hexagonal

La lógica académica no depende de Next.js ni de Supabase. Así se puede probar sin base ni navegador, y cambiar el esquema en la v5 sin reescribir las reglas.

## Capas

| Capa                | Qué contiene                                                                 | Puede importar                       |
| ------------------- | ---------------------------------------------------------------------------- | ------------------------------------ |
| **Dominio**         | Entidades, reglas puras y `DomainException`                                  | Solo dominio                         |
| **Aplicación**      | Casos de uso y puertos, que son las interfaces de lo que necesitan de afuera | Dominio                              |
| **Infraestructura** | Adaptadores que cumplen los puertos, como las consultas a Supabase           | Aplicación y dominio                 |
| **Entrada**         | Páginas, componentes y server actions                                        | Dominio, aplicación y la composición |

La **composición** es el único lugar que une un caso de uso con su adaptador concreto.

```text
Entrada (app, sections) → Aplicación (casos de uso) → Dominio
                                   ↑
                    Infraestructura (Supabase) cumple los puertos
```

## Carpetas

```text
dominio/
└── materia/
    ├── dictados.ts
    └── dictados.test.ts
aplicacion/
├── puertos/
│   └── materiaRepositorio.ts
└── casosDeUso/
    └── obtenerMateria.ts
infraestructura/
├── supabase/
│   └── materiaRepositorioSupabase.ts
└── composicion.ts
```

Las carpetas se crean cuando haya algo para poner. `app/`, `sections/` y `components/` quedan donde están.

## Ejemplo

```ts
// aplicacion/puertos/materiaRepositorio.ts
export interface MateriaRepositorio {
	buscarDictados(consulta: ConsultaMateria): Promise<FilaDictado[]>
}

// aplicacion/casosDeUso/obtenerMateria.ts
export const crearObtenerMateria =
	(repositorio: MateriaRepositorio) => async (consulta: ConsultaMateria) =>
		agruparDictados(await repositorio.buscarDictados(consulta))

// infraestructura/composicion.ts
export const obtenerMateria = crearObtenerMateria(materiaRepositorioSupabase)
```

En un test, el caso de uso recibe un repositorio falso en lugar del de Supabase.

## Reglas

- El dominio no importa React, Next.js ni Supabase, y no lee cookies ni variables de entorno.
- Los nombres de columnas de la base no salen del adaptador: ahí se convierten a tipos del dominio.
- Los adaptadores lanzan un error si falla la consulta. Nunca devuelven una lista vacía en su lugar.
- `"use cache"` y `cookies()` van en la entrada o en infraestructura, nunca en dominio ni aplicación.
- Un puerto se crea cuando un caso de uso lo necesita. Una función pura no lleva puerto.
- Una página que solo muestra datos no necesita más capas que un caso de uso.

## Cómo se llega

Hoy `lib/` mezcla consultas, caché y reglas; `lib/carreras.ts` tiene casi 1.500 líneas. No se reescribe todo de una vez:

1. **v4.1:** no se mueve nada. Las funciones nuevas quedan en `utils/`, como dicen sus issues, pero ya cumplen las reglas del dominio: son puras y no dependen de Next.js ni de Supabase.
2. **v5.0:** cada consulta pasa a un puerto y su adaptador cuando se reescribe para el esquema nuevo (issue 105). Las funciones puras que use se mueven a `dominio/` en el mismo cambio, con sus tests.
3. **Después de la v5.0:** lo que no se haya tocado, como administración, se mueve cuando haga falta cambiarlo.
