    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'

    export default function SettingsPage() {
    const router = useRouter()
    const [cargando, setCargando] = useState(true)
    const [guardando, setGuardando] = useState(false)
    
    // Datos Generales
    const [siteId, setSiteId] = useState('')
    const [nombre, setNombre] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [telefono, setTelefono] = useState('')
    const [moneda, setMoneda] = useState('S/') // Por si quieres cambiar a $ en el futuro
    
    // REDES SOCIALES (¡Ahora con TikTok!)
    const [facebook, setFacebook] = useState('')
    const [instagram, setInstagram] = useState('')
    const [tiktok, setTikTok] = useState('') // <--- NUEVO
    const [footerText, setFooterText] = useState('')

    // Logo
    const [logoPreview, setLogoPreview] = useState('') 
    const [archivoLogo, setArchivoLogo] = useState<File | null>(null)

    useEffect(() => {
        cargarDatos()
    }, [])

    const cargarDatos = async () => {
        try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return router.push('/login')

        const { data: site } = await supabase
            .from('sites')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (site) {
            setSiteId(site.id)
            setNombre(site.name)
            setDescripcion(site.description || '')
            setTelefono(site.phone || '')
            setLogoPreview(site.logo_url || '')
            
            // Redes
            setFacebook(site.facebook_url || '')
            setInstagram(site.instagram_url || '')
            setTikTok(site.tiktok_url || '') // <--- Cargar TikTok
            setFooterText(site.footer_text || '')
        }
        } catch (error) {
        console.error(error)
        } finally {
        setCargando(false)
        }
    }

    const manejarCambioImagen = (e: any) => {
        const file = e.target.files?.[0]
        if (file) {
        setArchivoLogo(file)
        setLogoPreview(URL.createObjectURL(file))
        }
    }

    const guardarCambios = async (e: any) => {
        e.preventDefault()
        setGuardando(true)

        try {
        let urlFinalLogo = logoPreview

        if (archivoLogo) {
            const fileExt = archivoLogo.name.split('.').pop()
            const fileName = `logo-${siteId}-${Date.now()}.${fileExt}`
            const { error: upError } = await supabase.storage.from('fotos-productos').upload(fileName, archivoLogo, { upsert: true })
            if (upError) throw upError
            const { data } = supabase.storage.from('fotos-productos').getPublicUrl(fileName)
            urlFinalLogo = data.publicUrl
        }

        const { error } = await supabase
            .from('sites')
            .update({
            name: nombre,
            description: descripcion,
            phone: telefono,
            logo_url: urlFinalLogo,
            facebook_url: facebook,
            instagram_url: instagram,
            tiktok_url: tiktok, // <--- Guardar TikTok
            footer_text: footerText
            })
            .eq('id', siteId)

        if (error) throw error
        alert('¡Datos guardados con éxito! ✅')

        } catch (error: any) {
        alert('Error: ' + error.message)
        } finally {
        setGuardando(false)
        }
    }

    if (cargando) return <div className="p-10 text-center font-bold text-gray-400">Cargando panel...</div>

    return (
        <div className="max-w-4xl mx-auto pb-12">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">⚙️ Configuración General</h1>
        <p className="text-slate-500 mb-8">Personaliza la identidad y enlaces de tu tienda.</p>

        <form onSubmit={guardarCambios} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* COLUMNA IZQUIERDA: Identidad */}
            <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">Identidad Visual</h3>
                
                <div className="flex flex-col items-center mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-50 shadow-inner mb-4 relative bg-gray-50 group">
                    {logoPreview ? (
                    <img src={logoPreview} className="w-full h-full object-cover" />
                    ) : (
                    <div className="flex items-center justify-center h-full text-gray-300 text-4xl">📷</div>
                    )}
                    {/* Overlay al pasar mouse */}
                    <div className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center text-white text-xs font-bold pointer-events-none">
                        Cambiar
                    </div>
                </div>
                <input type="file" accept="image/*" onChange={manejarCambioImagen} className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                </div>

                <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Nombre de la Tienda</label>
                    <input type="text" className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700" value={nombre} onChange={e => setNombre(e.target.value)} />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Slogan / Descripción</label>
                    <textarea rows={2} className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Ej. Moda urbana para todos..." />
                </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">Legal (Footer)</h3>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Texto de Pie de Página</label>
                <textarea rows={3} className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" value={footerText} onChange={e => setFooterText(e.target.value)} placeholder="© 2024 Mi Empresa SAC. RUC: 20..." />
            </div>
            </div>

            {/* COLUMNA DERECHA: Conexiones */}
            <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">Contacto Directo</h3>
                <div>
                    <label className="block text-xs font-bold uppercase text-green-600 mb-1">WhatsApp (Pedidos)</label>
                    <div className="flex">
                        <span className="bg-green-50 text-green-700 border border-r-0 border-green-200 rounded-l-lg px-3 py-3 font-bold">+51</span>
                        <input type="text" className="w-full border border-green-200 p-3 rounded-r-lg focus:ring-2 focus:ring-green-500 outline-none font-mono" value={telefono} onChange={e => setTelefono(e.target.value)} placeholder="999 888 777" />
                    </div>
                    <p className="text-xs text-slate-400 mt-2">A este número llegarán los mensajes de compra.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">Redes Sociales</h3>
                <div className="space-y-4">
                    {/* TikTok */}
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-lg">🎵</span>
                        <input type="text" className="w-full border p-3 pl-10 rounded-lg outline-none focus:border-black transition" value={tiktok} onChange={e => setTikTok(e.target.value)} placeholder="Link de TikTok" />
                    </div>
                    {/* Instagram */}
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-lg">📸</span>
                        <input type="text" className="w-full border p-3 pl-10 rounded-lg outline-none focus:border-pink-500 transition" value={instagram} onChange={e => setInstagram(e.target.value)} placeholder="Link de Instagram" />
                    </div>
                    {/* Facebook */}
                    <div className="relative">
                        <span className="absolute left-3 top-3 text-lg">📘</span>
                        <input type="text" className="w-full border p-3 pl-10 rounded-lg outline-none focus:border-blue-600 transition" value={facebook} onChange={e => setFacebook(e.target.value)} placeholder="Link de Facebook" />
                    </div>
                </div>
            </div>

            <button type="submit" disabled={guardando} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-black shadow-xl transition-transform hover:-translate-y-1">
                {guardando ? 'Guardando...' : '💾 Guardar Cambios'}
            </button>
            </div>

        </form>
        </div>
    )
    }