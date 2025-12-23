    import { supabase } from '@/app/lib/supabaseClient'
    import Link from 'next/link'
    import HeroSlider from '../components/HeroSlider'
    import ProductCard from '../components/ProductCard'
    import TestimonialsSection from '../components/TestimonialsSection'
    import StoreHeader from '../components/StoreHeader'
    import StoreFooter from '../components/StoreFooter'
    import { CartProvider } from '@/app/lib/CartContext'
    import CartSidebar from '../components/CartSidebar'

    interface Props { params: Promise<{ subdomain: string }> }

    async function getHomeData(subdomain: string) {
    const { data: store } = await supabase.from('sites').select('*').eq('subdomain', subdomain).single()
    if (!store) return null

    // LIMITAMOS A 8 PRODUCTOS (Para que la Home cargue rápido y se vea exclusiva)
    const { data: products } = await supabase.from('products').select('*').eq('site_id', store.id).order('created_at', { ascending: false }).limit(8)
    
    const { data: allVariants } = await supabase.from('product_variants').select('*').eq('site_id', store.id)
    const { data: banners } = await supabase.from('banners').select('*').eq('site_id', store.id).order('created_at', { ascending: false })
    const { data: testimonials } = await supabase.from('testimonials').select('*').eq('site_id', store.id).order('created_at', { ascending: false })

    return { store, products, allVariants, banners, testimonials }
    }

    export default async function PublicStorePage({ params }: Props) {
    const { subdomain } = await params
    const data = await getHomeData(subdomain)

    if (!data) return <div>404</div>
    const { store, products, allVariants, banners, testimonials } = data

    return (
        <CartProvider>
        <div className="min-h-screen bg-white font-sans flex flex-col">
            <StoreHeader store={store} subdomain={subdomain} />
            
            {/* 1. HERO SLIDER */}
            <HeroSlider banners={banners} storeName={store.name} />

            {/* 2. PRODUCTOS DESTACADOS (Solo los nuevos) */}
            <section className="max-w-7xl mx-auto px-4 py-16 w-full">
            <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-extrabold text-slate-900">Recién Llegados 🔥</h2>
                <Link href={`/tienda/${subdomain}/catalogo`} className="text-blue-600 font-bold hover:underline hidden md:block">
                Ver todo ➝
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products && products.map((product: any) => (
                <ProductCard 
                    key={product.id} 
                    product={product} 
                    variants={allVariants?.filter((v: any) => v.product_id === product.id) || []}
                    subdomain={subdomain} // <--- Agrega esto
                />
                ))}
            </div>

            {/* Botón Móvil "Ver Todo" */}
            <div className="mt-10 text-center">
                <Link 
                href={`/tienda/${subdomain}/catalogo`}
                className="inline-block bg-slate-900 text-white px-8 py-4 rounded-full font-bold shadow-xl hover:scale-105 transition transform"
                >
                Explorar Catálogo Completo 🛍️
                </Link>
            </div>
            </section>

            {/* 3. TESTIMONIOS */}
            <TestimonialsSection testimonials={testimonials || []} />

            <StoreFooter store={store} subdomain={subdomain} />
            <CartSidebar phone={store.phone}
            siteId={store.id} 
            />
            </div>
        </CartProvider>
    )
    }