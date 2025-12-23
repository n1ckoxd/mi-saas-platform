    'use client'
    import { useState } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'
    import { useRouter } from 'next/navigation'
    import Link from 'next/link'

    export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: any) => {
        e.preventDefault()
        setLoading(true)
        try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })
        if (error) throw error
        router.push('/dashboard/products') // Si entra bien, al dashboard
        } catch (error: any) {
        alert('Error: ' + error.message)
        } finally {
        setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 text-black">
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg">
            <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">Bienvenido de nuevo</h1>
            <form onSubmit={handleLogin} className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">Correo</label>
                <input type="email" className="w-full border p-2 rounded" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Contraseña</label>
                <input type="password" className="w-full border p-2 rounded" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition">
                {loading ? 'Entrando...' : 'Ingresar'}
            </button>
            </form>
            <p className="text-center mt-4 text-sm text-gray-500">
            ¿No tienes cuenta? <Link href="/register" className="text-blue-600 font-bold">Créala aquí</Link>
            </p>
        </div>
        </div>
    )
    }