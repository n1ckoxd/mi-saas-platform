    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import OrderDetailsModal from './components/OrderDetailsModal' // <--- Importamos el Modal

    export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    
    // Estado para controlar el modal
    const [selectedOrder, setSelectedOrder] = useState<any>(null)

    const fetchOrders = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()
        
        if (site) {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('site_id', site.id)
            .order('created_at', { ascending: false })
        
        if (data) setOrders(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    if (loading) return <div className="p-10 text-center text-gray-500">Cargando tus ventas...</div>

    return (
        <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Historial de Pedidos</h1>
                <p className="text-slate-500">Gestiona las ventas que entran por tu tienda.</p>
            </div>
            <div className="bg-white px-6 py-3 rounded-xl border shadow-sm flex flex-col items-end">
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total Ventas</span>
                <div className="text-2xl font-extrabold text-green-600">
                    S/ {orders.reduce((acc, order) => acc + (order.total_amount || 0), 0).toFixed(2)}
                </div>
            </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
            {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center">
                    <div className="bg-blue-50 text-blue-500 p-6 rounded-full mb-4 text-4xl">🧾</div>
                    <h3 className="text-xl font-bold text-slate-700">Aún no hay pedidos</h3>
                    <p className="text-slate-400 max-w-md mt-2">Comparte tu tienda para empezar a recibir ventas.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50 text-slate-900 font-bold border-b border-slate-200 uppercase text-xs tracking-wider">
                            <tr>
                                <th className="p-4"># Pedido</th>
                                <th className="p-4">Cliente</th>
                                <th className="p-4">Estado</th>
                                <th className="p-4">Total</th>
                                <th className="p-4">Fecha</th>
                                <th className="p-4 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-blue-50/50 transition cursor-pointer" onClick={() => setSelectedOrder(order)}>
                                    <td className="p-4 font-bold text-slate-900">#{order.order_number}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-slate-900">{order.customer_name}</div>
                                        <div className="text-xs text-slate-400">{order.customer_phone}</div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                                            order.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                            order.status === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 
                                            order.status === 'shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                            'bg-gray-50 text-gray-600 border-gray-200'
                                        }`}>
                                            {order.status === 'pending' ? '🟡 Pendiente' : 
                                            order.status === 'paid' ? '🟢 Pagado' : 
                                            order.status === 'shipped' ? '🚚 Enviado' : order.status}
                                        </span>
                                    </td>
                                    <td className="p-4 font-bold text-slate-900">S/ {order.total_amount?.toFixed(2)}</td>
                                    <td className="p-4 text-slate-500">{new Date(order.created_at).toLocaleDateString()}</td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); }}
                                            className="text-blue-600 hover:text-blue-800 font-bold text-xs hover:bg-blue-50 px-3 py-2 rounded-lg transition"
                                        >
                                            Ver Detalles
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        {/* --- AQUÍ RENDERIZAMOS EL MODAL SI HAY UNA ORDEN SELECCIONADA --- */}
        {selectedOrder && (
            <OrderDetailsModal 
                order={selectedOrder} 
                onClose={() => setSelectedOrder(null)} 
                onUpdate={fetchOrders} // Recargar la tabla si cambia el estado
            />
        )}

        </div>
    )
    }