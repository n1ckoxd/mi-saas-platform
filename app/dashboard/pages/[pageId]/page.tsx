    'use client'
    import { useState, useEffect, use } from 'react' // <--- Agregamos 'use'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'
    import Link from 'next/link'

    interface Props {
    params: Promise<{ pageId: string }>
    }

    // 1. Quitamos 'async' de aquí para que no choque con 'use client'
    export default function PageEditor({ params }: Props) {
    // 2. Usamos 'use()' para abrir la promesa de los params (Forma correcta Next.js 15)
    const { pageId } = use(params)
    
    const router = useRouter()
    const isNew = pageId === 'new'

    const [loading, setLoading] = useState(!isNew)
    const [saving, setSaving] = useState(false)
    const [siteId, setSiteId] = useState('')
    
    // Datos del formulario
    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [content, setContent] = useState('')

    useEffect(() => {
        const init = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()
        if (site) setSiteId(site.id)

        // Si estamos editando, cargamos los datos
        if (!isNew) {
            const { data: page } = await supabase.from('pages').select('*').eq('id', pageId).single()
            if (page) {
            setTitle(page.title)
            setSlug(page.slug)
            setContent(page.content || '')
            }
            setLoading(false)
        }
        }
        init()
    }, [pageId, isNew])

    // Autogenerar slug
    useEffect(() => {
        if (isNew && title) {
        const autoSlug = title.toLowerCase()
            .replace(/á/g, 'a').replace(/é/g, 'e').replace(/í/g, 'i').replace(/ó/g, 'o').replace(/ú/g, 'u').replace(/ñ/g, 'n')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        setSlug(autoSlug)
        }
    }, [title, isNew])

    const handleSave = async () => {
        if (!title.trim() || !slug.trim()) return alert('⚠️ Título y enlace obligatorios.')
        if (!content.trim()) return alert('⚠️ Escribe contenido.')
        
        setSaving(true)
        const pageData = { site_id: siteId, title, slug, content }
        let error

        if (isNew) {
        ({ error } = await supabase.from('pages').insert([pageData]))
        } else {
        ({ error } = await supabase.from('pages').update(pageData).eq('id', pageId))
        }

        setSaving(false)
        if (error) {
        if (error.code === '23505') alert('⛔ Ya existe una página con ese enlace.')
        else alert('Error al guardar.')
        } else {
        router.push('/dashboard/pages')
        router.refresh()
        }
    }

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando editor...</div>

    return (
        <div className="max-w-4xl mx-auto pb-20">
        <div className="flex justify-between items-center mb-8 sticky top-0 bg-gray-50 py-4 z-10">
            <div className="flex items-center gap-4">
            <Link href="/dashboard/pages" className="text-slate-400 hover:text-slate-900 text-2xl transition-colors bg-white p-2 rounded-full shadow-sm border border-gray-200">
                ←
            </Link>
            <div>
                <h1 className="text-3xl font-extrabold text-slate-900">{isNew ? 'Crear Página' : 'Editar Página'}</h1>
                <p className="text-sm text-slate-500">Contenido para tu tienda.</p>
            </div>
            </div>
            <button 
                onClick={handleSave} 
                disabled={saving} 
                className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition shadow-xl disabled:opacity-50 flex items-center gap-2"
            >
                {saving ? 'Guardando...' : '💾 Publicar'}
            </button>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Título</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full border-2 border-gray-100 p-4 rounded-xl outline-none focus:border-slate-900 font-bold text-xl text-slate-900" placeholder="Ej. Nosotros" />
            </div>
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Enlace (Slug)</label>
                <div className="flex items-center bg-gray-50 border-2 border-gray-100 rounded-xl px-4">
                <span className="text-slate-400 font-mono font-bold text-lg">/</span>
                <input type="text" value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, ''))} className="w-full bg-transparent p-4 outline-none font-mono text-blue-600 font-bold text-lg" placeholder="nosotros" />
                </div>
            </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Contenido</label>
                <textarea value={content} onChange={e => setContent(e.target.value)} rows={20} className="w-full border-2 border-gray-100 p-6 rounded-xl outline-none focus:border-slate-900 text-slate-800" placeholder="Escribe aquí tu historia..." />
            </div>
        </div>
        </div>
    )
    }