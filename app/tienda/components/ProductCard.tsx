    'use client'
    import { useState, useEffect } from 'react'
    import { useCart } from '@/app/lib/CartContext'
    import Link from 'next/link' // <--- ESTO FALTABA (Para poder navegar)

    // Agregamos 'subdomain' aquí para saber en qué tienda estamos
    export default function ProductCard({ product, variants, subdomain }: any) {
    const { addToCart } = useCart()

    const [selectedSize, setSelectedSize] = useState('')
    const [selectedColor, setSelectedColor] = useState('')
    const [currentPrice, setCurrentPrice] = useState(product.price)

    const sizes = [...new Set(variants.map((v: any) => v.size))].filter(Boolean)
    const colors = [...new Set(variants.map((v: any) => v.color))].filter(Boolean)
    const hasVariants = variants && variants.length > 0

    // Construimos el enlace: /tienda/nombre-tienda/producto/nombre-producto
    const productUrl = `/tienda/${subdomain}/producto/${product.slug || product.id}`

    useEffect(() => {
        if (!hasVariants) return
        const variant = variants.find((v: any) => 
        (!selectedSize || v.size === selectedSize) && 
        (!selectedColor || v.color === selectedColor)
        )
        if (variant && variant.price) setCurrentPrice(variant.price)
        else setCurrentPrice(product.price)
    }, [selectedSize, selectedColor, variants, product.price])

    const handleAddToCart = () => {
        if (hasVariants) {
        if (!selectedSize && sizes.length > 0) return alert('Por favor selecciona una talla')
        if (!selectedColor && colors.length > 0) return alert('Por favor selecciona un color')
        }
        const variantObj = hasVariants 
        ? variants.find((v:any) => v.size === selectedSize && v.color === selectedColor) 
        : null

        if (hasVariants && !variantObj && (sizes.length > 0 || colors.length > 0)) {
            addToCart(product, { id: `temp-${Date.now()}`, size: selectedSize, color: selectedColor, price: currentPrice })
        } else {
            addToCart(product, variantObj)
        }
    }

    return (
        <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
        
        {/* 1. LA FOTO AHORA ES UN ENLACE */}
        <Link href={productUrl} className="aspect-square bg-gray-100 relative overflow-hidden block cursor-pointer">
            {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-300"><span className="text-sm">Sin foto</span></div>
            )}
        </Link>
        
        <div className="p-5 flex-1 flex flex-col">
            {/* 2. EL NOMBRE TAMBIÉN ES UN ENLACE */}
            <Link href={productUrl} className="block mb-1">
                <h3 className="font-bold text-lg text-slate-900 leading-tight hover:text-blue-600 transition">{product.name}</h3>
            </Link>
            
            {hasVariants && (
                <div className="mt-3 space-y-3 mb-4">
                    {sizes.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {sizes.map((s: any) => (
                                <button key={s} onClick={() => setSelectedSize(s)} className={`px-2 py-1 text-xs rounded border transition ${selectedSize === s ? 'bg-slate-900 text-white' : 'bg-white hover:border-slate-400'}`}>{s}</button>
                            ))}
                        </div>
                    )}
                    {colors.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {colors.map((c: any) => (
                                <button key={c} onClick={() => setSelectedColor(c)} className={`px-2 py-1 text-xs rounded border flex items-center gap-1 transition ${selectedColor === c ? 'ring-2 ring-slate-900' : 'hover:bg-gray-50'}`}>
                                    <div className="w-3 h-3 rounded-full border" style={{background: c}}></div>{c}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex flex-col">
                <span className="text-xs text-slate-400 font-medium uppercase">Precio</span>
                <span className="text-xl font-extrabold text-slate-900">S/ {currentPrice}</span>
            </div>
            <button onClick={handleAddToCart} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-700 transition-colors shadow-lg flex items-center gap-2">
                <span>Agregar +</span>
            </button>
            </div>
        </div>
        </div>
    )
    }