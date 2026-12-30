import type { Metadata } from "next"
import * as React from "react"
import Link from "next/link"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"
import { createClient } from "@/utils/supabase/server"
import { getMateriaDetalle, getFechasExamenes, getFeriados } from "@/lib/carreras"
import { getCurrentUser } from "@/lib/auth"
import { getHoyLocal, parseFechaLocal } from "@/utils/diasHabiles"
import { rutaPlan, rutaMateria } from "@/lib/rutas"
import { urlAbsoluta } from "@/lib/site"
import { MateriaEstadoSelector } from "@/sections/materia/MateriaEstadoSelector"
import { ExamenCard } from "@/sections/materia/ExamenCard"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle, ItemDescription } from "@/components/ui/item"
import { Button } from "@/components/ui/button"
import {
	IconInfoCircle,
	IconCalendar,
	IconSchool,
	IconArrowLeft,
	IconChevronRight,
	IconAlertCircle,
	IconCalendarOff,
} from "@tabler/icons-react"
import type { EstadoMateria } from "@/types/materiaTypes"
import { CorrelativasMateria } from "@/sections/materia/CorrelativasMateria"
import type { Dictado } from "@/utils/dictados"

interface PageProps {
	params: Promise<{
		carreraSlug: string
		plan: string
		materia: string
	}>
}

const notFoundMetadata: Metadata = {
	title: "Materia no encontrada",
	description: "No pudimos encontrar la materia solicitada.",
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const resolvedParams = await params
	const { carreraSlug, plan, materia } = resolvedParams

	try {
		const materiaData = await getMateriaDetalle(carreraSlug, plan, materia)
		if (!materiaData) {
			return notFoundMetadata
		}
		// Con varios dictados puede haber varios años, así que no se menciona ninguno
		const [dictado, ...otrosDictados] = materiaData.dictados
		const anio = otrosDictados.length === 0 ? ` (${dictado.anio}º año)` : ""

		return {
			title: `${materiaData.nombre} — ${materiaData.plan.carrera.nombre}`,
			description: `Correlativas para cursar y rendir, y próximas mesas de examen de ${materiaData.nombre}${anio} en ${materiaData.plan.carrera.nombre}.`,
			alternates: {
				canonical: urlAbsoluta(
					rutaMateria(materiaData.plan.carrera.slug, materiaData.plan.anioInicio, materiaData.slug)
				),
			},
		}
	} catch {
		return { title: "No pudimos cargar la materia" }
	}
}

function formatearPeriodo({ periodo, nroPeriodo }: Dictado) {
	return periodo?.nombre ? `${periodo.nombre} - ${nroPeriodo}º Periodo` : `${nroPeriodo}º Periodo`
}

// Nombra un grupo de correlativas por sus orientaciones, o por el año si no tienen
function tituloGrupo(dictados: Dictado[], idsMateriaPlan: number[]) {
	const nombres = dictados
		.filter(({ idMateriaPlan }) => idsMateriaPlan.includes(idMateriaPlan))
		.map(({ orientacion, anio }) => orientacion?.nombre ?? `${anio}º Año`)

	return [...new Set(nombres)].join(", ")
}

