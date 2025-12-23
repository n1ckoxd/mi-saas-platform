    'use client'
    import { useState } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'
    import Link from 'next/link'

    export default function RegisterPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [storeName, setStoreName] = useState('')
    const [phone, setPhone] = useState('') // <--- NUEVO ESTADO PARA EL TELÉFONO
    const [loading, setLoading] = useState(false)

    const handleRegister = async (e: any) => {
        e.preventDefault()
        setLoading(true)

        try {
        // 1. Crear usuario (Auth)
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        })

        if (authError) throw authError
        if (!authData.user) throw new Error("No se pudo crear el usuario")

        // 2. Generar subdominio limpio
        const subdomain = storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

        // 3. Crear la tienda (Database) INCLUYENDO EL TELÉFONO
        const { error: dbError } = await supabase
            .from('sites')
            .insert([
            {
                name: storeName,
                subdomain: subdomain,
                phone: phone, // <--- AQUÍ GUARDAMOS EL CELULAR
                user_id: authData.user.id
            }
            ])

        if (dbError) throw dbError

        alert('¡Tienda creada exitosamente! 🚀')
        router.push('/dashboard/products')

        } catch (error: any) {
        alert('Error: ' + error.message)
        } finally {
        setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-black font-sans">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg border">
            <h1 className="text-3xl font-bold mb-2 text-center text-blue-600">Crear Cuenta</h1>
            <p className="text-center text-gray-500 mb-8">Empieza a vender hoy mismo</p>
            
            <form onSubmit={handleRegister} className="space-y-4">
            <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Nombre de tu Tienda</label>
                <input
                type="text"
                placeholder="Ej. Hamburguesas Pepe"
                className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
                />
            </div>

            {/* NUEVO CAMPO DE TELÉFONO */}
            <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Celular (WhatsApp)</label>
                <input
                type="text"
                placeholder="Ej. 999888777"
                className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                />
                <p className="text-xs text-gray-400 mt-1">Es vital para que recibas los pedidos.</p>
            </div>

            <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Correo Electrónico</label>
                <input
                type="email"
                placeholder="tu@correo.com"
                className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                />
            </div>

            <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">Contraseña</label>
                <input
                type="password"
                placeholder="******"
                className="w-full border border-gray-300 p-3 rounded focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-lg hover:-translate-y-1"
            >
                {loading ? 'Creando tienda...' : '🚀 Lanzar mi Tienda'}
            </button>
            </form>

            <p className="text-center mt-6 text-sm text-gray-500">
            ¿Ya tienes cuenta? <Link href="/login" className="text-blue-600 font-bold hover:underline">Inicia Sesión</Link>
            </p>
        </div>
        </div>
    )
    }