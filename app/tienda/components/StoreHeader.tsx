    'use client'
    import Link from 'next/link'
    import { useState } from 'react'
    import { useCart } from '@/app/lib/CartContext'
    import { useRouter } from 'next/navigation'

    export default function StoreHeader({ store, subdomain }: any) {
    const router = useRouter()
    const [menuOpen, setMenuOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchText, setSearchText] = useState('')
    
    const { count, toggleCart } = useCart()

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (!searchText.trim()) return
        // Redirigir siempre dentro del subdominio actual
        router.push(`/tienda/${subdomain}/catalogo?q=${encodeURIComponent(searchText)}`)
        setSearchOpen(false)
        setSearchText('')
    }

    // --- MAGIA: ESTO ARREGLA TUS ENLACES AUTOMÁTICAMENTE ---
    const processLink = (href: string) => {
        // 1. Si es externo (Google, Instagram), déjalo igual
        if (href.startsWith('http')) return href
        
        // 2. Si ya tiene el prefijo de tienda, déjalo igual
        if (href.startsWith(`/tienda/${subdomain}`)) return href

        // 3. Si es interno (empieza con /), agrégale el prefijo de esta tienda
        if (href.startsWith('/')) {
            // Si es solo "/", devuelve la home de la tienda
            if (href === '/') return `/tienda/${subdomain}`
            // Si es otra cosa, pégalo (ej: /nosotros -> /tienda/sushi/nosotros)
            return `/tienda/${subdomain}${href}`
        }

        return href
    }
    // --------------------------------------------------------

    return (
        <header className="bg-white sticky top-0 z-50 font-sans shadow-sm border-b border-gray-100">
        <div className="bg-white text-slate-900 py-3 px-4 md:px-8 relative z-20"> 
            <div className="max-w-7xl mx-auto flex items-center justify-between h-16 md:h-20">
                <div className="hidden md:block w-1/3"></div>

                <div className="flex justify-center w-full md:w-1/3">
                    <Link href={`/tienda/${subdomain}`} className="transform hover:scale-105 transition">
                        {store.logo_url ? (
                            <img src={store.logo_url} className="h-12 md:h-16 object-contain" alt={store.name} />
                        ) : (
                            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">{store.name}</h1>
                        )}
                    </Link>
                </div>

                <div className="flex items-center justify-end gap-5 w-full md:w-1/3">
                    <button onClick={() => setSearchOpen(!searchOpen)} className="hidden md:flex items-center gap-2 hover:text-blue-600 transition group">
                        <svg className="w-6 h-6 text-slate-600 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        <span className="font-bold text-sm text-slate-600 group-hover:text-blue-600">Buscar</span>
                    </button>

                    <button onClick={toggleCart} className="relative group p-2 hover:bg-gray-50 rounded-full transition">
                        <svg className="w-7 h-7 text-slate-800 group-hover:text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        {count > 0 && (
                            <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">{count}</span>
                        )}
                    </button>

                    <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2">
                        <svg className="w-7 h-7 text-slate-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                    </button>
                </div>
            </div>
        </div>

        {searchOpen && (
            <div className="absolute inset-x-0 top-full bg-white p-4 shadow-xl border-t border-gray-100 animate-in slide-in-from-top-2 z-10">
                <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
                    <input type="text" autoFocus placeholder="¿Qué buscas hoy?" className="w-full border-2 border-gray-200 rounded-full py-2 pl-5 pr-12 text-slate-800 outline-none focus:border-black transition" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                    <button type="submit" className="absolute right-2 top-1.5 bg-black text-white p-1.5 rounded-full">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </button>
                </form>
            </div>
        )}

        <div className="border-t border-gray-100 bg-white hidden md:block">
            <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between">
                <nav className="flex gap-8 text-sm font-bold text-slate-600 uppercase tracking-wide">
                    {store.header_links && store.header_links.length > 0 ? (
                        store.header_links.map((link: any, index: number) => (
                            <Link key={index} href={processLink(link.href)} className="hover:text-black hover:underline underline-offset-4 transition">
                                {link.label}
                            </Link>
                        ))
                    ) : (
                        <>
                            <Link href={`/tienda/${subdomain}`} className="hover:text-black transition">Inicio</Link>
                            <Link href={`/tienda/${subdomain}/catalogo`} className="hover:text-black transition">Catálogo</Link>
                        </>
                    )}
                </nav>
                <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400 text-sm">★★★★★</div>
                    <span className="text-xs font-bold text-slate-700">4.9/5</span>
                </div>
            </div>
        </div>

        {menuOpen && (
            <div className="md:hidden bg-white border-t p-4 absolute w-full shadow-xl h-screen z-30">
                <form onSubmit={handleSearch} className="mb-6 relative">
                    <input type="text" placeholder="Buscar..." className="w-full bg-gray-100 border-none p-3 rounded-lg pl-10 text-slate-900" value={searchText} onChange={(e) => setSearchText(e.target.value)}/>
                    <svg className="w-5 h-5 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </form>
                <div className="space-y-4 text-lg font-medium text-slate-800">
                    {store.header_links && store.header_links.length > 0 ? (
                        store.header_links.map((link: any, index: number) => (
                            <Link key={index} href={processLink(link.href)} className="block border-b pb-2" onClick={() => setMenuOpen(false)}>
                                {link.label}
                            </Link>
                        ))
                    ) : (
                        <>
                            <Link href={`/tienda/${subdomain}`} className="block border-b pb-2" onClick={() => setMenuOpen(false)}>Inicio</Link>
                            <Link href={`/tienda/${subdomain}/catalogo`} className="block border-b pb-2" onClick={() => setMenuOpen(false)}>Catálogo</Link>
                        </>
                    )}
                </div>
            </div>
        )}
        </header>
    )
    }