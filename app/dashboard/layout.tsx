    'use client'
    import Link from 'next/link'
    import { usePathname } from 'next/navigation'
    import { useState } from 'react'

    export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    // Aquí está la lista de botones de tu menú
    const menuItems = [
        { name: 'Resumen', href: '/dashboard', icon: '📊' },
        { name: 'Pedidos', href: '/dashboard/orders', icon: '🧾' }, // ¡Importante para ver ventas!
        { name: 'Productos', href: '/dashboard/products', icon: '📦' },
        { name: 'Categorías', href: '/dashboard/categories', icon: '🏷️' },
        { name: 'Marketing', href: '/dashboard/marketing', icon: '📢' },
        { name: 'Páginas', href: '/dashboard/pages', icon: '📄' },
        { name: 'Apariencia', href: '/dashboard/design', icon: '🎨' }, // <--- ¡AQUÍ ESTÁ LA NUEVA PUERTA!
        { name: 'Configuración', href: '/dashboard/settings', icon: '⚙️' },
    ]

    return (
        <div className="min-h-screen bg-gray-50 flex">
        
        {/* SIDEBAR (Menú Lateral) */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h1 className="text-2xl font-extrabold tracking-tight">MiSaaS</h1>
                <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-400">✕</button>
            </div>

            <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
                const isActive = pathname === item.href
                return (
                <Link 
                    key={item.href} 
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-bold ${
                        isActive 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                >
                    <span className="text-xl">{item.icon}</span>
                    {item.name}
                </Link>
                )
            })}
            </nav>

            <div className="absolute bottom-0 w-full p-4 border-t border-slate-800">
                <button className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 w-full transition font-bold">
                    🚪 <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            
            {/* Header del Dashboard Móvil */}
            <header className="bg-white border-b border-gray-200 p-4 md:hidden flex items-center gap-4">
                <button onClick={() => setSidebarOpen(true)} className="text-slate-600 p-2">
                    ☰
                </button>
                <span className="font-bold text-slate-800">Panel de Control</span>
            </header>

            {/* El contenido de la página cambia aquí */}
            <div className="flex-1 overflow-auto p-4 md:p-8">
                {children}
            </div>
        </main>

        </div>
    )
    }