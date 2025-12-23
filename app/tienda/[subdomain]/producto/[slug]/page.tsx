    import { supabase } from '@/app/lib/supabaseClient'
    import { CartProvider } from '@/app/lib/CartContext'
    import CartSidebar from '../../../components/CartSidebar' // Ojo a la ruta relativa
    import StoreHeader from '../../../components/StoreHeader'
    import StoreFooter from '../../../components/StoreFooter'
    import ProductDetailView from '../../../components/ProductDetailView'
    import ProductCard from '../../../components/ProductCard'

    interface Props {
    params: Promise<{ subdomain: string; slug: string }>
    }

    // Función para obtener los datos del producto y sus amigos
    async function getProductData(subdomain: string, slug: string) {
    // 1. Obtener tienda
    const { data: store } = await supabase.from('sites').select('*').eq('subdomain', subdomain).single()
    if (!store) return null

    // 2. Obtener producto por SLUG
    let { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('site_id', store.id)
        .eq('slug', slug)
        .single()
    
    // FALLBACK: Si no encuentra por slug, intenta por ID (por si acaso usas enlaces viejos)
    if (!product) {
        const { data: prodById } = await supabase.from('products').select('*').eq('site_id', store.id).eq('id', slug).single()
        product = prodById
    }

    if (!product) return { store, product: null }

    // 3. Obtener variantes de ESTE producto
    const { data: variants } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', product.id)

    // 4. Obtener productos SIMILARES (Misma categoría, pero no el mismo producto)
    // Limitamos a 4 para que se vea bonito
    let query = supabase.from('products').select('*').eq('site_id', store.id).neq('id', product.id).limit(4)
    
    if (product.category_id) {
        query = query.eq('category_id', product.category_id)
    }
    
    const { data: related } = await query
    
    // Necesitamos las variantes de los relacionados para que las tarjetas funcionen bien
    const { data: allVariants } = await supabase.from('product_variants').select('*').eq('site_id', store.id)

    return { store, product, variants, related, allVariants }
    }

    export default async function ProductPage({ params }: Props) {
    const { subdomain, slug } = await params
    const data = await getProductData(subdomain, slug)

    if (!data || !data.product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <h1 className="text-4xl font-bold text-slate-800 mb-4">Producto no encontrado 😢</h1>
                <a href={`/tienda/${subdomain}`} className="text-blue-600 underline">Volver al inicio</a>
            </div>
        )
    }

    const { store, product, variants, related, allVariants } = data

    return (
        <CartProvider>
        <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col">
            <StoreHeader store={store} subdomain={subdomain} />

            <main className="max-w-7xl mx-auto px-4 py-12 w-full flex-1">
                
                {/* MIGA DE PAN (Breadcrumb) */}
                <div className="text-sm text-slate-400 mb-8">
                    <a href={`/tienda/${subdomain}`} className="hover:text-black">Inicio</a>
                    <span className="mx-2">/</span>
                    <a href={`/tienda/${subdomain}/catalogo`} className="hover:text-black">Catálogo</a>
                    <span className="mx-2">/</span>
                    <span className="text-slate-800 font-bold">{product.name}</span>
                </div>

                {/* VISTA DETALLADA */}
                <ProductDetailView product={product} variants={variants || []} />

                {/* SECCIÓN PRODUCTOS SIMILARES */}
                {related && related.length > 0 && (
                    <div className="mt-24 border-t border-gray-100 pt-16">
                        <h2 className="text-2xl font-extrabold text-slate-900 mb-8">También te podría gustar</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {related.map((rel: any) => (
                                <ProductCard 
                                    key={rel.id}
                                    product={rel}
                                    // Pasamos las variantes específicas de este producto relacionado
                                    variants={allVariants?.filter((v:any) => v.product_id === rel.id) || []}
                                />
                            ))}
                        </div>
                    </div>
                )}

            </main>

            <StoreFooter store={store} subdomain={subdomain} />
            <CartSidebar phone={store.phone}
            siteId={store.id} // <--- AGREGAR ESTO
            /> 
        </div>
        </CartProvider>
    )
    }