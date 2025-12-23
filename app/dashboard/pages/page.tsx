    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import Link from 'next/link'

    export default function PagesListPage() {
    const [pages, setPages] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()
        if (site) {
        const { data } = await supabase.from('pages').select('*').eq('site_id', site.id).order('created_at', { ascending: false })
        if (data) setPages(data)
        }
        setLoading(false)
    }

    const deletePage = async (id: string) => {
        if (!confirm('¿Estás seguro de borrar esta página? Es irreversible.')) return
        await supabase.from('pages').delete().eq('id', id)
        setPages(pages.filter(p => p.id !== id))
    }

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando tus páginas...</div>

    return (
        <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <div>
            <h1 className="text-3xl font-extrabold text-slate-900">📄 Páginas Personalizadas</h1>
            <p className="text-slate-500">Crea contenido como "Quiénes Somos", "Términos", etc.</p>
            </div>
            {/* Botón para crear nueva página */}
            <Link href="/dashboard/pages/new" className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold hover:bg-black transition shadow-lg flex items-center gap-2">
            <span className="text-xl">+</span> Crear Nueva Página
            </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {pages.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
                <div className="text-5xl mb-4">📝</div>
                <h3 className="font-bold text-lg text-slate-700">No tienes páginas creadas</h3>
                <p>Empieza a contar la historia de tu marca.</p>
            </div>
            ) : (
            <div className="divide-y divide-gray-100">
                {pages.map((page) => (
                <div key={page.id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition group">
                    <div>
                    <h3 className="font-bold text-slate-800 text-xl mb-1">{page.title}</h3>
                    <div className="flex items-center gap-2">
                        <code className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md font-mono border border-blue-100">/{page.slug}</code>
                        <span className="text-xs text-slate-400">• Creado el {new Date(page.created_at).toLocaleDateString()}</span>
                    </div>
                    </div>
                    <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/dashboard/pages/${page.id}`} className="text-slate-600 hover:text-blue-600 font-bold text-sm bg-white border border-gray-200 px-4 py-2 rounded-lg hover:border-blue-300 transition">
                        ✏️ Editar
                    </Link>
                    <button onClick={() => deletePage(page.id)} className="text-red-400 hover:text-red-600 font-bold text-sm p-2 hover:bg-red-50 rounded-full transition">
                        🗑️
                    </button>
                    </div>
                </div>
                ))}
            </div>
            )}
        </div>
        </div>
    )
    }