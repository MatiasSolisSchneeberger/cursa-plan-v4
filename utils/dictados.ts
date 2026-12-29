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
