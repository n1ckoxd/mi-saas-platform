    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'

    export default function DesignPage() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [siteId, setSiteId] = useState('')
    
    const [headerLinks, setHeaderLinks] = useState<any[]>([])
    const [footerLinks, setFooterLinks] = useState<any[]>([])

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data: site } = await supabase
        .from('sites')
        .select('id, header_links, footer_links')
        .eq('user_id', user.id)
        .single()

        if (site) {
        setSiteId(site.id)
        setHeaderLinks(site.header_links || [])
        setFooterLinks(site.footer_links || [])
        }
        setLoading(false)
    }

    const updateLink = (isHeader: boolean, index: number, field: string, value: string) => {
        const list = isHeader ? [...headerLinks] : [...footerLinks]
        list[index] = { ...list[index], [field]: value }
        isHeader ? setHeaderLinks(list) : setFooterLinks(list)
    }

    const addLink = (isHeader: boolean) => {
        const newLink = { label: 'Nuevo', href: '#' }
        isHeader ? setHeaderLinks([...headerLinks, newLink]) : setFooterLinks([...footerLinks, newLink])
    }

    const removeLink = (isHeader: boolean, index: number) => {
        const list = isHeader ? [...headerLinks] : [...footerLinks]
        list.splice(index, 1)
        isHeader ? setHeaderLinks(list) : setFooterLinks(list)
    }

    const handleSave = async () => {
        setSaving(true)
        const { error } = await supabase.from('sites').update({ header_links: headerLinks, footer_links: footerLinks }).eq('id', siteId)
        setSaving(false)
        if (error) alert('Error guardando menú')
        else alert('¡Menús actualizados! 🚀')
    }

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando editor...</div>

    return (
        <div className="max-w-5xl mx-auto pb-20">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-extrabold text-slate-900">🎨 Apariencia</h1>
                <p className="text-slate-500">Personaliza la navegación de tu tienda.</p>
            </div>
            <button 
                onClick={handleSave}
                disabled={saving}
                className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold hover:bg-black transition shadow-xl disabled:opacity-50 flex items-center gap-2"
            >
                {saving ? 'Guardando...' : '💾 Guardar Cambios'}
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* === EDITOR HEADER === */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                    <span className="bg-blue-100 text-blue-600 p-2 rounded-lg text-xl">🔼</span>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Menú Superior</h2>
                        <p className="text-xs text-slate-400">Botones junto al logo (Header)</p>
                    </div>
                </div>
                
                <div className="space-y-3">
                    {headerLinks.map((link, idx) => (
                        // FLEXBOX CORREGIDO: items-center y gap-3 evitan que se desborde
                        <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-gray-200 shadow-sm group hover:border-blue-300 transition">
                            <span className="text-slate-300 font-bold text-xs w-6 text-center shrink-0">{idx + 1}</span>
                            
                            {/* INPUTS: min-w-0 evita que empujen hacia afuera */}
                            <div className="flex-1 min-w-0">
                                <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Nombre</label>
                                <input 
                                    type="text" 
                                    value={link.label}
                                    onChange={(e) => updateLink(true, idx, 'label', e.target.value)}
                                    className="w-full text-sm border-b border-gray-200 p-1 outline-none focus:border-blue-500 bg-transparent text-slate-800 font-medium placeholder:text-gray-300"
                                    placeholder="Ej. Ofertas"
                                />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Enlace</label>
                                <input 
                                    type="text" 
                                    value={link.href}
                                    onChange={(e) => updateLink(true, idx, 'href', e.target.value)}
                                    className="w-full text-sm border-b border-gray-200 p-1 outline-none focus:border-blue-500 bg-transparent text-blue-600 font-mono placeholder:text-gray-300"
                                    placeholder="/url"
                                />
                            </div>

                            {/* BOTÓN X: shrink-0 evita que lo aplasten */}
                            <button onClick={() => removeLink(true, idx)} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:bg-red-50 hover:text-red-500 transition">
                                ✕
                            </button>
                        </div>
                    ))}
                </div>

                <button onClick={() => addLink(true)} className="mt-6 w-full py-3 border border-dashed border-gray-300 text-gray-500 rounded-xl hover:border-slate-900 hover:text-slate-900 transition font-bold text-sm flex items-center justify-center gap-2 bg-gray-50/50">
                    <span>+</span> Agregar Botón
                </button>
            </div>

            {/* === EDITOR FOOTER === */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                    <span className="bg-purple-100 text-purple-600 p-2 rounded-lg text-xl">🔽</span>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Menú Inferior</h2>
                        <p className="text-xs text-slate-400">Enlaces rápidos (Footer)</p>
                    </div>
                </div>
                
                <div className="space-y-3">
                    {footerLinks.map((link, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-gray-200 shadow-sm group hover:border-purple-300 transition">
                            <span className="text-slate-300 font-bold text-xs w-6 text-center shrink-0">{idx + 1}</span>
                            
                            <div className="flex-1 min-w-0">
                                <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Nombre</label>
                                <input 
                                    type="text" 
                                    value={link.label}
                                    onChange={(e) => updateLink(false, idx, 'label', e.target.value)}
                                    className="w-full text-sm border-b border-gray-200 p-1 outline-none focus:border-purple-500 bg-transparent text-slate-800 font-medium placeholder:text-gray-300"
                                />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <label className="text-[10px] uppercase font-bold text-slate-400 ml-1">Enlace</label>
                                <input 
                                    type="text" 
                                    value={link.href}
                                    onChange={(e) => updateLink(false, idx, 'href', e.target.value)}
                                    className="w-full text-sm border-b border-gray-200 p-1 outline-none focus:border-purple-500 bg-transparent text-purple-600 font-mono placeholder:text-gray-300"
                                />
                            </div>
                            
                            <button onClick={() => removeLink(false, idx)} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:bg-red-50 hover:text-red-500 transition">
                                ✕
                            </button>
                        </div>
                    ))}
                </div>

                <button onClick={() => addLink(false)} className="mt-6 w-full py-3 border border-dashed border-gray-300 text-gray-500 rounded-xl hover:border-slate-900 hover:text-slate-900 transition font-bold text-sm flex items-center justify-center gap-2 bg-gray-50/50">
                    <span>+</span> Agregar Botón
                </button>
            </div>

        </div>
        
        <div className="mt-8 p-4 rounded-xl text-slate-500 text-xs text-center border border-gray-200 bg-white">
            💡 Usa <code>/catalogo</code> para enlaces internos. Para enlaces externos usa la URL completa (ej. <code>https://instagram.com</code>).
        </div>
        </div>
    )
    }