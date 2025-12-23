    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'

    export default function MarketingPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [subiendo, setSubiendo] = useState(false)
    const [siteId, setSiteId] = useState<string | null>(null)
    
    // Datos
    const [banners, setBanners] = useState<any[]>([])
    const [testimonials, setTestimonials] = useState<any[]>([])

    // Formulario Testimonio
    const [clientName, setClientName] = useState('')
    const [comment, setComment] = useState('')
    const [rating, setRating] = useState(5)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { router.push('/login'); return }

        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()

        if (site) {
            setSiteId(site.id)
            
            // Cargar Banners
            const { data: b } = await supabase.from('banners').select('*').eq('site_id', site.id).order('created_at', { ascending: false })
            if (b) setBanners(b)

            // Cargar Testimonios
            const { data: t } = await supabase.from('testimonials').select('*').eq('site_id', site.id).order('created_at', { ascending: false })
            if (t) setTestimonials(t)
        }
        } catch (error) {
        console.error(error)
        } finally {
        setLoading(false)
        }
    }

    // --- LOGICA BANNERS ---
    const handleUploadBanner = async (e: any) => {
        const file = e.target.files?.[0]
        if (!file || !siteId) return
        setSubiendo(true)
        try {
        const fileExt = file.name.split('.').pop()
        const fileName = `banner-${Date.now()}.${fileExt}`
        const { error: upError } = await supabase.storage.from('fotos-productos').upload(fileName, file)
        if (upError) throw upError
        const { data: urlData } = supabase.storage.from('fotos-productos').getPublicUrl(fileName)

        await supabase.from('banners').insert([{ site_id: siteId, image_url: urlData.publicUrl }])
        alert('Banner subido 🚀')
        fetchData()
        } catch (error: any) { alert(error.message) } finally { setSubiendo(false) }
    }

    const deleteBanner = async (id: string) => {
        if (!confirm('¿Borrar banner?')) return
        await supabase.from('banners').delete().eq('id', id)
        fetchData()
    }

    // --- LOGICA TESTIMONIOS ---
    const handleCreateTestimonial = async (e: any) => {
        e.preventDefault()
        if (!siteId) return

        const { error } = await supabase.from('testimonials').insert([{
        site_id: siteId,
        client_name: clientName,
        comment: comment,
        rating: rating
        }])

        if (error) alert('Error al crear testimonio')
        else {
        setClientName('')
        setComment('')
        setRating(5)
        fetchData()
        }
    }

    const deleteTestimonial = async (id: string) => {
        if (!confirm('¿Borrar testimonio?')) return
        await supabase.from('testimonials').delete().eq('id', id)
        fetchData()
    }

    if (loading) return <div className="p-8">Cargando marketing...</div>

    return (
        <div className="max-w-5xl mx-auto space-y-12">
        <h1 className="text-3xl font-bold text-slate-900">📢 Suite de Marketing</h1>

        {/* SECCION 1: BANNERS */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">🖼️ Portada (Banners)</h2>
            
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-6 text-center mb-6 hover:bg-slate-100 transition cursor-pointer relative">
                <p className="text-slate-500 font-bold">{subiendo ? 'Subiendo...' : '+ Subir Nueva Imagen'}</p>
                <input type="file" accept="image/*" onChange={handleUploadBanner} disabled={subiendo} className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map((b) => (
                <div key={b.id} className="relative group rounded-lg overflow-hidden h-32 bg-black">
                <img src={b.image_url} className="w-full h-full object-cover opacity-80" />
                <button onClick={() => deleteBanner(b.id)} className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded shadow text-xs">🗑️ Borrar</button>
                </div>
            ))}
            </div>
        </section>

        {/* SECCION 2: TESTIMONIOS */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">⭐ Testimonios de Clientes</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Formulario */}
                <div className="md:col-span-1 bg-slate-50 p-4 rounded-lg h-fit">
                    <h3 className="font-bold text-sm mb-3">Nuevo Testimonio</h3>
                    <form onSubmit={handleCreateTestimonial} className="space-y-3">
                        <input className="w-full border p-2 rounded text-sm" placeholder="Nombre Cliente (Ej. Juan Perez)" value={clientName} onChange={e => setClientName(e.target.value)} required />
                        <textarea className="w-full border p-2 rounded text-sm" placeholder="Comentario (Ej. Me encantó el producto...)" rows={3} value={comment} onChange={e => setComment(e.target.value)} required />
                        <div>
                            <label className="text-xs font-bold text-slate-500">Estrellas:</label>
                            <div className="flex gap-2 mt-1">
                                {[1,2,3,4,5].map(star => (
                                    <button key={star} type="button" onClick={() => setRating(star)} className={`text-xl ${rating >= star ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded font-bold text-sm hover:bg-black">Crear Reseña</button>
                    </form>
                </div>

                {/* Lista */}
                <div className="md:col-span-2 space-y-3 max-h-96 overflow-y-auto">
                    {testimonials.length === 0 ? <p className="text-slate-400 italic text-sm">Sin testimonios aún.</p> : 
                    testimonials.map(t => (
                        <div key={t.id} className="border bg-white p-3 rounded-lg flex justify-between items-start">
                            <div>
                                <div className="text-yellow-400 text-xs mb-1">{'★'.repeat(t.rating)}</div>
                                <p className="text-sm text-slate-600 italic">"{t.comment}"</p>
                                <p className="text-xs font-bold text-slate-900 mt-2">- {t.client_name}</p>
                            </div>
                            <button onClick={() => deleteTestimonial(t.id)} className="text-red-400 hover:text-red-600 text-xs">🗑️</button>
                        </div>
                    ))
                    }
                </div>
            </div>
        </section>
        </div>
    )
    }