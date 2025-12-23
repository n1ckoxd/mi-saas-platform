    'use client'
    import { useState, useEffect } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'

    export default function ProductDashboard() {
    const router = useRouter()
    
    const cerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push('/') // Lo mandamos a la portada
    }
    
    // Estados para datos
    const [products, setProducts] = useState<any[]>([])
    const [siteId, setSiteId] = useState<string | null>(null) // Aquí guardaremos el ID dinámico
    const [storeName, setStoreName] = useState('') // Para mostrar el nombre de la tienda

    // Estados del formulario
    const [cargando, setCargando] = useState(true) // Empieza cargando mientras buscamos al usuario
    const [subiendo, setSubiendo] = useState(false)
    
    const [nombre, setNombre] = useState('')
    const [precio, setPrecio] = useState('')
    const [archivo, setArchivo] = useState<File | null>(null)

    // 1. EFECTO INICIAL: Detectar quién es el usuario y cuál es su tienda
    useEffect(() => {
        const checkUserAndStore = async () => {
        try {
            // A. Obtenemos el usuario logueado actualmente
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
            // Si no hay usuario, lo mandamos a registrarse
            router.push('/register')
            return
            }

            // B. Buscamos la tienda que pertenece a este usuario (user_id)
            const { data: site, error } = await supabase
            .from('sites')
            .select('id, name')
            .eq('user_id', user.id)
            .single()

            if (error || !site) {
            alert("No encontramos tu tienda. Contacta soporte.")
            return
            }

            // C. ¡ÉXITO! Guardamos el ID de SU tienda
            setSiteId(site.id)
            setStoreName(site.name)
            
            // D. Cargamos SUS productos
            fetchProducts(site.id)

        } catch (error) {
            console.error("Error cargando dashboard:", error)
        } finally {
            setCargando(false)
        }
        }

        checkUserAndStore()
    }, [])

    // Función para cargar productos (recibe el id de la tienda)
    const fetchProducts = async (idTienda: string) => {
        const { data } = await supabase
        .from('products')
        .select('*')
        .eq('site_id', idTienda) // Usamos el ID dinámico
        
        if (data) setProducts(data)
    }

    // Función para crear producto
    const crearProducto = async (e: any) => {
        e.preventDefault()
        if (!siteId) return alert("Error: No hay tienda identificada")

        setSubiendo(true)

        try {
        let imageUrl = null

        if (archivo) {
            const fileExt = archivo.name.split('.').pop()
            const fileName = `${Date.now()}.${fileExt}`
            
            const { error: uploadError } = await supabase
            .storage
            .from('fotos-productos')
            .upload(fileName, archivo)

            if (uploadError) throw uploadError

            const { data: publicUrlData } = supabase
            .storage
            .from('fotos-productos')
            .getPublicUrl(fileName)

            imageUrl = publicUrlData.publicUrl
        }

        const { error } = await supabase
            .from('products')
            .insert([
            {
                name: nombre,
                price: parseFloat(precio),
                image_url: imageUrl,
                site_id: siteId // <--- AQUI USAMOS EL ID DE LA TIENDA DETECTADA
            }
            ])

        if (error) throw error
        
        setNombre('')
        setPrecio('')
        setArchivo(null)
        fetchProducts(siteId) 
        alert('¡Producto guardado!')

        } catch (error: any) {
        alert('Error: ' + error.message)
        } finally {
        setSubiendo(false)
        }
    }

    if (cargando) {
        return <div className="h-screen flex items-center justify-center text-black">Cargando tu tienda... ⏳</div>
    }

    return (
        <div className="flex h-screen bg-gray-100 font-sans text-black">
        <aside className="w-64 bg-white border-r p-6 hidden md:block">
            <h2 className="text-xl font-bold text-blue-600 mb-8">Panel de Control</h2>
            <div className="mb-6 px-3 py-2 bg-blue-50 rounded text-sm text-blue-800 font-medium border border-blue-200">
            Tienda: {storeName}
            </div>
            <nav className="space-y-4">
            <a className="block text-blue-600 font-bold cursor-pointer">📦 Mis Productos</a>
            {/* NUEVO BOTÓN DE SALIR */}
            <button 
                onClick={cerrarSesion}
                className="block w-full text-left text-red-500 font-medium hover:text-red-700 mt-10"
            >
                🚪 Cerrar Sesión
            </button>
            </nav>
        </aside>

        <main className="flex-1 p-8 overflow-y-auto">
            <h1 className="text-3xl font-bold mb-6">Gestionar: {storeName}</h1>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h3 className="text-lg font-bold mb-4">Subir Nuevo Producto</h3>
            <form onSubmit={crearProducto} className="flex flex-col gap-4 max-w-lg">
                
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

                <div className="border-2 border-dashed border-gray-300 p-4 rounded text-center cursor-pointer hover:bg-gray-50">
                    <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => setArchivo(e.target.files ? e.target.files[0] : null)}
                        className="w-full"
                    />
                    <p className="text-sm text-gray-400 mt-2">
                        {archivo ? `Archivo: ${archivo.name}` : 'Sube una foto desde tu PC'}
                    </p>
                </div>

                <button 
                type="submit" 
                className="bg-blue-600 text-white font-bold p-3 rounded hover:bg-blue-700 transition"
                disabled={subiendo}
                >
                {subiendo ? 'Subiendo...' : 'Guardar Producto'}
                </button>
            </form>
            </div>

            {/* Tabla de Productos */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.length > 0 ? products.map((product) => (
                <div key={product.id} className="bg-white p-4 rounded shadow border group">
                <div className="h-32 bg-gray-100 mb-2 rounded overflow-hidden relative">
                    {product.image_url ? (
                    <img src={product.image_url} className="w-full h-full object-cover" />
                    ) : (
                    <span className="flex items-center justify-center h-full text-gray-400">Sin foto</span>
                    )}
                </div>
                <p className="font-bold truncate">{product.name}</p>
                <p className="text-green-600">S/ {product.price}</p>
                </div>
            )) : (
                <p className="text-gray-500 col-span-4 text-center py-10">
                    Tu tienda "{storeName}" está vacía. ¡Agrega tu primer producto arriba! ☝️
                </p>
            )}
            </div>
        </main>
        </div>
    )
    }