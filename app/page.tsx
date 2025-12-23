  'use client'
  import Link from 'next/link'

  export default function LandingPage() {
    return (
      <div className="min-h-screen bg-white text-black font-sans">
        {/* Navbar */}
        <nav className="flex items-center justify-between p-6 max-w-6xl mx-auto">
          <div className="text-2xl font-bold text-blue-600">MiTiendada Clon</div>
          <div className="space-x-4">
            <Link href="/login" className="text-gray-600 hover:text-black font-medium">
              Iniciar Sesión
            </Link>
            <Link href="/register" className="bg-blue-600 text-white px-5 py-2 rounded-full font-bold hover:bg-blue-700 transition">
              Crear Tienda Gratis
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <header className="text-center py-20 px-4">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight text-gray-900">
            Crea tu tienda virtual <span className="text-blue-600">en segundos</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
            La plataforma todo en uno para emprendedores. Sube productos, gestiona pedidos y vende por WhatsApp sin comisiones.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register" className="bg-blue-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-blue-700 shadow-lg transition transform hover:-translate-y-1">
              Comenzar Ahora 🚀
            </Link>
            <Link href="/tienda/pizzas-luigi" className="bg-gray-100 text-gray-700 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-200 transition">
              Ver Demo
            </Link>
          </div>
        </header>

        {/* Features (Decorativo) */}
        <section className="bg-gray-50 py-20">
          <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-white rounded-xl shadow-sm border">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Súper Rápido</h3>
              <p className="text-gray-500">Tu tienda carga al instante. Sin configuraciones técnicas.</p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-bold mb-2">100% Móvil</h3>
              <p className="text-gray-500">Diseñado para que tus clientes compren desde el celular.</p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2">Sin Comisiones</h3>
              <p className="text-gray-500">Todo lo que vendes es tuyo. Nosotros solo ponemos la tecnología.</p>
            </div>
          </div>
        </section>
      </div>
    )
  }