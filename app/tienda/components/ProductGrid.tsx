    'use client'
    import { useState } from 'react'
    import ProductCard from './ProductCard'

    // Aceptamos 'subdomain' como propiedad nueva
    export default function ProductGrid({ products, categories, allVariants, subdomain }: any) {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('Todos')

    const filteredProducts = products.filter((product: any) => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === 'Todos' || product.category_id === selectedCategory
        return matchesSearch && matchesCategory
    })

    return (
        <div>
        <div className="mb-10 space-y-6">
            <div className="relative max-w-md mx-auto">
            <input type="text" placeholder="🔍 Buscar producto..." className="w-full pl-5 pr-4 py-3 rounded-full border border-gray-200 shadow-sm outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 justify-start md:justify-center no-scrollbar">
            <button onClick={() => setSelectedCategory('Todos')} className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${selectedCategory === 'Todos' ? 'bg-slate-900 text-white' : 'bg-white border hover:bg-gray-50'}`}>Todos</button>
            {categories.map((cat: any) => (
                <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${selectedCategory === cat.id ? 'bg-slate-900 text-white' : 'bg-white border hover:bg-gray-50'}`}>{cat.name}</button>
            ))}
            </div>
        </div>

        {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProducts.map((product: any) => {
                const productVariants = allVariants?.filter((v: any) => v.product_id === product.id) || []
                return (
                <ProductCard 
                    key={product.id} 
                    product={product} 
                    variants={productVariants}
                    subdomain={subdomain} // <--- AQUÍ PASAMOS EL SUBDOMINIO
                />
                )
            })}
            </div>
        ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-slate-500">No encontramos productos.</p>
            </div>
        )}
        </div>
    )
    }