export default async function MateriaDetailPage({ params }: PageProps) {
	const resolvedParams = await params
	const { carreraSlug, plan, materia: materiaSlug } = resolvedParams

	// Obtener detalles de la materia y feriados en paralelo
	const [materia, feriados] = await Promise.all([
		getMateriaDetalle(carreraSlug, plan, materiaSlug),
		getFeriados(),
	])
	if (!materia) {
		notFound()
	}
	const setFeriados = new Set(feriados)
	// null significa que la consulta falló, que no es lo mismo que no tener mesas
	const fechasExamenes = await getFechasExamenes(materia.id).catch(() => null)
	const [dictado, ...otrosDictados] = materia.dictados
	const tieneVariosDictados = otrosDictados.length > 0

	// Obtener usuario autenticado y su estado actual para la materia
	const userRes = await getCurrentUser()
	const user = userRes.data?.user
	const cookieStore = await cookies()
	const supabase = createClient(cookieStore)

	let estadoActual: EstadoMateria = "Sin cursar"
	// Con varios dictados el estado se marca desde el plan
	if (user && !tieneVariosDictados) {
		const { data: avance } = await supabase
			.from("avances")
			.select("estado")
			.eq("user_id", user.id)
			.eq("materia_plan_id", dictado.idMateriaPlan)
			.maybeSingle()

		if (avance) {
			estadoActual = avance.estado as EstadoMateria
		}
	}

	// Fechas de exámenes
	const hoyLocal = getHoyLocal()

	const fechasOrdenadas = (fechasExamenes ?? [])
		.map(({ id, fecha, resolucion }) => ({
			id,
			fecha,
			resolucion,
			parsed: parseFechaLocal(fecha),
		}))
		.sort(({ parsed: a }, { parsed: b }) => a.getTime() - b.getTime())
		.map(({ id, fecha, resolucion, parsed }, index) => ({
			id,
			fecha,
			resolucion,
			parsed,
			mesaNumero: index + 1,
		}))

	const fechasProximas = fechasOrdenadas.filter(({ parsed }) => parsed >= hoyLocal)
	const fechasPasadas = fechasOrdenadas.filter(({ parsed }) => parsed < hoyLocal)
	const proximaFechaStr = fechasProximas[0]?.fecha || null

	return (
		<section className="flex flex-col gap-8 py-6 max-w-7xl px-3 sm:px-4 md:px-5 mx-auto w-full animate-in fade-in duration-200">
			{/* Botón Volver */}
			<div className="flex items-center gap-2">
				<Button variant="ghost" size="sm" render={<Link href={rutaPlan(carreraSlug, plan)} />}>
					<IconArrowLeft className="size-4 mr-1" />
					Volver al Plan
				</Button>
			</div>

			{/* HERO CARD (Información General) */}
			<div id="informacion" className="scroll-mt-20">
				<Card>
					<CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3">
						<div className="typeset">
							<h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">{materia.nombre}</h1>
						</div>
						{tieneVariosDictados ?
							<Button variant="outline" size="sm" render={<Link href={rutaPlan(carreraSlug, plan)} />}>
								Marcá el estado desde el plan
								<IconChevronRight className="size-4 ml-1" />
							</Button>
						:	<div className="flex items-center gap-2">
								<span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Estado:</span>
								<MateriaEstadoSelector
									materiaPlanId={dictado.idMateriaPlan}
									initialEstado={estadoActual}
									isAuthenticated={Boolean(user?.id)}
								/>
							</div>
						}
					</CardHeader>
					<CardContent className="text-muted-foreground">
						{tieneVariosDictados ?
							<ItemGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
								{materia.dictados.map((item) => {
									const { idMateriaPlan, anio, orientacion, nroOptativa } = item
									const detalle = [
										`${anio}º Año`,
										formatearPeriodo(item),
										nroOptativa ? `Optativa #${nroOptativa}` : null,
									]
										.filter(Boolean)
										.join(" · ")

									return (
										<Item key={idMateriaPlan} variant="outline" size="sm">
											<ItemMedia>
												<IconSchool className="size-5 text-primary" />
											</ItemMedia>
											<ItemContent>
												{orientacion && <ItemTitle>{orientacion.nombre}</ItemTitle>}
												<ItemDescription className="font-semibold text-foreground">{detalle}</ItemDescription>
											</ItemContent>
										</Item>
									)
								})}
							</ItemGroup>
						:	<div className="flex flex-row flex-wrap gap-3 *:flex-1 *:min-w-xs *:max-w-lg">
								<Item variant="outline" size="sm">
									<ItemMedia>
										<IconSchool className="size-5 text-primary" />
									</ItemMedia>
									<ItemContent>
										<ItemTitle>Año</ItemTitle>
										<ItemDescription className="font-semibold text-foreground">{dictado.anio}º Año</ItemDescription>
									</ItemContent>
								</Item>

								<Item variant="outline" size="sm">
									<ItemMedia>
										<IconCalendar className="size-5 text-primary" />
									</ItemMedia>
									<ItemContent>
										<ItemTitle>Periodo</ItemTitle>
										<ItemDescription className="font-semibold text-foreground">
											{formatearPeriodo(dictado)}
										</ItemDescription>
									</ItemContent>
								</Item>

								<Item variant="outline" size="sm">
									<ItemMedia>
										<IconInfoCircle className="size-5 text-primary" />
									</ItemMedia>
									<ItemContent>
										<ItemTitle>Tipo</ItemTitle>
										<ItemDescription className="font-semibold text-foreground">
											{dictado.nroOptativa ?
												`Optativa #${dictado.nroOptativa}`
											:	"Obligatoria"}
										</ItemDescription>
									</ItemContent>
								</Item>
							</div>
						}
					</CardContent>
				</Card>
			</div>

			{/* SECCIÓN CORRELATIVAS */}
			<div id="correlativas" className="scroll-mt-20 flex flex-col gap-4">
				<div className="typeset">
					<h2 className="text-xl font-bold tracking-tight">Correlativas</h2>
					<p className="text-sm text-muted-foreground">Requisitos necesarios para cursar y rendir la asignatura.</p>
				</div>

				{materia.correlativas.map(({ idsMateriaPlan, grupos }) => (
					<div key={idsMateriaPlan.join("-")} className="flex flex-col gap-3">
						{materia.correlativas.length > 1 && (
							<h3 className="text-base font-semibold tracking-tight">
								{tituloGrupo(materia.dictados, idsMateriaPlan)}
							</h3>
						)}
						<CorrelativasMateria grupos={grupos} carreraSlug={carreraSlug} plan={plan} />
					</div>
				))}
			</div>

			{/* SECCIÓN MESAS DE EXÁMENES */}
			<div id="examenes" className="scroll-mt-20 flex flex-col gap-4">
				<div className="typeset">
					<h2 className="text-xl font-bold tracking-tight">Mesas de Exámenes</h2>
					<p className="text-sm text-muted-foreground">Próximos llamados y fechas programadas para rendir final.</p>
				</div>

				<div className="flex flex-col gap-6">
					<Item variant="outline" className="border-warning-border bg-warning-accent/30 max-w-3xl">
						<ItemMedia variant="icon">
							<IconAlertCircle className="size-5 text-warning" />
						</ItemMedia>
						<ItemContent>
							<ItemTitle className="text-warning">Aviso importante:</ItemTitle>
							<ItemDescription className="text-warning-accent-foreground">
								Revisá siempre la información oficial en el sistema de tu facultad, ya que las fechas pueden actualizarse.
							</ItemDescription>
						</ItemContent>
					</Item>

					{fechasExamenes === null ? (
						<Card>
							<CardContent className="flex items-center gap-3 py-6">
								<IconAlertCircle className="size-5 text-warning" />
								<span className="text-muted-foreground">
									No pudimos cargar las mesas. Probá de nuevo en unos minutos.
								</span>
							</CardContent>
						</Card>
					) : fechasOrdenadas.length === 0 ? (
						<Card>
							<CardContent className="flex items-center gap-3 py-6">
								<IconCalendarOff className="size-5 text-muted-foreground" />
								<span className="text-muted-foreground">No hay fechas de exámenes programadas en este momento.</span>
							</CardContent>
						</Card>
					) : (
						<div className="flex flex-col gap-8">
							{/* Próximas */}
							<div className="flex flex-col gap-4">
								<h3 className="text-base font-semibold tracking-tight">Próximas Mesas</h3>
								{fechasProximas.length === 0 ? (
									<Card>
										<CardContent className="flex items-center gap-3 py-6">
											<IconCalendarOff className="size-5 text-muted-foreground" />
											<span className="text-muted-foreground">No hay próximas fechas de exámenes programadas.</span>
										</CardContent>
									</Card>
								) : (
									<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
										{fechasProximas.map(({ fecha, resolucion, mesaNumero }) => (
											<ExamenCard
												key={fecha}
												fecha={fecha}
												materiaNombre={materia.nombre}
												mesaNumero={mesaNumero}
												esProxima={fecha === proximaFechaStr}
												hoy={hoyLocal}
												feriados={setFeriados}
												resolucion={resolucion}
											/>
										))}
									</div>
								)}
							</div>

							{/* Pasadas */}
							{fechasPasadas.length > 0 && (
								<div className="flex flex-col gap-4 pt-4 border-t border-border">
									<div>
										<h3 className="text-base font-semibold tracking-tight text-muted-foreground">Mesas Anteriores</h3>
										<p className="text-xs text-muted-foreground">Fechas de exámenes pasadas.</p>
									</div>
									<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start opacity-80 hover:opacity-100 transition-opacity">
										{fechasPasadas.map(({ fecha, resolucion, mesaNumero }) => (
											<ExamenCard
												key={fecha}
												fecha={fecha}
												materiaNombre={materia.nombre}
												mesaNumero={mesaNumero}
												esProxima={false}
												hoy={hoyLocal}
												feriados={setFeriados}
												resolucion={resolucion}
											/>
										))}
									</div>
								</div>
							)}
						</div>
					)}
				</div>
			</div>
		</section>
	)
}
