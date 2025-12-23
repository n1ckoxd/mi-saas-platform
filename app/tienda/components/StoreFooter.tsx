'use client'
import Link from 'next/link' // Importante usar Link

// ... Icons se queda igual ...
const Icons = {
    facebook: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
    instagram: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>,
    tiktok: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93v6.16c0 2.52-1.12 4.84-2.9 6.24-1.72 1.36-4.03 2.06-6.33 1.83-1.84-.18-3.56-1.07-4.76-2.52-1.21-1.46-1.7-3.4-1.35-5.26.29-1.54 1.12-2.94 2.3-3.95 1.19-1.01 2.74-1.63 4.36-1.67V8.59c-1.13.2-2.19.79-2.97 1.65-1.02 1.13-1.35 2.72-1.01 4.23.34 1.49 1.58 2.74 3.09 3.12 1.52.37 3.16-.07 4.33-1.07 1.16-.99 1.76-2.5 1.63-4.01-.01-5.74.02-11.48.01-12.49z"/></svg>,
}

// Recibimos 'subdomain'
export default function StoreFooter({ store, subdomain }: any) {
    
    // Misma lógica mágica del Header
    const processLink = (href: string) => {
        if (href.startsWith('http')) return href
        if (href.startsWith(`/tienda/${subdomain}`)) return href
        if (href.startsWith('/')) {
            if (href === '/') return `/tienda/${subdomain}`
            return `/tienda/${subdomain}${href}`
        }
        return href
    }

    return (
        <footer className="bg-white border-t border-gray-200 pt-16 pb-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
                    
                    {/* COLUMNA 1 */}
                    <div>
                        <h3 className="font-extrabold text-xl mb-4">{store.name}</h3>
                        <p className="text-slate-500 mb-6 text-sm">{store.description}</p>
                        <div className="flex gap-4">
                            {store.facebook_url && <a href={store.facebook_url} target="_blank" className="text-slate-400 hover:text-blue-600 transition">{Icons.facebook}</a>}
                            {store.instagram_url && <a href={store.instagram_url} target="_blank" className="text-slate-400 hover:text-pink-500 transition">{Icons.instagram}</a>}
                            {store.tiktok_url && <a href={store.tiktok_url} target="_blank" className="text-slate-400 hover:text-black transition">{Icons.tiktok}</a>}
                        </div>
                    </div>

                    {/* COLUMNA 2 */}
                    <div>
                        <h4 className="font-bold text-slate-900 mb-4">Enlaces Rápidos</h4>
                        <ul className="space-y-2 text-slate-500 text-sm">
                            {store.footer_links && store.footer_links.length > 0 ? (
                                store.footer_links.map((link: any, idx: number) => (
                                    <li key={idx}>
                                        <Link href={processLink(link.href)} className="hover:text-blue-600 transition">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))
                            ) : (
                                <li><span className="text-gray-400">Sin enlaces</span></li>
                            )}
                            {store.terms_conditions && (
                                <li><a href="#" className="hover:text-blue-600">Términos y Condiciones</a></li>
                            )}
                        </ul>
                    </div>

                    {/* COLUMNA 3 */}
                    <div>
                        <h4 className="font-bold text-slate-900 mb-4">Legal</h4>
                        <p className="text-slate-400 text-xs leading-relaxed">
                            {store.footer_text || `© ${new Date().getFullYear()} ${store.name}. Todos los derechos reservados.`}
                        </p>
                    </div>
                </div>
                <div className="border-t border-gray-100 pt-8 text-center text-slate-400 text-xs">
                    Plataforma <b>MiSaaS</b>
                </div>
            </div>
        </footer>
    )
}