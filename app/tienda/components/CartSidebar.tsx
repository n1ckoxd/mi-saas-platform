    'use client'
    import { useState } from 'react'
    import { useCart } from '@/app/lib/CartContext'

    // Agregamos siteId a las props
    export default function CartSidebar({ phone, siteId }: { phone: string, siteId: string }) {
    const { items, removeFromCart, total, count, isCartOpen, toggleCart, createOrder, clearCart } = useCart()
    
    // Estado para el formulario del cliente
    const [clientName, setClientName] = useState('')
    const [loading, setLoading] = useState(false)

    const handleCheckout = async () => {
        if (items.length === 0) return
        if (!clientName.trim()) return alert('Por favor escribe tu nombre para el pedido.')
        
        setLoading(true)

        // 1. Guardar en Base de Datos
        const success = await createOrder({
        name: clientName,
        phone: phone, // Usamos el cel de la tienda como referencia o podrías pedir el del cliente
        site_id: siteId
        })

        if (!success) {
        alert('Hubo un error guardando el pedido, pero te redirigiremos a WhatsApp igual.')
        }

        // 2. Generar mensaje de WhatsApp
        let message = `👋 Hola! Soy ${clientName}, quiero realizar este pedido:\n\n`
        items.forEach(item => {
        message += `▪️ ${item.quantity} x ${item.name} ${item.variant ? `(${item.variant})` : ''} - S/ ${item.price * item.quantity}\n`
        })
        message += `\n💰 *TOTAL: S/ ${total.toFixed(2)}*`
        
        // 3. Abrir WhatsApp y Limpiar
        window.open(`https://wa.me/51${phone}?text=${encodeURIComponent(message)}`, '_blank')
        clearCart()
        setLoading(false)
        toggleCart() // Cerrar carrito
    }

    return (
        <>
        {isCartOpen && <div className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm" onClick={toggleCart} />}

        <div className={`fixed top-0 right-0 h-full w-full sm:w-[400px] bg-white z-[70] shadow-2xl transform transition-transform duration-300 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
            
            {/* Header */}
            <div className="p-5 border-b flex justify-between items-center bg-slate-50">
            <h2 className="font-bold text-xl">Tu Carrito ({count})</h2>
            <button onClick={toggleCart} className="p-2 hover:bg-gray-200 rounded-full">✕</button>
            </div>

            {/* Lista */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                <p className="text-4xl mb-2">🛒</p>
                <p>Tu carrito está vacío</p>
                </div>
            ) : (
                items.map((item) => (
                <div key={item.id} className="flex gap-4 border-b pb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                        {item.image_url && <img src={item.image_url} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1">
                    <h4 className="font-bold text-sm text-slate-800 line-clamp-2">{item.name}</h4>
                    {item.variant && <p className="text-xs text-slate-500">{item.variant}</p>}
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-xs font-bold text-slate-500">{item.quantity} x S/ {item.price}</span>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-400 text-xs hover:underline">Eliminar</button>
                    </div>
                    </div>
                    <div className="font-bold text-slate-900">S/ {item.price * item.quantity}</div>
                </div>
                ))
            )}
            </div>

            {/* Footer Checkout */}
            {items.length > 0 && (
            <div className="p-6 border-t bg-slate-50">
                <div className="flex justify-between items-center mb-4 text-xl font-bold text-slate-900">
                <span>Total</span>
                <span>S/ {total.toFixed(2)}</span>
                </div>
                
                {/* Input Nombre */}
                <div className="mb-4">
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Tu Nombre (Para el pedido)</label>
                    <input 
                        type="text" 
                        placeholder="Ej. Juan Pérez" 
                        className="w-full border p-3 rounded-lg outline-none focus:border-black transition"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                    />
                </div>

                <button 
                    onClick={handleCheckout} 
                    disabled={loading}
                    className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-black transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                {loading ? 'Procesando...' : (
                    <><span>📱</span> Finalizar Pedido en WhatsApp</>
                )}
                </button>
            </div>
            )}
        </div>
        </>
    )
    }