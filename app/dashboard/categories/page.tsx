    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'

    export default function CategoriesPage() {
    const [categories, setCategories] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [newCategory, setNewCategory] = useState('')
    const [siteId, setSiteId] = useState<string | null>(null)

    // 1. Cargar datos iniciales
    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Obtener ID del sitio
        const { data: site } = await supabase
            .from('sites')
            .select('id')
            .eq('user_id', user.id)
            .single()

        if (site) {
            setSiteId(site.id)
            // Obtener Categorías de este sitio
            const { data: cats } = await supabase
            .from('categories')
            .select('*')
            .eq('site_id', site.id)
            .order('created_at', { ascending: true })
            
            if (cats) setCategories(cats)
        }
        } catch (error) {
        console.error(error)
        } finally {
        setLoading(false)
        }
    }

    // 2. Crear Categoría
    const handleCreate = async (e: any) => {
        e.preventDefault()
        if (!newCategory.trim() || !siteId) return

        // Generar SLUG automático (ej: "Ropa de Verano" -> "ropa-de-verano")
        const slug = newCategory
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '')

        const { error } = await supabase
        .from('categories')
        .insert([{ name: newCategory, slug: slug, site_id: siteId }])

        if (error) {
        alert('Error: Quizás ya existe esa categoría.')
        } else {
        setNewCategory('')
        fetchData() // Recargar lista
        }
    }

    // 3. Borrar Categoría
    const handleDelete = async (id: string) => {
        if (!confirm('¿Borrar categoría? Los productos perderán su categoría.')) return

        const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)

        if (!error) fetchData()
    }

    if (loading) return <div className="p-8">Cargando categorías...</div>

    return (
        <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-slate-900">Categorías</h1>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
            {categories.length} Total
            </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* COLUMNA 1: Formulario de Creación */}
            <div className="md:col-span-1">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 sticky top-8">
                <h3 className="font-bold text-lg mb-4">Nueva Categoría</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Nombre</label>
                    <input
                    type="text"
                    placeholder="Ej. Zapatillas"
                    className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    autoFocus
                    />
                    <p className="text-xs text-slate-400 mt-2">
                    Se generará un enlace automático.
                    </p>
                </div>
                <button 
                    type="submit"
                    disabled={!newCategory.trim()}
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                    + Crear
                </button>
                </form>
            </div>
            </div>

            {/* COLUMNA 2: Lista de Categorías */}
            <div className="md:col-span-2 space-y-4">
            {categories.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                <p className="text-slate-500">No hay categorías. ¡Crea la primera!</p>
                </div>
            ) : (
                categories.map((cat) => (
                <div key={cat.id} className="group flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition">
                    <div>
                    <h4 className="font-bold text-slate-800">{cat.name}</h4>
                    <code className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded">/{cat.slug}</code>
                    </div>
                    <button 
                    onClick={() => handleDelete(cat.id)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition opacity-0 group-hover:opacity-100"
                    title="Eliminar"
                    >
                    🗑️
                    </button>
                </div>
                ))
            )}
            </div>
        </div>
        </div>
    )
    }