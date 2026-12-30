import "server-only"
import {createClient} from "@supabase/supabase-js"

/**
 * Cliente con la service_role key: saltea RLS. Usarlo solo en el servidor y
 * para operaciones que el navegador no debe poder hacer.
 */
export function createAdminClient() {
	const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
	const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

	if (!supabaseUrl || !serviceRoleKey) {
		throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY")
	}

	return createClient(supabaseUrl, serviceRoleKey, {
		auth: {persistSession: false, autoRefreshToken: false},
	})
}
