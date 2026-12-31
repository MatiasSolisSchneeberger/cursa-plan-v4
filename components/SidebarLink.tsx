"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SidebarMenuButton } from "./ui/sidebar"

interface SidebarLinkProps {
	href: string
	children: React.ReactNode
	icon?: React.ReactNode
	className?: string
}

function subscribeToHash(onChange: () => void) {
	window.addEventListener("hashchange", onChange)
	window.addEventListener("popstate", onChange)
	return () => {
		window.removeEventListener("hashchange", onChange)
		window.removeEventListener("popstate", onChange)
	}
}

export default function SidebarLink({ href, children, icon, className }: SidebarLinkProps) {
	const pathname = usePathname()
	const currentHash = React.useSyncExternalStore(
		subscribeToHash,
		() => window.location.hash,
		() => "",
	)

	const [targetPath, targetHash] = href.split("#")
	const isPathMatch = pathname === targetPath
	let isActive = false

	if (isPathMatch) {
		if (!targetHash || targetHash === "informacion") {
			isActive = !currentHash || currentHash === "#" || currentHash === "#informacion"
		} else {
			isActive = currentHash === `#${targetHash}`
		}
	}

	return (
		<SidebarMenuButton isActive={isActive} className={className} render={<Link href={href} />}>
			{icon}
			<span>{children}</span>
		</SidebarMenuButton>
	)
}

