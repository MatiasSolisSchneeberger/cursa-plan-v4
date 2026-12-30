import type {GrupoCorrelativa, Requisito} from "@/types/carrera"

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

// Las materias se comparan por slug: su id cambia entre filas del plan
function claveRequisito(requisito: Requisito): string {
    if ("slug" in requisito) return requisito.slug
    if ("porcentaje" in requisito) return String(requisito.porcentaje)
    return requisito.nota
}

// Texto igual para correlativas que piden lo mismo, sin importar el orden
function claveCorrelativas(grupos: GrupoCorrelativa[]): string {
    const clavesGrupos = grupos.map(({tipo, condiciones}) => {
        const clavesCondiciones = condiciones.map(({tipo, condicion, requisitos}) =>
            JSON.stringify([tipo, condicion ?? "", requisitos.map(claveRequisito).sort()]),
        )

        return JSON.stringify([tipo, clavesCondiciones.sort()])
    })

    return JSON.stringify(clavesGrupos.sort())
}

export function agruparDictados(filas: FilaDictado[]): DictadosAgrupados {
    const porClave = new Map<string, DictadosAgrupados["correlativas"][number]>()

    const dictados = filas.map(({correlativas, ...dictado}) => {
        const clave = claveCorrelativas(correlativas)
        const {idsMateriaPlan = [], grupos = correlativas} = porClave.get(clave) ?? {}

        porClave.set(clave, {idsMateriaPlan: [...idsMateriaPlan, dictado.idMateriaPlan], grupos})

        return dictado
    })

    return {dictados, correlativas: [...porClave.values()]}
}
