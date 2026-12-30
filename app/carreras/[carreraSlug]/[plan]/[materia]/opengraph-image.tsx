import { ImageResponse } from "next/og"
import { OgImage } from "@/components/OgImage"
import { getMateriaDetalle } from "@/lib/carreras"
import { ogSize, ogContentType, cargarFuentesOg } from "@/lib/og"

export const alt = "Información de materia"
export const size = ogSize
export const contentType = ogContentType

interface Props {
	params: Promise<{ carreraSlug: string; plan: string; materia: string }>
}

export default async function Image({ params }: Props) {
	const { carreraSlug, plan, materia } = await params
	const fonts = await cargarFuentesOg()

	try {
		const materiaData = await getMateriaDetalle(carreraSlug, plan, materia)
		if (!materiaData) {
			return new ImageResponse(<OgImage tipo="default" />, {
				...size,
				fonts,
			})
		}

		// Con varios dictados no hay un único año ni período para mostrar
		const [dictado, ...otrosDictados] = materiaData.dictados

		return new ImageResponse(
			<OgImage
				tipo="materia"
				titulo={materiaData.nombre}
				subtitulo={materiaData.plan.carrera.nombre}
				metadata={
					otrosDictados.length === 0 ?
						[`${dictado.anio}º año`, `${dictado.nroPeriodo}º cuatrimestre`]
					:	[]
				}
			/>,
			{
				...size,
				fonts,
			}
		)
	} catch {
		return new ImageResponse(<OgImage tipo="default" />, {
			...size,
			fonts,
		})
	}
}
