import { useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet"
import { divIcon } from "leaflet"
import { useAppStore } from "../../app/store"

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const SERVICE_LABELS: Record<string, string> = {
  QUICK_WASH: "Lavagem Rápida",
  COMPLETE_WASH: "Lavagem Completa",
  FULL_DETAILING: "Estética Completa",
}

const SERVICE_PRICES: Record<string, number> = {
  QUICK_WASH: 49.90,
  COMPLETE_WASH: 89.90,
  FULL_DETAILING: 199.90,
}

function LocationMarker({ onLocationChange }: { onLocationChange?: (lat: number, lng: number) => void }) {
  const [pos, setPos] = useState<[number, number] | null>(null)
  useMapEvents({
    click(e) { setPos([e.latlng.lat, e.latlng.lng]); onLocationChange?.(e.latlng.lat, e.latlng.lng) },
    locationfound(e) { setPos([e.latlng.lat, e.latlng.lng]); onLocationChange?.(e.latlng.lat, e.latlng.lng) },
  })
  return pos ? <Marker position={pos}><Popup>Local selecionado</Popup></Marker> : null
}

export function Mapa() {
  const currentUserId = useAppStore((s) => s.currentUserId)
  const users = useAppStore((s) => s.users)
  const vehicles = useAppStore((s) => s.vehicles)
  const professionalProfiles = useAppStore((s) => s.professionalProfiles)
  const addServiceRequest = useAppStore((s) => s.addServiceRequest)

  const user = users.find((u) => u.id === currentUserId)
  const isProfessional = user?.role === "PROFESSIONAL"
  const userVehicles = vehicles.filter((v) => v.userId === currentUserId)

  const [selectedService, setSelectedService] = useState("")
  const [position, setPosition] = useState<[number, number] | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [vehicleId, setVehicleId] = useState("")

  function handleExpressRequest() {
    if (!position || !selectedService || !vehicleId) return
    addServiceRequest({
      id: Math.random().toString(36).slice(2, 10),
      clientId: currentUserId!,
      vehicleId,
      serviceType: selectedService,
      requestType: "EXPRESS",
      status: "RESERVED",
      latitude: position[0],
      longitude: position[1],
      address,
      notes,
      estimatedPrice: SERVICE_PRICES[selectedService] ?? 0,
      createdAt: new Date().toISOString(),
    })
    setShowModal(false)
    setAddress("")
    setNotes("")
    setVehicleId("")
  }

  const visibleProfessionals = professionalProfiles.filter((p) => {
    if (!p.isOnline) return false
    if (selectedService && !p.servicesAvailable.includes(selectedService)) return false
    if (position) {
      const dist = haversineDistance(position[0], position[1], p.latitude, p.longitude)
      if (dist > p.maxRadiusKm) return false
    }
    return true
  })

  const proUsers = users.filter((u) => u.role === "PROFESSIONAL")

  return (
    <div className="relative h-full min-h-[calc(100vh-2rem)]">
      <div className="absolute left-4 right-4 top-4 z-[1000] flex flex-wrap gap-2">
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-md"
          value={selectedService}
          onChange={(e) => setSelectedService(e.target.value)}
        >
          <option value="">Todos os serviços</option>
          <option value="QUICK_WASH">Lavagem Rápida</option>
          <option value="COMPLETE_WASH">Lavagem Completa</option>
          <option value="FULL_DETAILING">Estética Completa</option>
        </select>

        {!isProfessional && (
          <button
            onClick={() => { if (!selectedService) return alert("Selecione um serviço"); setShowModal(true) }}
            disabled={!selectedService || !position}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-blue-700 disabled:opacity-50"
          >
            Chamar Expresso
          </button>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold">Confirmar Chamado Expresso</h2>
            <div>
              <p className="text-sm font-medium">{selectedService ? SERVICE_LABELS[selectedService] : ""}</p>
              <p className="text-sm text-gray-500">Valor: R$ {selectedService ? SERVICE_PRICES[selectedService]?.toFixed(2) : "0,00"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium">Veículo</label>
              <select className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                <option value="">Selecione</option>
                {userVehicles.map((v) => <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.year})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Endereço</label>
              <input required className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Rua, número, bairro" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium">Observações</label>
              <textarea className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <button onClick={handleExpressRequest} disabled={!vehicleId || !address} className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">Confirmar</button>
              <button onClick={() => setShowModal(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-4 right-4 z-[1000] flex gap-2 overflow-x-auto pb-2">
        {visibleProfessionals.map((p) => {
          const proUser = proUsers.find((u) => u.id === p.userId)
          return (
            <div key={p.userId} className="shrink-0 rounded-xl bg-white p-3 shadow-md text-sm w-44">
              <p className="font-semibold">{proUser?.name || p.userId}</p>
              <p className="text-xs text-gray-500">★ {p.rating.toFixed(1)} ({p.reviewsCount})</p>
              <p className="text-xs text-gray-400">{p.isOnline ? "🟢 Online" : "⚪ Offline"}</p>
            </div>
          )
        })}
      </div>

      <MapContainer center={[-23.5505, -46.6333]} zoom={13} className="h-full w-full rounded-2xl">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <LocationMarker onLocationChange={(lat, lng) => setPosition([lat, lng])} />
        {visibleProfessionals.map((p) => (
          <Marker key={p.userId} position={[p.latitude, p.longitude]} />
        ))}
      </MapContainer>
    </div>
  )
}
