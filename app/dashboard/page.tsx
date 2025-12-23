    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import Link from 'next/link'

    export default function DashboardHome() {
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        productsCount: 0,
        recentOrders: [] as any[]
    })
    const [storeName, setStoreName] = useState('')

    useEffect(() => {
        async function loadStats() {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: site } = await supabase.from('sites').select('id, name').eq('user_id', user.id).single()
        
        if (site) {
            setStoreName(site.name)
            
            // 1. Total Ventas y Pedidos (Solo pagados o pendientes)
            const { data: orders } = await supabase
            .from('orders')
            .select('total_amount, status, created_at')
            .eq('site_id', site.id)
            .order('created_at', { ascending: false })

            // 2. Total Productos
            const { count: productsCount } = await supabase
            .from('products')
            .select('*', { count: 'exact', head: true })
            .eq('site_id', site.id)

            // Cálculos
            const validOrders = orders || []
            const totalMoney = validOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0)
            const recent = validOrders.slice(0, 5) // Últimos 5 pedidos

            setStats({
            totalSales: totalMoney,
            totalOrders: validOrders.length,
            productsCount: productsCount || 0,
            recentOrders: recent
            })
        }
        setLoading(false)
        }
        loadStats()
    }, [])

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando tu imperio...</div>

    return (
        <div className="max-w-6xl mx-auto">
        {/* HEADER DE BIENVENIDA */}
        <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">Hola, {storeName || 'Empresario'} 👋</h1>
            <p className="text-slate-500">Aquí tienes el resumen de tu negocio hoy.</p>
        </div>

        {/* TARJETAS DE ESTADÍSTICAS (KPIs) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            
            {/* VENTAS TOTALES */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition text-green-600">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
            </div>
            <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider mb-2">Ventas Totales</h3>
            <p className="text-4xl font-extrabold text-slate-900">S/ {stats.totalSales.toFixed(2)}</p>
            <p className="text-green-500 text-xs font-bold mt-2">↑ Ingresos brutos históricos</p>
            </div>

            {/* PEDIDOS */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition text-blue-600">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            </div>
            <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider mb-2">Pedidos Realizados</h3>
            <p className="text-4xl font-extrabold text-slate-900">{stats.totalOrders}</p>
            <p className="text-blue-500 text-xs font-bold mt-2">Órdenes recibidas</p>
            </div>

            {/* PRODUCTOS */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition text-purple-600">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1 1-.45 1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1 1-.45 1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1.2-1.6h2.8V14z"/></svg>
            </div>
            <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider mb-2">Inventario Activo</h3>
            <p className="text-4xl font-extrabold text-slate-900">{stats.productsCount}</p>
            <p className="text-purple-500 text-xs font-bold mt-2">Productos en catálogo</p>
            </div>
        </div>

        {/* TABLA DE ÚLTIMOS PEDIDOS */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">Últimas Ventas</h3>
                <Link href="/dashboard/orders" className="text-blue-600 text-sm font-bold hover:underline">Ver todas</Link>
            </div>
            
            {stats.recentOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-400">Aún no hay movimientos recientes.</div>
            ) : (
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-900 font-bold">
                        <tr>
                            <th className="p-4">Cliente</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4 text-right">Monto</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {stats.recentOrders.map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50 transition">
                                <td className="p-4 font-medium text-slate-900">
                                    {order.customer_name || 'Anónimo'}
                                    <div className="text-xs text-slate-400">{new Date(order.created_at).toLocaleDateString()}</div>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                                        order.status === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                    }`}>
                                        {order.status === 'paid' ? 'Pagado' : 'Pendiente'}
                                    </span>
                                </td>
                                <td className="p-4 text-right font-bold text-slate-900">
                                    S/ {order.total_amount?.toFixed(2)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
        </div>
    )
    }