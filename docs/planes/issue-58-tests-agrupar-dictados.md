# Guía: tests de `agruparDictados` (issue 58)

- **Issue:** [Escribir los tests de agruparDictados](https://github.com/MatiasSolisSchneeberger/cursa-plan-v4/issues/58)
- **Historia:** HU-1 (issue 50), en `docs/specs/v4.1.md`
- **Depende de:** issue 55, Instalar y configurar Vitest (hecha: `npm test` corre y los tests importan con `@/`)
- **Desbloquea:** issue 59, que implementa la función
- **Los tests los escribe Matías.** Si sos un agente: explicá y revisá, pero no los escribas ni implementes la función.

## Dónde va en la arquitectura

`agruparDictados` es una regla de **dominio** (ver `docs/arquitectura.md`): recibe datos y devuelve datos, sin Supabase ni Next.js. Por eso sus tests no necesitan base ni mocks, y no lleva puerto.

En la v4.1 queda en `utils/dictados.ts`, como dice la issue. En la v5.0 se mueve a `dominio/materia/` junto con sus tests; solo cambian los imports.

## Resultado esperado

| Archivo                  | Contenido                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `utils/dictados.ts`      | Las interfaces del contrato y `agruparDictados` sin implementar: solo lanza un error |
| `utils/dictados.test.ts` | Los 7 casos de la issue                                                              |

Al terminar, **todos los tests tienen que fallar** con el mensaje `agruparDictados sin implementar`. Eso es lo que pide la issue.

## Paso 1: crear `utils/dictados.ts`

Esto no es un test: es lo mínimo para poder escribirlos. La función existe pero lanza un error por dos motivos:

- Así falla cada test por separado. Si el archivo no existiera, Vitest fallaría al importar y no correría ninguno.
- `npm run build` revisa los tipos de todos los `.ts`, también los tests. Un import a un archivo inexistente rompería el build.

```ts
import type {GrupoCorrelativa} from "@/types/carrera"

export interface Dictado {
	idMateriaPlan: number
	anio: number
	nroPeriodo: number
	periodo: {id: number; slug: string; nombre: string} | null
	orientacion: {nombre: string; slug: string} | null
	nroOptativa: number | null
}

export interface FilaDictado extends Dictado {
	correlativas: GrupoCorrelativa[]
}

export interface DictadosAgrupados {
	dictados: Dictado[]
	correlativas: {idsMateriaPlan: number[]; grupos: GrupoCorrelativa[]}[]
}

export function agruparDictados(filas: FilaDictado[]): DictadosAgrupados {
	throw new Error(`agruparDictados sin implementar (${filas.length} filas)`)
}
```

`GrupoCorrelativa` ya existe en `types/carrera.ts`. Ahí también están `Condicion` y los tipos de requisito, que vas a necesitar para armar los datos.

## Paso 2: escribir `utils/dictados.test.ts`

Cada test tiene tres partes: armar las filas, llamar a la función y comparar el resultado con lo que dice el contrato. Conviene empezar por "Sin filas" y seguir en el orden de la tabla.

Como modelo está `utils/diasHabiles.test.ts`: usa `describe` para la función y un `test` por caso, con el nombre en español.

Para ver el resultado cada vez que guardás:

```powershell
npm run test:watch -- utils/dictados.test.ts
```

| Caso de la issue                          | Qué comprobar                                                   | Error que detecta                                                     |
| ----------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------- |
| Sin filas                                 | Las dos listas vienen vacías                                    | Que devuelva un elemento vacío o falle                                |
| Una fila                                  | El dictado y sus correlativas quedan separados                  | Que se pierda un campo, o que `correlativas` quede dentro del dictado |
| Cinco orientaciones, correlativas iguales | Están los cinco dictados y hay un solo elemento de correlativas | Que se repitan las correlativas o se reordenen los dictados           |
| Dos orientaciones, correlativas distintas | Hay dos elementos, cada uno con su id                           | Que se junten correlativas que no son iguales                         |
| Iguales en otro orden                     | Se juntan en uno                                                | Que se comparen sin ordenar                                           |
| Mismo requisito con otro `id`             | Se juntan en uno                                                | Que se compare el `id` en vez del `slug`                              |
| Cuatro años sin orientación               | Se conservan los cuatro dictados                                | Que se identifique cada dictado por su orientación                    |

### Pistas

- **Datos repetidos:** una función auxiliar que arme un dictado con valores por defecto, y reciba solo lo que cambia, evita escribir todos los campos en cada test.
- **Comparar objetos:** `toBe` pide que sean el mismo objeto; `toEqual` compara el contenido.
- **Orden recibido:** si los ids de prueba ya están ordenados, el test no nota si la función los reordena.
- **Copias:** desde la base, cada fila trae su propio objeto de correlativas. Si todas las filas del test comparten el mismo, no se nota si la función compara por referencia.
- **"Distintas" tiene varias formas:** puede cambiar la materia, la condición, el tipo o la cantidad de requisitos. `test.each` permite probarlas sin repetir el test.
- **"Otro orden" también:** pueden cambiar de lugar los grupos, las condiciones y los requisitos.
- **No comprobar de más:** al juntar correlativas en otro orden o con otro `id`, el contrato no dice cuál de las dos versiones se conserva. Un test que exija una rechazaría una función correcta.

### Para decidir

La issue no dice en qué orden van los elementos de `correlativas` ni sus `idsMateriaPlan`. Lo más natural es el orden de aparición, igual que con los dictados. Si los tests lo exigen, conviene agregarlo al contrato.

## Paso 3: verificar

```powershell
npx vitest run utils/dictados.test.ts
```

Todos tienen que fallar con `agruparDictados sin implementar`. Si uno falla por otro motivo, el error está en el test. Si uno pasa, no está comprobando nada.

```powershell
npx eslint utils/dictados.ts utils/dictados.test.ts
```

```powershell
npm run build
```

Los dos tienen que terminar sin errores.

`npm test` va a fallar hasta que se haga la issue 59: los tests de `esDiaHabil` pasan y los de `agruparDictados` no. Como `AGENTS.md` pide que los tests pasen antes de crear un PR, **la 58 y la 59 van en el mismo PR**, en commits separados.

## Terminado cuando

- [ ] Los 7 casos de la issue tienen su test.
- [ ] Todos fallan con `agruparDictados sin implementar`.
- [ ] ESLint y el build pasan.

Texto para el commit:

```text
test: agregar los tests de agruparDictados

Cubre los 7 casos de la issue 58. La función queda declarada sin
implementar, así que los tests fallan hasta la issue 59.
```
