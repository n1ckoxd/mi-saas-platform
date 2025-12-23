    import { supabase } from '@/app/lib/supabaseClient'

    interface Props {
    params: Promise<{ subdomain: string }>
    }

    async function getStoreData(subdomain: string) {
    // 1. Buscamos la tienda Y su teléfono
    const { data: store, error } = await supabase
        .from('sites')  
        .select('id, name, phone') // <--- IMPORTANTE: Pedimos también el 'phone'
        .eq('subdomain', subdomain) 
        .single()

    if (error) return null

    // 2. Buscamos los productos
    const { data: products } = await supabase
        .from('products') 
        .select('*')
        .eq('site_id', store.id) 

    return { store, products }
    }

    export default async function PublicStorePage({ params }: Props) {
    const { subdomain } = await params
    const data = await getStoreData(subdomain)

    if (!data) {
        return <div className="p-10 text-center">🚫 Tienda no encontrada</div>
    }

    const { store, products } = data

    return (
        <div className="min-h-screen bg-white text-black font-sans">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="font-bold text-xl uppercase tracking-wider text-blue-900">
                {store.name}
            </div>
            {/* Si hay teléfono, mostramos botón de contacto */}
            {store.phone && (
                <a 
                href={`https://wa.me/51${store.phone}`} 
                target="_blank"
                className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium hover:bg-green-600 flex items-center gap-2"
                >
                <span>📞</span> Contáctanos
                </a>
            )}
            </div>
        </header>

        {/* Hero */}
        <div className="bg-gray-900 text-white py-16 text-center px-4">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2">{store.name}</h1>
            <p className="text-gray-400">Catálogo oficial</p>
        </div>

        {/* Grid de Productos */}
        <main className="max-w-6xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {products && products.length > 0 ? (
                products.map((product: any) => {
                // CREAMOS EL ENLACE DE WHATSAPP PARA ESTE PRODUCTO
                // Formato: https://wa.me/51999999999?text=Hola...
                const mensaje = `Hola! Me interesa el producto: ${product.name} - Precio: S/ ${product.price}`
                const whatsappUrl = `https://wa.me/51${store.phone}?text=${encodeURIComponent(mensaje)}`

                return (
                    <div key={product.id} className="border rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300 bg-white">
                    <div className="h-48 bg-gray-100 relative group">
                        {product.image_url ? (
                        <img src={product.image_url} className="w-full h-full object-cover" />
                        ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">Sin foto</div>
                        )}
                    </div>
                    
                    <div className="p-5">
                        <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                        <p className="text-gray-500 text-sm mb-4">Disponible ahora</p>
                        
                        <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-blue-600">S/ {product.price}</span>
                        
                        {store.phone ? (
                            <a 
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition flex items-center gap-1"
                            >
                            Pedir 📱
                            </a>
                        ) : (
                            <span className="text-xs text-red-400">Sin teléfono config.</span>
                        )}
                        </div>
                    </div>
                    </div>
                )
                })
            ) : (
                <p className="col-span-3 text-center text-gray-500">
                Esta tienda aún no tiene productos.
                </p>
            )}
            </div>
        </main>

        <footer className="text-center py-8 text-gray-400 text-sm">
            Tienda creada con <b>MiSaaS</b>
        </footer>
        </div>
    )
    }