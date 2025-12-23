    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import Link from 'next/link'

    export default function ProductsListPage() {
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Cargar productos al iniciar
    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()
        if (site) {
        const { data } = await supabase
            .from('products')
            .select(`*, categories(name)`) // Traemos también el nombre de la categoría
            .eq('site_id', site.id)
            .order('created_at', { ascending: false })
        
        setProducts(data || [])
        }
        setLoading(false)
    }

    // Función para borrar
    const handleDelete = async (productId: string) => {
        if (!confirm('¿Estás seguro de eliminar este producto?')) return
        
        const { error } = await supabase.from('products').delete().eq('id', productId)
        
        if (error) {
        alert('Error al eliminar')
        } else {
        setProducts(products.filter(p => p.id !== productId))
        }
    }

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando catálogo...</div>

    return (
        <div className="max-w-6xl mx-auto">
        
        {/* CABECERA: Título y Botón CREAR (Que lleva al editor PRO) */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
            <h1 className="text-3xl font-extrabold text-slate-900">📦 Mis Productos</h1>
            <p className="text-slate-500">Gestiona el inventario de tu tienda.</p>
            </div>
            
            {/* ESTE BOTÓN ES LA CLAVE: Te lleva directo a crear con galería */}
            <Link 
                href="/dashboard/products/new" 
                className="bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 transition shadow-lg flex items-center gap-2"
            >
            <span className="text-xl">+</span> Crear Nuevo Producto
            </Link>
        </div>

        {/* TABLA DE PRODUCTOS */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {products.length === 0 ? (
            <div className="text-center py-20">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="font-bold text-lg text-slate-700">Tu catálogo está vacío</h3>
                <p className="text-slate-400 mb-6">Agrega tu primer producto para empezar a vender.</p>
                <Link href="/dashboard/products/new" className="text-blue-600 font-bold hover:underline">
                Crear ahora &rarr;
                </Link>
            </div>
            ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                    <tr>
                    <th className="p-4 border-b">Imagen</th>
                    <th className="p-4 border-b">Producto</th>
                    <th className="p-4 border-b">Categoría</th>
                    <th className="p-4 border-b">Precio</th>
                    <th className="p-4 border-b text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm text-slate-700">
                    {products.map((product) => (
                    <tr key={product.id} className="hover:bg-blue-50/30 transition group">
                        <td className="p-4 w-20">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                            {product.image_url ? (
                            <img src={product.image_url} className="w-full h-full object-cover" />
                            ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-300">Sin foto</div>
                            )}
                        </div>
                        </td>
                        <td className="p-4 font-bold text-slate-900">
                        {product.name}
                        {/* Enlace rápido para ver en tienda */}
                        <a href={`/tienda/ver/producto/${product.slug || product.id}`} target="_blank" className="block text-[10px] text-blue-400 hover:underline font-normal mt-1">
                            Ver en tienda ↗
                        </a>
                        </td>
                        <td className="p-4">
                        {product.categories?.name ? (
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-bold">
                            {product.categories.name}
                            </span>
                        ) : (
                            <span className="text-gray-300 italic">Sin cat.</span>
                        )}
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-800">
                        S/ {product.price}
                        </td>
                        <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                            {/* BOTÓN LÁPIZ (ARREGLADO) */}
                            <Link 
                                href={`/dashboard/products/${product.id}`} 
                                className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition"
                                title="Editar"
                            >
                            ✏️
                            </Link>
                            
                            {/* BOTÓN ELIMINAR */}
                            <button 
                                onClick={() => handleDelete(product.id)} 
                                className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition"
                                title="Eliminar"
                            >
                            🗑️
                            </button>
                        </div>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
            )}
        </div>
        </div>
    )
    }