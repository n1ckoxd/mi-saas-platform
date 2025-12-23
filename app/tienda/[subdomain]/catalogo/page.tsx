    import { supabase } from '@/app/lib/supabaseClient'
    import { CartProvider } from '@/app/lib/CartContext'
    import CartSidebar from '../../components/CartSidebar'
    import ProductGrid from '../../components/ProductGrid'
    import StoreHeader from '../../components/StoreHeader'
    import StoreFooter from '../../components/StoreFooter'

    interface Props { params: Promise<{ subdomain: string }> }

    async function getCatalogData(subdomain: string) {
    const { data: store } = await supabase.from('sites').select('*').eq('subdomain', subdomain).single()
    if (!store) return null

    // Pedimos TODOS los productos para el catálogo
    const { data: products } = await supabase.from('products').select('*').eq('site_id', store.id).order('created_at', { ascending: false })
    const { data: allVariants } = await supabase.from('product_variants').select('*').eq('site_id', store.id)
    const { data: categories } = await supabase.from('categories').select('*').eq('site_id', store.id).order('created_at', { ascending: true })

    return { store, products, allVariants, categories }
    }

    export default async function CatalogPage({ params }: Props) {
    const { subdomain } = await params
    const data = await getCatalogData(subdomain)

    if (!data) return <div>Tienda no encontrada</div>
    const { store, products, allVariants, categories } = data

    return (
        <CartProvider>
        <div className="min-h-screen bg-gray-50 text-slate-800 font-sans flex flex-col">
            <StoreHeader store={store} subdomain={subdomain} />

            <main className="max-w-7xl mx-auto px-4 py-12 w-full flex-1">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-2">Catálogo Completo</h1>
                <p className="text-slate-500">Explora todos nuestros productos disponibles</p>
            </div>

            <ProductGrid 
            products={products} 
            categories={categories || []} 
            allVariants={allVariants || []} 
            subdomain={subdomain} // <--- ¡ESTO ES LO IMPORTANTE!
            />
            </main>

            <StoreFooter store={store} subdomain={subdomain} />
            <CartSidebar phone={store.phone}
            siteId={store.id} // <--- AGREGAR ESTO
            />
        </div>
        </CartProvider>
    )
    }