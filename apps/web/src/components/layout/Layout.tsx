import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar"

export function Layout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-20 flex-1 p-4 md:ml-64 md:p-6">
        <Outlet />
      </main>
    </div>
  )
}
