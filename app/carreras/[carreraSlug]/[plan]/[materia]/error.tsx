"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { IconAlertCircle } from "@tabler/icons-react"

interface ErrorProps {
	unstable_retry: () => void
}

export default function MateriaError({ unstable_retry }: ErrorProps) {
	return (
		<div className="flex items-center justify-center min-h-screen p-4">
			<Card className="w-full max-w-md">
				<CardHeader>
					<div className="flex items-center gap-3">
						<IconAlertCircle className="size-5 text-destructive shrink-0" />
						<CardTitle>No pudimos cargar la materia</CardTitle>
					</div>
				</CardHeader>
				<CardContent className="space-y-4">
					<p className="text-sm text-muted-foreground">Probá de nuevo en unos minutos.</p>
					<Button className="w-full" onClick={() => unstable_retry()}>
						Reintentar
					</Button>
				</CardContent>
			</Card>
		</div>
	)
}
