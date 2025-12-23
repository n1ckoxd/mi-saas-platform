    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'

    export default function ProductDashboard() {
    const router = useRouter()
    
    // Datos generales
    const [products, setProducts] = useState<any[]>([])
    const [siteId, setSiteId] = useState<string | null>(null)
    const [storeName, setStoreName] = useState('')
    
    // Estados de carga
    const [cargando, setCargando] = useState(true)
    const [subiendo, setSubiendo] = useState(false)
    
    // Formulario
    const [nombre, setNombre] = useState('')
    const [precio, setPrecio] = useState('')
    const [archivo, setArchivo] = useState<File | null>(null)
    
    // ESTADO NUEVO: Para saber si estamos editando (guardamos el ID del producto a editar)
    const [editingId, setEditingId] = useState<string | null>(null)

    // 1. Cargar Usuario y Tienda
    useEffect(() => {
        const checkUserAndStore = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) { router.push('/login'); return }

            const { data: site } = await supabase
            .from('sites')
            .select('id, name')
            .eq('user_id', user.id)
            .single()

            if (site) {
            setSiteId(site.id)
            setStoreName(site.name)
            fetchProducts(site.id)
            }
        } catch (error) {
            console.error("Error:", error)
        } finally {
            setCargando(false)
        }
        }
        checkUserAndStore()
    }, [])

    // 2. Cargar Productos
    const fetchProducts = async (idTienda: string) => {
        const { data } = await supabase
        .from('products')
        .select('*')
        .eq('site_id', idTienda)
        .order('created_at', { ascending: false }) // Los nuevos primero
        if (data) setProducts(data)
    }

    // 3. FUNCIÓN MAESTRA: Crear O Editar
    const manejarGuardado = async (e: any) => {
        e.preventDefault()
        if (!siteId) return

        setSubiendo(true)
        try {
        let imageUrl = null

        // A. Si subieron foto nueva, la procesamos
        if (archivo) {
            const fileExt = archivo.name.split('.').pop()
            const fileName = `${Date.now()}.${fileExt}`
            const { error: uploadError } = await supabase.storage
            .from('fotos-productos').upload(fileName, archivo)
            
            if (uploadError) throw uploadError
            
            const { data: publicUrlData } = supabase.storage
            .from('fotos-productos').getPublicUrl(fileName)
            imageUrl = publicUrlData.publicUrl
        }

        // B. Decidimos si es UPDATE (Editar) o INSERT (Crear)
        if (editingId) {
            // --- MODO EDICIÓN ---
            const updates: any = {
            name: nombre,
            price: parseFloat(precio),
            }
            // Solo actualizamos la foto si subieron una nueva
            if (imageUrl) updates.image_url = imageUrl

            const { error } = await supabase
            .from('products')
            .update(updates)
            .eq('id', editingId) // ¡Importante! Solo este ID

            if (error) throw error
            alert('Producto actualizado correctamente ✨')

        } else {
            // --- MODO CREACIÓN ---
            const { error } = await supabase
            .from('products')
            .insert([{
                name: nombre,
                price: parseFloat(precio),
                image_url: imageUrl,
                site_id: siteId
            }])

            if (error) throw error
            alert('Producto creado correctamente 🚀')
        }
        
        // Limpiar todo
        cancelarEdicion()
        fetchProducts(siteId)

        } catch (error: any) {
        alert('Error: ' + error.message)
        } finally {
        setSubiendo(false)
        }
    }

    // 4. Función Borrar
    const borrarProducto = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar este producto?')) return

        const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)

        if (error) alert('Error al borrar')
        else fetchProducts(siteId!)
    }

    // 5. Preparar formulario para Editar
    const cargarParaEditar = (product: any) => {
        setEditingId(product.id)
        setNombre(product.name)
        setPrecio(product.price)
        setArchivo(null) // Reseteamos el archivo
        // Scroll suave hacia arriba para ver el formulario
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const cancelarEdicion = () => {
        setEditingId(null)
        setNombre('')
        setPrecio('')
        setArchivo(null)
    }

    const cerrarSesion = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    if (cargando) return <div className="p-10 text-center">Cargando panel...</div>

    return (
        <div className="flex min-h-screen bg-gray-100 font-sans text-black">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r p-6 hidden md:block">
            <h2 className="text-xl font-bold text-blue-600 mb-8">Panel Admin</h2>
            <div className="mb-6 px-3 py-2 bg-blue-50 rounded text-sm text-blue-800 font-medium border border-blue-200">
            Tienda: {storeName}
            </div>
            <nav className="space-y-4">
            <a className="block text-blue-600 font-bold">📦 Mis Productos</a>
            <button onClick={cerrarSesion} className="block w-full text-left text-red-500 hover:text-red-700 mt-10">
                🚪 Cerrar Sesión
            </button>
            </nav>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">
            <h1 className="text-3xl font-bold mb-6">
            {editingId ? '✏️ Editando Producto' : '➕ Nuevo Producto'}
            </h1>

            {/* Formulario Inteligente */}
            <div className={`p-6 rounded-lg shadow-md mb-8 transition-colors ${editingId ? 'bg-yellow-50 border border-yellow-200' : 'bg-white'}`}>
            <form onSubmit={manejarGuardado} className="flex flex-col gap-4 max-w-lg">
                
                <input
                type="text"
                placeholder="Nombre del producto"
                className="border p-3 rounded"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                />
                
                <input
                type="number"
                placeholder="Precio (S/.)"
                className="border p-3 rounded"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                required
                />

                <div className="border-2 border-dashed border-gray-300 p-4 rounded text-center cursor-pointer hover:bg-gray-50 bg-white">
                    <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => setArchivo(e.target.files ? e.target.files[0] : null)}
                        className="w-full"
                    />
                    <p className="text-sm text-gray-400 mt-2">
                        {archivo ? `Archivo seleccionado: ${archivo.name}` : (editingId ? 'Sube foto solo si quieres cambiarla' : 'Sube una foto')}
                    </p>
                </div>

                <div className="flex gap-2">
                <button 
                    type="submit" 
                    className={`flex-1 text-white font-bold p-3 rounded transition ${editingId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                    disabled={subiendo}
                >
                    {subiendo ? 'Guardando...' : (editingId ? 'Actualizar Producto' : 'Crear Producto')}
                </button>

                {editingId && (
                    <button 
                    type="button"
                    onClick={cancelarEdicion}
                    className="bg-gray-500 text-white px-4 rounded hover:bg-gray-600"
                    >
                    Cancelar
                    </button>
                )}
                </div>
            </form>
            </div>

            {/* Tabla de Productos con Acciones */}
            <h2 className="text-2xl font-bold mb-4">Inventario ({products.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
                <div key={product.id} className="bg-white p-4 rounded shadow border flex gap-4">
                {/* Foto pequeña */}
                <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                    {product.image_url ? (
                    <img src={product.image_url} className="w-full h-full object-cover" />
                    ) : (
                    <span className="flex items-center justify-center h-full text-xs text-gray-400">Sin foto</span>
                    )}
                </div>

                {/* Info y Botones */}
                <div className="flex-1 flex flex-col justify-between">
                    <div>
                    <p className="font-bold text-gray-800 truncate">{product.name}</p>
                    <p className="text-green-600 font-bold">S/ {product.price}</p>
                    </div>
                    
                    <div className="flex gap-2 mt-2">
                    <button 
                        onClick={() => cargarParaEditar(product)}
                        className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded hover:bg-yellow-200 font-medium"
                    >
                        ✏️ Editar
                    </button>
                    <button 
                        onClick={() => borrarProducto(product.id)}
                        className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded hover:bg-red-200 font-medium"
                    >
                        🗑️ Borrar
                    </button>
                    </div>
                </div>
                </div>
            ))}
            </div>
        </main>
        </div>
    )
    }