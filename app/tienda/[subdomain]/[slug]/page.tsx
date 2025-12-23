    import { supabase } from '@/app/lib/supabaseClient'
    import { CartProvider } from '@/app/lib/CartContext'
    import CartSidebar from '../../components/CartSidebar'
    import StoreHeader from '../../components/StoreHeader'
    import StoreFooter from '../../components/StoreFooter'
    import Link from 'next/link'

    interface Props {
    params: Promise<{ subdomain: string; slug: string }>
    }

    async function getPageData(subdomain: string, slug: string) {
    // 1. Buscamos la tienda
    const { data: store } = await supabase.from('sites').select('*').eq('subdomain', subdomain).single()
    if (!store) return { store: null, page: null }

    // 2. Buscamos la página específica por su SLUG
    const { data: page } = await supabase
        .from('pages')
        .select('*')
        .eq('site_id', store.id)
        .eq('slug', slug)
        .single()

    return { store, page }
    }

    export default async function CustomPageViewer({ params }: Props) {
    const { subdomain, slug } = await params
    const { store, page } = await getPageData(subdomain, slug)

    // Si la tienda existe pero la página no, mostramos 404 elegante
    if (store && !page) {
        return (
            <CartProvider>
                <StoreHeader store={store} subdomain={subdomain} />
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
                    <h1 className="text-6xl font-extrabold text-gray-200 mb-4">404</h1>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Página no encontrada</h2>
                    <p className="text-slate-500 mb-8">Lo sentimos, la página <b>"/{slug}"</b> no existe.</p>
                    <Link href={`/tienda/${subdomain}`} className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold hover:bg-black transition">
                        Volver al Inicio
                    </Link>
                </div>
                <StoreFooter store={store} subdomain={subdomain} />
                <CartSidebar phone={store.phone} siteId={store.id} />
            </CartProvider>
        )
    }

    // Si no hay tienda siquiera
    if (!store) return <div>Tienda no encontrada</div>

    return (
        <CartProvider>
        <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col">
            <StoreHeader store={store} subdomain={subdomain} />

            <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-16">
                {/* CABECERA DE PÁGINA */}
                <div className="text-center mb-12 border-b border-gray-100 pb-8">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
                        {page.title}
                    </h1>
                    <p className="text-slate-400 text-sm">
                        Actualizado el {new Date(page.created_at).toLocaleDateString()}
                    </p>
                </div>

                {/* CONTENIDO DE LA PÁGINA */}
                {/* whitespace-pre-wrap permite que los saltos de línea del textarea se respeten */}
                <div className="prose prose-slate max-w-none text-lg leading-relaxed text-slate-600 whitespace-pre-wrap">
                    {page.content}
                </div>
            </main>

            <StoreFooter store={store} subdomain={subdomain} />
            <CartSidebar phone={store.phone} siteId={store.id} />
        </div>
        </CartProvider>
    )
    }