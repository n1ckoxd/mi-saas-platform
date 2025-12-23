    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useParams, useRouter } from 'next/navigation'
    import Link from 'next/link'

    // OJO: Asegúrate de que esta línea exista y diga 'export default'
    export default function VariantsPage() {
    const params = useParams()
    // Seguridad: Si params es null (raro), usamos string vacío
    const productId = (params?.productId as string) || '' 
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [productName, setProductName] = useState('')
    const [variants, setVariants] = useState<any[]>([])
    const [siteId, setSiteId] = useState('')

    // Formulario de Variante
    const [size, setSize] = useState('')
    const [color, setColor] = useState('')
    const [stock, setStock] = useState('10') 
    const [price, setPrice] = useState('')   

    useEffect(() => {
        // Si no hay ID, no hacemos nada
        if (!productId) return 
        fetchData()
    }, [productId])

    const fetchData = async () => {
        try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { router.push('/login'); return }

        // 1. Obtener Info del Producto Padre
        const { data: product, error } = await supabase
            .from('products')
            .select('name, site_id')
            .eq('id', productId)
            .single()

        if (error || !product) {
            console.error("Error cargando producto:", error)
            return
        }

        setProductName(product.name)
        setSiteId(product.site_id)

        // 2. Obtener sus Variantes
        const { data: variantsData } = await supabase
            .from('product_variants')
            .select('*')
            .eq('product_id', productId)
            .order('created_at', { ascending: true })

        if (variantsData) setVariants(variantsData)
        
        } catch (err) {
        console.error(err)
        } finally {
        setLoading(false)
        }
    }

    const handleCreate = async (e: any) => {
        e.preventDefault()
        if (!siteId) return

        const { error } = await supabase
        .from('product_variants')
        .insert([
            {
            product_id: productId,
            site_id: siteId,
            size: size.toUpperCase(),
            color: color,
            stock: parseInt(stock),
            price: price ? parseFloat(price) : null
            }
        ])

        if (error) {
        alert('Error: ' + error.message)
        } else {
        setSize('')
        setColor('')
        setPrice('')
        fetchData()
        }
    }

    const handleDelete = async (id: string) => {
        if(!confirm('¿Eliminar esta variante?')) return
        await supabase.from('product_variants').delete().eq('id', id)
        fetchData()
    }

    if (loading) return <div className="p-10 text-center font-bold text-gray-500">Cargando gestión de variantes...</div>

    return (
        <div className="max-w-5xl mx-auto text-black">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
            <Link 
            href="/dashboard/products" 
            className="bg-gray-100 hover:bg-gray-200 text-slate-600 px-4 py-2 rounded-lg font-bold transition"
            >
            ← Volver
            </Link>
            <div>
            <h1 className="text-2xl font-bold text-slate-900">Gestionar Tallas y Colores</h1>
            <p className="text-slate-500">Editando: <span className="font-bold text-blue-600">{productName}</span></p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Formulario */}
            <div className="md:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-lg mb-4">➕ Nueva Variante</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Talla</label>
                    <input 
                    type="text" placeholder="Ej. XL, 42" required
                    value={size} onChange={e => setSize(e.target.value)}
                    className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Color</label>
                    <input 
                    type="text" placeholder="Ej. Rojo" required
                    value={color} onChange={e => setColor(e.target.value)}
                    className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Stock</label>
                    <input 
                    type="number" required min="0"
                    value={stock} onChange={e => setStock(e.target.value)}
                    className="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <button 
                    type="submit" 
                    className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition"
                >
                    Agregar
                </button>
                </form>
            </div>
            </div>

            {/* Tabla */}
            <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-900 font-bold border-b">
                    <tr>
                    <th className="p-4">Variante</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Acción</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {variants.length === 0 ? (
                    <tr><td colSpan={3} className="p-8 text-center text-slate-400">Sin variantes aún.</td></tr>
                    ) : variants.map((v) => (
                    <tr key={v.id}>
                        <td className="p-4 font-bold">{v.size} - {v.color}</td>
                        <td className="p-4">{v.stock} un.</td>
                        <td className="p-4 text-right">
                        <button onClick={() => handleDelete(v.id)} className="text-red-500 hover:text-red-700 font-bold">🗑️</button>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
            </div>

        </div>
        </div>
    )
    }