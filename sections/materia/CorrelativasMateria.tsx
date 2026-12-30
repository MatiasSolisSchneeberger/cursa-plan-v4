import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle, ItemDescription, ItemActions } from "@/components/ui/item"
import { IconInfoCircle, IconCircleLetterA, IconCircleLetterR, IconChevronRight } from "@tabler/icons-react"
import { rutaMateria } from "@/lib/rutas"
import type { Condicion, GrupoCorrelativa, Requisito, RequisitoMateria } from "@/types/carrera"

interface CorrelativasMateriaProps {
	grupos: GrupoCorrelativa[]
	carreraSlug: string
	plan: string
}

interface CorrelativaCardProps {
	titulo: string
	descripcion: string
	sinRequisitos: string
	condiciones: Condicion[]
	carreraSlug: string
	plan: string
}

function groupRequisitos(condiciones: Condicion[]) {
	const regulares: RequisitoMateria[] = []
	const aprobados: RequisitoMateria[] = []
	const otros: Requisito[] = []

	condiciones.forEach(({ tipo, condicion, requisitos }) => {
		if (tipo === "materia") {
			requisitos.forEach((req) => {
				if ("slug" in req) {
					if (condicion === "aprobado") {
						aprobados.push(req as RequisitoMateria)
					} else {
						regulares.push(req as RequisitoMateria)
					}
				}
			})
		} else {
			otros.push(...requisitos)
		}
	})

	return { regulares, aprobados, otros }
}

function CorrelativaCard({ titulo, descripcion, sinRequisitos, condiciones, carreraSlug, plan }: CorrelativaCardProps) {
	const { aprobados, regulares, otros } = groupRequisitos(condiciones)
	const tieneRequisitos = aprobados.length > 0 || regulares.length > 0 || otros.length > 0

	return (
		<Card className="h-full">
			<CardHeader>
				<CardTitle className="text-lg">{titulo}</CardTitle>
				<CardDescription>{descripcion}</CardDescription>
			</CardHeader>
			<CardContent>
				{!tieneRequisitos ? (
					<ItemGroup>
						<Item variant="muted" size="sm">
							<ItemMedia>
								<IconCircleLetterA className="size-5 text-success" />
							</ItemMedia>
							<ItemContent>
								<ItemTitle className="text-muted-foreground font-normal">
									{sinRequisitos}
								</ItemTitle>
							</ItemContent>
						</Item>
					</ItemGroup>
				) : (
					<ItemGroup className="gap-3">
						{aprobados.map(({ id, slug, nombre }) => (
							<Item key={id} variant="outline" render={<Link href={rutaMateria(carreraSlug, plan, slug)} />}>
								<ItemMedia>
									<IconCircleLetterA className="size-5 text-success" />
								</ItemMedia>
								<ItemContent>
									<ItemTitle>{nombre}</ItemTitle>
									<ItemDescription>Requisito: Aprobada</ItemDescription>
								</ItemContent>
								<ItemActions>
									<IconChevronRight className="size-4 text-muted-foreground" />
								</ItemActions>
							</Item>
						))}

						{regulares.map(({ id, slug, nombre }) => (
							<Item key={id} variant="outline" render={<Link href={rutaMateria(carreraSlug, plan, slug)} />}>
								<ItemMedia>
									<IconCircleLetterR className="size-5 text-warning" />
								</ItemMedia>
								<ItemContent>
									<ItemTitle>{nombre}</ItemTitle>
									<ItemDescription>Requisito: Regularizada</ItemDescription>
								</ItemContent>
								<ItemActions>
									<IconChevronRight className="size-4 text-muted-foreground" />
								</ItemActions>
							</Item>
						))}

						{otros.map((req, idx) => {
							let text = "Requisito especial"
							if ("porcentaje" in req) {
								text = `${req.porcentaje}% de materias aprobadas`
							} else if ("nota" in req && req.nota) {
								text = req.nota
							}
							return (
								<Item key={idx} variant="muted">
									<ItemMedia>
										<IconInfoCircle className="size-5 text-info" />
									</ItemMedia>
									<ItemContent>
										<ItemTitle>{text}</ItemTitle>
									</ItemContent>
								</Item>
							)
						})}
					</ItemGroup>
				)}
			</CardContent>
		</Card>
	)
}

export function CorrelativasMateria({ grupos, carreraSlug, plan }: CorrelativasMateriaProps) {
	const cursar = grupos.find(({ tipo }) => tipo === "cursar")
	const rendir = grupos.find(({ tipo }) => tipo === "rendir")

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
			<CorrelativaCard
				titulo="Correlativas para Cursar"
				descripcion="Materias y requisitos necesarios para poder cursar esta materia."
				sinRequisitos="No requiere correlativas para cursar."
				condiciones={cursar?.condiciones || []}
				carreraSlug={carreraSlug}
				plan={plan}
			/>
			<CorrelativaCard
				titulo="Correlativas para Rendir"
				descripcion="Materias y requisitos necesarios para poder rendir el examen final."
				sinRequisitos="No requiere correlativas para rendir."
				condiciones={rendir?.condiciones || []}
				carreraSlug={carreraSlug}
				plan={plan}
			/>
		</div>
	)
}
