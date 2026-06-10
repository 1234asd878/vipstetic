import { useState } from "react"
import { useAppStore } from "../../app/store"

export function Perfil() {
  const currentUserId = useAppStore((s) => s.currentUserId)
  const users = useAppStore((s) => s.users)
  const vehicles = useAppStore((s) => s.vehicles)
  const professionalProfiles = useAppStore((s) => s.professionalProfiles)
  const addVehicle = useAppStore((s) => s.addVehicle)
  const toggleOnline = useAppStore((s) => s.toggleProfessionalOnline)

  const user = users.find((u) => u.id === currentUserId)
  const profile = professionalProfiles.find((p) => p.userId === currentUserId)
  const userVehicles = vehicles.filter((v) => v.userId === currentUserId)

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ brand: "", model: "", year: new Date().getFullYear(), plate: "", cleaningRequirements: "" })

  function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault()
    addVehicle({ id: Math.random().toString(36).slice(2, 10), userId: currentUserId!, ...form })
    setForm({ brand: "", model: "", year: new Date().getFullYear(), plate: "", cleaningRequirements: "" })
    setShowForm(false)
  }

  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Meu Perfil</h1>
        {user.role === "PROFESSIONAL" && (
          <button
            onClick={() => toggleOnline(user.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              profile?.isOnline ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
            }`}
          >
            {profile?.isOnline ? "Online" : "Offline"}
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-semibold">{user.name}</h2>
            <p className="text-sm text-gray-500">{user.email}</p>
            <span className="inline-block mt-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
              {user.role === "PROFESSIONAL" ? "Profissional" : "Cliente"}
            </span>
          </div>
        </div>

        <div className="mt-6 text-sm">
          <span className="text-gray-500">Telefone</span>
          <p className="font-medium">{user.phone || "—"}</p>
        </div>

        {profile && (
          <div className="mt-6 rounded-xl bg-gray-50 p-4">
            <h3 className="mb-2 text-sm font-semibold text-gray-700">Perfil Profissional</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Raio máximo</span>
                <p className="font-medium">{profile.maxRadiusKm} km</p>
              </div>
              <div>
                <span className="text-gray-500">Avaliação</span>
                <p className="font-medium">{profile.rating.toFixed(1)} ({profile.reviewsCount} avaliações)</p>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Serviços</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {profile.servicesAvailable.map((s) => (
                    <span key={s} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                      {s === "QUICK_WASH" ? "Lavagem Rápida" : s === "COMPLETE_WASH" ? "Lavagem Completa" : "Estética Completa"}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-700">Veículos</h3>
            <button onClick={() => setShowForm(!showForm)} className="text-xs font-medium text-blue-600 hover:text-blue-500">
              {showForm ? "Cancelar" : "+ Adicionar"}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleAddVehicle} className="mb-4 space-y-3 rounded-xl border border-gray-100 p-4">
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Marca" required className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                <input placeholder="Modelo" required className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Ano" required className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.year} onChange={(e) => setForm({ ...form, year: +e.target.value })} />
                <input placeholder="Placa" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} />
              </div>
              <textarea placeholder="Exigências de limpeza" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={2} value={form.cleaningRequirements} onChange={(e) => setForm({ ...form, cleaningRequirements: e.target.value })} />
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Salvar</button>
            </form>
          )}

          {userVehicles.length > 0 ? (
            <div className="space-y-2">
              {userVehicles.map((v) => (
                <div key={v.id} className="rounded-lg border border-gray-100 p-3 text-sm">
                  <p className="font-medium">{v.brand} {v.model} ({v.year})</p>
                  {v.plate && <p className="text-xs text-gray-400">{v.plate}</p>}
                  {v.cleaningRequirements && <p className="text-xs text-gray-400">Exigências: {v.cleaningRequirements}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Nenhum veículo cadastrado</p>
          )}
        </div>
      </div>
    </div>
  )
}
