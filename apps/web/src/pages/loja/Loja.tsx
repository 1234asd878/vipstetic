import { useState } from "react"
import { useAppStore } from "../../app/store"

export function Loja() {
  const products = useAppStore((s) => s.products)
  const currentUserId = useAppStore((s) => s.currentUserId)
  const addStoreOrder = useAppStore((s) => s.addStoreOrder)

  const [cart, setCart] = useState<Record<string, number>>({})
  const [showCart, setShowCart] = useState(false)

  function toggleCart(productId: string) {
    setCart((prev) => {
      const next = { ...prev }
      if (next[productId]) delete next[productId]
      else next[productId] = 1
      return next
    })
  }

  function updateQty(id: string, qty: number) {
    setCart((prev) => {
      if (qty <= 0) { const { [id]: _, ...rest } = prev; return rest }
      return { ...prev, [id]: qty }
    })
  }

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const p = products.find((pr) => pr.id === id)
    return p ? { ...p, quantity: qty } : null
  }).filter(Boolean)

  const total = cartItems.reduce((sum, item) => sum + item!.price * item!.quantity, 0)

  function handleCheckout() {
    const items = cartItems.map((item) => ({ productId: item!.id, quantity: item!.quantity, unitPrice: item!.price }))
    addStoreOrder({
      id: Math.random().toString(36).slice(2, 10),
      userId: currentUserId!,
      items,
      total,
      status: "CONFIRMED",
      createdAt: new Date().toISOString(),
    })
    setCart({})
    setShowCart(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Loja</h1>
        {Object.keys(cart).length > 0 && (
          <button onClick={() => setShowCart(!showCart)} className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-medium text-white">
            Carrinho ({Object.keys(cart).length})
          </button>
        )}
      </div>

      {showCart && (
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Seu Carrinho</h2>
          {cartItems.map((item) => (
            <div key={item!.id} className="flex items-center justify-between py-2 border-b border-gray-100">
              <div>
                <p className="font-medium text-sm">{item!.name}</p>
                <p className="text-xs text-gray-500">R$ {item!.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(item!.id, item!.quantity - 1)} className="h-7 w-7 rounded-full border text-sm">-</button>
                <span className="text-sm w-6 text-center">{item!.quantity}</span>
                <button onClick={() => updateQty(item!.id, item!.quantity + 1)} className="h-7 w-7 rounded-full border text-sm">+</button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <p className="text-lg font-bold">Total: R$ {total.toFixed(2)}</p>
            <button onClick={handleCheckout} className="rounded-lg bg-green-600 px-6 py-2 text-sm font-medium text-white hover:bg-green-700">
              Finalizar Compra
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product.id} className="rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md">
            {product.imageUrl && (
              <img src={product.imageUrl} alt={product.name} className="mb-3 h-40 w-full rounded-xl object-cover" />
            )}
            <h3 className="font-semibold">{product.name}</h3>
            <p className="mt-1 text-sm text-gray-500">{product.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg font-bold text-blue-600">R$ {product.price.toFixed(2)}</span>
              <button
                onClick={() => toggleCart(product.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  cart[product.id] ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cart[product.id] ? "No carrinho" : "Adicionar"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
