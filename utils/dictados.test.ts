import {describe, expect, test} from "vitest"
import type {Condicion, GrupoCorrelativa} from "@/types/carrera"
import {agruparDictados, type Dictado, type FilaDictado} from "@/utils/dictados"

const quimica = {id: 10, nombre: "Química", slug: "quimica"}
const fisica = {id: 11, nombre: "Física", slug: "fisica"}

const regulares: Condicion = {
    tipo: "materia",
    condicion: "regular",
    requisitos: [quimica, fisica],
}
const porcentaje: Condicion = {tipo: "porcentaje", requisitos: [{porcentaje: 50}]}

const cursar: GrupoCorrelativa = {tipo: "cursar", condiciones: [regulares, porcentaje]}
const rendir: GrupoCorrelativa = {
    tipo: "rendir",
    condiciones: [{tipo: "materia", condicion: "aprobado", requisitos: [quimica]}],
}

function crearDictado(cambios: Partial<Dictado> = {}): Dictado {
    return {
        idMateriaPlan: 1,
        anio: 1,
        nroPeriodo: 1,
        periodo: {id: 1, slug: "cuatrimestral", nombre: "Cuatrimestral"},
        orientacion: null,
        nroOptativa: null,
        ...cambios,
    }
}

// Cada fila lleva su propia copia, como las que llegan de la base
function crearFila(dictado: Dictado, grupos: GrupoCorrelativa[] = [cursar, rendir]): FilaDictado {
    return {...dictado, correlativas: structuredClone(grupos)}
}

function crearOrientacion(slug: string): Dictado["orientacion"] {
    return {nombre: slug, slug}
}

function ordenarIds(ids: number[]): number[] {
    return [...ids].sort((a, b) => a - b)
}

describe("agruparDictados", () => {
    test("sin filas devuelve las dos listas vacías", () => {
        expect(agruparDictados([])).toEqual({dictados: [], correlativas: []})
    })

    test("con una fila separa el dictado de sus correlativas", () => {
        const dictado = crearDictado({
            idMateriaPlan: 7,
            anio: 3,
            nroPeriodo: 2,
            orientacion: crearOrientacion("ecologia"),
            nroOptativa: 1,
        })

        expect(agruparDictados([crearFila(dictado)])).toEqual({
            dictados: [dictado],
            correlativas: [{idsMateriaPlan: [7], grupos: [cursar, rendir]}],
        })
    })

    test("junta las correlativas iguales de cinco orientaciones", () => {
        // Ids desordenados para notar si la función reordena los dictados
        const dictados = [
            {id: 5, slug: "botanica"},
            {id: 2, slug: "ecologia"},
            {id: 9, slug: "genetica"},
            {id: 1, slug: "microbiologia"},
            {id: 4, slug: "zoologia"},
        ].map(({id, slug}) => crearDictado({idMateriaPlan: id, orientacion: crearOrientacion(slug)}))

        const resultado = agruparDictados(dictados.map((dictado) => crearFila(dictado)))

        expect(resultado.dictados).toEqual(dictados)
        expect(resultado.correlativas).toHaveLength(1)
        expect(ordenarIds(resultado.correlativas[0].idsMateriaPlan)).toEqual([1, 2, 4, 5, 9])
        expect(resultado.correlativas[0].grupos).toEqual([cursar, rendir])
    })

    test.each<{diferencia: string; otros: GrupoCorrelativa[]}>([
        {
            diferencia: "la materia",
            otros: [
                {
                    tipo: "cursar",
                    condiciones: [
                        {
                            ...regulares,
                            requisitos: [quimica, {id: 12, nombre: "Biología", slug: "biologia"}],
                        },
                        porcentaje,
                    ],
                },
                rendir,
            ],
        },
        {
            diferencia: "la condición",
            otros: [
                {tipo: "cursar", condiciones: [{...regulares, condicion: "aprobado"}, porcentaje]},
                rendir,
            ],
        },
        {
            diferencia: "el porcentaje",
            otros: [
                {
                    tipo: "cursar",
                    condiciones: [regulares, {tipo: "porcentaje", requisitos: [{porcentaje: 70}]}],
                },
                rendir,
            ],
        },
        {
            diferencia: "el tipo de grupo",
            otros: [cursar, {...rendir, tipo: "cursar"}],
        },
        {
            diferencia: "la cantidad de requisitos",
            otros: [
                {tipo: "cursar", condiciones: [{...regulares, requisitos: [quimica]}, porcentaje]},
                rendir,
            ],
        },
    ])("separa las correlativas si cambia $diferencia", ({otros}) => {
        const ecologia = crearDictado({idMateriaPlan: 1, orientacion: crearOrientacion("ecologia")})
        const zoologia = crearDictado({idMateriaPlan: 2, orientacion: crearOrientacion("zoologia")})

        const {dictados, correlativas} = agruparDictados([
            crearFila(ecologia),
            crearFila(zoologia, otros),
        ])

        expect(dictados).toEqual([ecologia, zoologia])
        expect(correlativas).toHaveLength(2)
        expect(correlativas).toContainEqual({idsMateriaPlan: [1], grupos: [cursar, rendir]})
        expect(correlativas).toContainEqual({idsMateriaPlan: [2], grupos: otros})
    })

    test.each<{cambio: string; otros: GrupoCorrelativa[]}>([
        {cambio: "los grupos", otros: [rendir, cursar]},
        {
            cambio: "las condiciones",
            otros: [{...cursar, condiciones: [porcentaje, regulares]}, rendir],
        },
        {
            cambio: "los requisitos",
            otros: [
                {
                    ...cursar,
                    condiciones: [{...regulares, requisitos: [fisica, quimica]}, porcentaje],
                },
                rendir,
            ],
        },
    ])("junta las correlativas iguales aunque cambie el orden de $cambio", ({otros}) => {
        const {correlativas} = agruparDictados([
            crearFila(crearDictado({idMateriaPlan: 1})),
            crearFila(crearDictado({idMateriaPlan: 2}), otros),
        ])

        expect(correlativas).toHaveLength(1)
        expect(ordenarIds(correlativas[0].idsMateriaPlan)).toEqual([1, 2])
    })

    test("junta los requisitos de la misma materia aunque cambie su id", () => {
        const otrosIds: GrupoCorrelativa = {
            ...cursar,
            condiciones: [
                {
                    ...regulares,
                    requisitos: [
                        {...quimica, id: 20},
                        {...fisica, id: 21},
                    ],
                },
                porcentaje,
            ],
        }

        const {correlativas} = agruparDictados([
            crearFila(crearDictado({idMateriaPlan: 1}), [cursar]),
            crearFila(crearDictado({idMateriaPlan: 2}), [otrosIds]),
        ])

        expect(correlativas).toHaveLength(1)
        expect(ordenarIds(correlativas[0].idsMateriaPlan)).toEqual([1, 2])
    })

    test("conserva los cuatro años de una materia sin orientación", () => {
        const dictados = [1, 2, 3, 4].map((anio) => crearDictado({idMateriaPlan: anio, anio}))

        const resultado = agruparDictados(dictados.map((dictado) => crearFila(dictado)))

        expect(resultado.dictados).toEqual(dictados)
        expect(resultado.correlativas).toHaveLength(1)
        expect(ordenarIds(resultado.correlativas[0].idsMateriaPlan)).toEqual([1, 2, 3, 4])
    })
})
