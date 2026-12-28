import {describe, expect, test} from "vitest"
import {esDiaHabil, parseFechaLocal} from "@/utils/diasHabiles"

// Feriados y días no laborables van juntos, igual que en la tabla `feriados`
const feriados: ReadonlySet<string> = new Set([
	"2026-12-25", // Navidad (feriado)
	"2027-03-25", // Jueves Santo (día no laborable)
])

describe("esDiaHabil", () => {
	test("un día de semana común es hábil", () => {
		const lunes = parseFechaLocal("2026-12-28")

		expect(esDiaHabil(lunes, feriados)).toBe(true)
	})

	test("un feriado no es hábil", () => {
		const navidad = parseFechaLocal("2026-12-25")

		expect(esDiaHabil(navidad, feriados)).toBe(false)
	})

	test("un día no laborable no es hábil", () => {
		const juevesSanto = parseFechaLocal("2027-03-25")

		expect(esDiaHabil(juevesSanto, feriados)).toBe(false)
	})

	test("sábado y domingo no son hábiles", () => {
		const sabado = parseFechaLocal("2026-12-26")
		const domingo = parseFechaLocal("2026-12-27")

		expect(esDiaHabil(sabado, feriados)).toBe(false)
		expect(esDiaHabil(domingo, feriados)).toBe(false)
	})

	test("una fecha que no existe no es hábil", () => {
		const invalida = parseFechaLocal("no es una fecha")

		expect(esDiaHabil(invalida, feriados)).toBe(false)
	})
})
