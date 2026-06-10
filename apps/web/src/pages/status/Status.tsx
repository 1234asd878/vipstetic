import { useAppStore } from "../../app/store"

const STATUS_FLOW = [
  { key: "RESERVED", label: "Reservado" },
  { key: "LOCATED", label: "Localizado" },
  { key: "STARTED", label: "Iniciado" },
  { key: "FINISHED", label: "Finalizado" },
]

const SERVICE_LABELS: Record<string, string> = {
  QUICK_WASH: "Lavagem Rápida",
  COMPLETE_WASH: "Lavagem Completa",
  FULL_DETAILING: "Estética Completa",
}

export function Status() {
  const currentUserId = useAppStore((s) => s.currentUserId)
  const serviceRequests = useAppStore((s) => s.serviceRequests)
  const updateRequestStatus = useAppStore((s) => s.updateRequestStatus)
  const cancelRequest = useAppStore((s) => s.cancelRequest)
  const users = useAppStore((s) => s.users)

  const active = serviceRequests.filter(
    (r) => (r.clientId === currentUserId || r.professionalId === currentUserId) && r.status !== "CANCELLED",
  )

  function advanceStatus(id: string, current: string) {
    const idx = STATUS_FLOW.findIndex((s) => s.key === current)
    if (idx < STATUS_FLOW.length - 1) {
      updateRequestStatus(id, STATUS_FLOW[idx + 1]!.key as any)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Status do Pedido</h1>

      {active.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">Nenhum pedido ativo.
            {active.length === 0 && serviceRequests.length === 0 && <br />}
            {serviceRequests.length === 0 && <span className="text-xs text-gray-400">Vá ao Mapa e peça um serviço!</span>}
          </p>
        </div>
      )}

      {active.map((order) => {
        const client = users.find((u) => u.id === order.clientId)
        const professional = users.find((u) => u.id === order.professionalId)
        const currentIdx = STATUS_FLOW.findIndex((s) => s.key === order.status)

        return (
          <div key={order.id} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">{SERVICE_LABELS[order.serviceType] || order.serviceType}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                order.status === "RESERVED" ? "bg-yellow-50 text-yellow-700" :
                order.status === "LOCATED" ? "bg-blue-50 text-blue-700" :
                order.status === "STARTED" ? "bg-purple-50 text-purple-700" :
                order.status === "FINISHED" ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-700"
              }`}>
                {STATUS_FLOW.find((s) => s.key === order.status)?.label || order.status}
              </span>
            </div>

            <div className="space-y-3">
              {STATUS_FLOW.map((step, idx) => {
                const isPast = idx <= currentIdx
                const isCurrent = idx === currentIdx
                return (
                  <div key={step.key} className="flex items-center gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isPast ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-400"
                    } ${isCurrent ? "ring-2 ring-blue-300 ring-offset-2" : ""}`}>
                      {idx + 1}
                    </div>
                    <p className={`text-sm font-medium ${isPast ? "text-gray-900" : "text-gray-400"}`}>{step.label}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500 space-y-1">
              <p>Endereço: {order.address}</p>
              {order.notes && <p>Obs: {order.notes}</p>}
              {client && <p>Cliente: {client.name}</p>}
              {professional && <p>Profissional: {professional.name}</p>}
              <p className="font-medium text-gray-700">
                R$ {(order.finalPrice ?? order.estimatedPrice)?.toFixed(2)}
              </p>
            </div>

            <div className="mt-4 flex gap-2">
              {order.status === "RESERVED" && (
                <button onClick={() => cancelRequest(order.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50">
                  Cancelar
                </button>
              )}
              {order.status !== "FINISHED" && order.status !== "CANCELLED" && (
                <button onClick={() => advanceStatus(order.id, order.status)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700">
                  Avançar para {STATUS_FLOW[currentIdx + 1]?.label || "—"}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
