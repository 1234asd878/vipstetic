import { NavLink } from "react-router-dom"
import { User, MapPin, Clock, Store, Repeat } from "lucide-react"
import { useAppStore } from "../../app/store"

const links = [
  { to: "/perfil", icon: User, label: "Perfil" },
  { to: "/mapa", icon: MapPin, label: "Mapa" },
  { to: "/status", icon: Clock, label: "Status" },
  { to: "/loja", icon: Store, label: "Loja" },
]

export function Sidebar() {
  const currentUserId = useAppStore((s) => s.currentUserId)
  const setCurrentUser = useAppStore((s) => s.setCurrentUser)
  const users = useAppStore((s) => s.users)

  const currentUser = users.find((u) => u.id === currentUserId)

  function switchRole() {
    const next = users.find((u) => u.id !== currentUserId)
    if (next) setCurrentUser(next.id)
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-20 flex-col items-center bg-white shadow-lg md:w-64">
      <div className="flex h-16 items-center justify-center border-b border-gray-100 w-full">
        <h1 className="hidden text-lg font-bold text-blue-600 md:block">Estética Express</h1>
        <span className="text-xl font-bold text-blue-600 md:hidden">EE</span>
      </div>

      <nav className="flex flex-1 flex-col items-center gap-2 py-4 w-full px-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex w-full items-center justify-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors md:justify-start ${
                isActive ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`
            }
          >
            <link.icon className="h-5 w-5 shrink-0" />
            <span className="hidden md:inline">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-100 w-full p-4 space-y-2">
        <div className="hidden md:block text-xs text-gray-400">
          {currentUser?.name}
        </div>
        <div className="hidden md:block text-xs text-gray-400">
          <span className={`inline-block w-2 h-2 rounded-full mr-1 ${currentUser?.role === "PROFESSIONAL" ? "bg-green-500" : "bg-blue-500"}`} />
          {currentUser?.role === "PROFESSIONAL" ? "Profissional" : "Cliente"}
        </div>
        <button
          onClick={switchRole}
          className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors md:justify-start"
        >
          <Repeat className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline">Trocar perfil</span>
        </button>
      </div>
    </aside>
  )
}
