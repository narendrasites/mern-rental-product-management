'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { RouteItem } from '@/types/route'

type Props = {
  routes: RouteItem[]
}

function SidebarItem({ route }: { route: RouteItem }) {
  const pathname = usePathname()
  const isActive = pathname === route.path

  return (
    <li>
      <Link
        href={route.path}
        className={`block px-4 py-2 rounded ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'
          }`}
      >
        {route.name}
      </Link>

      {route.children && (
        <ul className="ml-4">
          {route.children.map(child => (
            <SidebarItem key={child.path} route={child} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function Sidebar({ routes }: Props) {
  return (
    <aside className="w-64 bg-gray-100 p-4 min-h-screen">
      <ul className="space-y-2">
        {routes.map(route => (
          <SidebarItem key={route.path} route={route} />
        ))}
      </ul>
    </aside>
  )
}
