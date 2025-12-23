    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'

    export default function OrderDetailsModal({ order, onClose, onUpdate }: any) {
    const [items, setItems] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [status, setStatus] = useState(order.status)
    const [updating, setUpdating] = useState(false)

    useEffect(() => {
        // Cargar los productos de ESTE pedido
        const fetchItems = async () => {
        const { data } = await supabase
            .from('order_items')
            .select('*')
            .eq('order_id', order.id)
        
        if (data) setItems(data)
        setLoading(false)
        }
        fetchItems()
    }, [order.id])

    const handleStatusChange = async (newStatus: string) => {
        setUpdating(true)
        setStatus(newStatus) // Actualización visual rápida
        
        await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id)
        
        setUpdating(false)
        onUpdate() // Avisar a la tabla principal para que refresque
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            
            {/* Header del Modal */}
            <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
            <div>
                <h3 className="text-xl font-bold text-slate-900">Pedido #{order.order_number}</h3>
                <p className="text-sm text-slate-500">{new Date(order.created_at).toLocaleString()}</p>
            </div>
            <button onClick={onClose} className="bg-white p-2 rounded-full hover:bg-gray-100 transition text-slate-500 font-bold">✕</button>
            </div>

            <div className="p-6">
            
            {/* Datos del Cliente */}
            <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <p className="text-xs uppercase font-bold text-blue-400 mb-1">Cliente</p>
                    <p className="font-bold text-slate-800 text-lg">{order.customer_name}</p>
                    <p className="text-slate-500 text-sm">📞 {order.customer_phone}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <p className="text-xs uppercase font-bold text-gray-400 mb-1">Estado del Pedido</p>
                    <div className="flex gap-2 mt-2">
                        {/* Botones de Estado */}
                        <button 
                            onClick={() => handleStatusChange('pending')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition ${status === 'pending' ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-400' : 'bg-white border hover:bg-gray-50'}`}
                        >🟡 Pendiente</button>
                        <button 
                            onClick={() => handleStatusChange('paid')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition ${status === 'paid' ? 'bg-green-100 text-green-700 ring-2 ring-green-400' : 'bg-white border hover:bg-gray-50'}`}
                        >🟢 Pagado</button>
                        <button 
                            onClick={() => handleStatusChange('shipped')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition ${status === 'shipped' ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-400' : 'bg-white border hover:bg-gray-50'}`}
                        >🚚 Enviado</button>
                    </div>
                    {updating && <p className="text-xs text-slate-400 mt-2">Guardando...</p>}
                </div>
            </div>

            {/* Lista de Productos */}
            <h4 className="font-bold text-slate-700 mb-4 border-b pb-2">Productos ({items.length})</h4>
            <div className="max-h-60 overflow-y-auto space-y-3">
                {loading ? <p className="text-center py-4 text-slate-400">Cargando productos...</p> : 
                items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg transition border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-100 w-10 h-10 rounded-md flex items-center justify-center font-bold text-slate-400 text-xs">
                                x{item.quantity}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-sm">{item.product_name_snapshot}</p>
                                {item.variant_name_snapshot && (
                                    <p className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block">
                                        {item.variant_name_snapshot}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-slate-900 text-sm">S/ {item.price_at_purchase * item.quantity}</p>
                            <p className="text-xs text-slate-400">S/ {item.price_at_purchase} c/u</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Total Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-slate-500 font-medium">Total a cobrar</span>
                <span className="text-3xl font-extrabold text-slate-900">S/ {order.total_amount}</span>
            </div>

            </div>
            <div className="bg-slate-50 p-4 text-center">
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800 font-bold text-sm">Cerrar Ventana</button>
            </div>
        </div>
        </div>
    )
    }