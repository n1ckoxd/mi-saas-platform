    'use client'
    import { useState, useEffect, use } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'
    import Link from 'next/link'

    // Definimos que la carpeta se llama [productId]
    interface Props { params: Promise<{ productId: string }> }

    export default function ProductEditor({ params }: Props) {
    const { productId } = use(params) // Usamos productId
    const router = useRouter()
    const isNew = productId === 'new'

    const [loading, setLoading] = useState(!isNew)
    const [saving, setSaving] = useState(false)
    
    // Datos Producto
    const [name, setName] = useState('')
    const [price, setPrice] = useState('')
    const [description, setDescription] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [imageUrl, setImageUrl] = useState('') // Foto Principal
    
    // --- NUEVO: Datos Galería ---
    const [galleryImages, setGalleryImages] = useState<any[]>([]) 
    const [uploading, setUploading] = useState(false)

    const [categories, setCategories] = useState<any[]>([])
    const [siteId, setSiteId] = useState('')

    useEffect(() => {
        const init = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data: site } = await supabase.from('sites').select('id').eq('user_id', user.id).single()
        if (site) {
            setSiteId(site.id)
            const { data: cats } = await supabase.from('categories').select('*').eq('site_id', site.id)
            setCategories(cats || [])
        }

        if (!isNew) {
            const { data: product } = await supabase.from('products').select('*').eq('id', productId).single()
            if (product) {
            setName(product.name)
            setPrice(product.price)
            setDescription(product.description || '')
            setCategoryId(product.category_id || '')
            setImageUrl(product.image_url || '')
            
            // --- NUEVO: Cargar Galería ---
            const { data: images } = await supabase.from('product_images').select('*').eq('product_id', productId).order('created_at')
            setGalleryImages(images || [])
            }
            setLoading(false)
        }
        }
        init()
    }, [productId, isNew])

    // --- NUEVO: Función para subir fotos (Principal o Galería) ---
    const handleUpload = async (e: any, isGallery = false) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `${siteId}/${fileName}`

        const { error: uploadError } = await supabase.storage.from('products').upload(filePath, file)

        if (uploadError) {
        alert('Error subiendo imagen')
        setUploading(false)
        return
        }

        const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(filePath)

        if (isGallery) {
        // Si es para la galería
        if (!isNew) {
            // Guardar directo si estamos editando
            const { data: newImg } = await supabase.from('product_images').insert({ product_id: productId, image_url: publicUrl }).select().single()
            setGalleryImages([...galleryImages, newImg])
        } else {
            // Guardar temporal si es nuevo (se guarda al darle "Guardar")
            setGalleryImages([...galleryImages, { image_url: publicUrl, isTemp: true }])
        }
        } else {
        // Si es la foto principal
        setImageUrl(publicUrl)
        }
        setUploading(false)
    }

    // --- NUEVO: Función para borrar fotos de galería ---
    const handleDeleteGallery = async (imgId: string, index: number) => {
        if (!isNew && imgId) {
            await supabase.from('product_images').delete().eq('id', imgId)
        }
        const newGallery = [...galleryImages]
        newGallery.splice(index, 1)
        setGalleryImages(newGallery)
    }

    const handleSave = async () => {
        if (!name || !price) return alert('Nombre y Precio son obligatorios')
        setSaving(true)

        const productData = { 
            site_id: siteId, name, price: parseFloat(price), description, category_id: categoryId || null, image_url: imageUrl 
        }

        let finalId = productId

        if (isNew) {
        const { data, error } = await supabase.from('products').insert([productData]).select().single()
        if (error) { alert('Error creando producto'); setSaving(false); return }
        finalId = data.id

        // --- NUEVO: Guardar fotos de galería pendientes ---
        if (galleryImages.length > 0) {
            const imagesToInsert = galleryImages.map(img => ({ product_id: finalId, image_url: img.image_url }))
            await supabase.from('product_images').insert(imagesToInsert)
        }

        } else {
        await supabase.from('products').update(productData).eq('id', productId)
        }

        setSaving(false)
        router.push('/dashboard/products')
        router.refresh()
    }

    if (loading) return <div className="p-10 text-center text-gray-400">Cargando producto...</div>

    return (
        <div className="max-w-4xl mx-auto pb-20">
        <div className="flex justify-between items-center mb-8">
            <Link href="/dashboard/products" className="text-slate-400 hover:text-slate-900 text-2xl bg-white p-2 rounded-full shadow-sm">←</Link>
            <h1 className="text-3xl font-extrabold text-slate-900">{isNew ? 'Nuevo Producto' : 'Editar Producto'}</h1>
            <button onClick={handleSave} disabled={saving} className="bg-slate-900 text-white px-8 py-3 rounded-full font-bold hover:scale-105 transition shadow-xl disabled:opacity-50">
                {saving ? 'Guardando...' : '💾 Guardar'}
            </button>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">
            
            {/* FOTO PRINCIPAL */}
            <div className="flex justify-center mb-6">
                <div className="relative w-40 h-40 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center overflow-hidden group hover:border-blue-400 transition">
                    {imageUrl ? (
                        <img src={imageUrl} className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-center p-2">
                            <span className="text-2xl">📷</span>
                            <p className="text-gray-400 text-xs mt-1">Foto Principal</p>
                        </div>
                    )}
                    {/* Notar: isGallery = false por defecto */}
                    <input type="file" onChange={(e) => handleUpload(e)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                    {uploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">Subiendo...</div>}
                </div>
            </div>

            {/* DATOS DEL PRODUCTO */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Nombre del Producto</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-slate-900 font-bold text-lg transition" placeholder="Ej. Zapatillas Nike" />
            </div>
            <div>
                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Precio (S/)</label>
                <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-slate-900 font-bold text-lg transition" placeholder="0.00" />
            </div>
            </div>

            <div>
                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Categoría</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full border-2 border-gray-100 p-3 rounded-xl outline-none focus:border-slate-900 bg-white transition">
                    <option value="">-- Sin Categoría --</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
            </div>

            <div>
                <label className="text-xs font-bold text-slate-500 uppercase ml-1 mb-2 block">Descripción</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} className="w-full border-2 border-gray-100 p-4 rounded-xl outline-none focus:border-slate-900 transition" placeholder="Detalles del producto..." />
            </div>

            {/* --- SECCIÓN NUEVA: GALERÍA DE IMÁGENES --- */}
            <div className="border-t border-gray-100 pt-8 mt-4">
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-xl">📸</span>
                    <label className="text-lg font-bold text-slate-900">Galería de Fotos (Adicionales)</label>
                </div>
                
                <div className="flex flex-wrap gap-4">
                    {/* Lista de fotos subidas */}
                    {galleryImages.map((img, idx) => (
                        <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-gray-200 group shadow-sm">
                            <img src={img.image_url} className="w-full h-full object-cover" />
                            <button onClick={() => handleDeleteGallery(img.id, idx)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition hover:scale-110 shadow-md">✕</button>
                        </div>
                    ))}
                    
                    {/* Botón para subir más (Notar: isGallery = true) */}
                    <div className="relative w-24 h-24 bg-blue-50 border-2 border-dashed border-blue-200 rounded-xl flex flex-col items-center justify-center text-blue-500 hover:bg-blue-100 transition cursor-pointer group">
                        <span className="text-3xl group-hover:scale-110 transition">+</span>
                        <span className="text-[10px] font-bold mt-1">Agregar</span>
                        <input type="file" onChange={(e) => handleUpload(e, true)} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                    </div>
                </div>
                <p className="text-xs text-slate-400 mt-3">Sube vistas adicionales: perfil, detalles, uso, etc.</p>
            </div>

        </div>
        </div>
    )
    }