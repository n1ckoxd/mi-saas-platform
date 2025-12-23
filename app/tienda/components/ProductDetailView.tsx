    'use client'
    import { useState, useEffect } from 'react'
    import { useCart } from '@/app/lib/CartContext'

    export default function ProductDetailView({ product, variants }: any) {
    const { addToCart } = useCart()
    
    // Estados
    const [selectedSize, setSelectedSize] = useState('')
    const [selectedColor, setSelectedColor] = useState('')
    const [quantity, setQuantity] = useState(1)
    const [currentPrice, setCurrentPrice] = useState(product.price)
    const [mainImage, setMainImage] = useState(product.image_url)

    // Extraer opciones únicas
    const sizes = [...new Set(variants.map((v: any) => v.size))].filter(Boolean)
    const colors = [...new Set(variants.map((v: any) => v.color))].filter(Boolean)
    const hasVariants = variants && variants.length > 0

    // Actualizar precio si la variante cambia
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
        if (!selectedSize && sizes.length > 0) return alert('⚠️ Selecciona una talla')
        if (!selectedColor && colors.length > 0) return alert('⚠️ Selecciona un color')
        }

        const variantObj = hasVariants 
        ? variants.find((v:any) => v.size === selectedSize && v.color === selectedColor) 
        : null

        // Agregar N veces según la cantidad
        for (let i = 0; i < quantity; i++) {
            if (hasVariants && !variantObj) {
                addToCart(product, { id: `temp-${Date.now()}`, size: selectedSize, color: selectedColor, price: currentPrice })
            } else {
                addToCart(product, variantObj)
            }
        }
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* COLUMNA IZQUIERDA: FOTOS */}
        <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden border border-gray-100 relative group">
                {mainImage ? (
                    <img src={mainImage} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-300">Sin Imagen</div>
                )}
                {/* Etiqueta de Oferta (Fake por ahora para estilo) */}
                <span className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                    OFERTA
                </span>
            </div>
            {/* Aquí irían miniaturas si tuviéramos galería múltiple */}
        </div>

        {/* COLUMNA DERECHA: INFO Y COMPRA */}
        <div className="flex flex-col h-full">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
                <span className="text-3xl font-bold text-slate-900">S/ {currentPrice}</span>
                {product.price > currentPrice && ( // Solo si hay descuento
                    <span className="text-lg text-gray-400 line-through">S/ {product.price * 1.2}</span>
                )}
                <div className="flex text-yellow-400 text-sm">★★★★★ <span className="text-gray-400 text-xs ml-1">(24 reviews)</span></div>
            </div>

            <p className="text-slate-600 leading-relaxed mb-8 border-b border-gray-100 pb-8">
                {product.description_long || product.description || "Sin descripción detallada."}
            </p>

            {/* SELECTORES */}
            <div className="space-y-6 mb-8">
                {sizes.length > 0 && (
                    <div>
                        <span className="block font-bold text-sm text-slate-900 mb-2">TALLA:</span>
                        <div className="flex flex-wrap gap-3">
                            {sizes.map((s:any) => (
                                <button key={s} onClick={() => setSelectedSize(s)} 
                                    className={`h-10 px-4 rounded-lg border font-medium transition ${selectedSize === s ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-black text-slate-700'}`}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {colors.length > 0 && (
                    <div>
                        <span className="block font-bold text-sm text-slate-900 mb-2">COLOR:</span>
                        <div className="flex flex-wrap gap-3">
                            {colors.map((c:any) => (
                                <button key={c} onClick={() => setSelectedColor(c)} 
                                    className={`h-10 px-4 rounded-lg border flex items-center gap-2 transition ${selectedColor === c ? 'border-black ring-1 ring-black' : 'border-gray-200 hover:border-black'}`}>
                                    <div className="w-4 h-4 rounded-full border border-gray-300 shadow-sm" style={{background: c}}></div>
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* CANTIDAD */}
                <div>
                    <span className="block font-bold text-sm text-slate-900 mb-2">CANTIDAD:</span>
                    <div className="flex items-center w-32 border border-gray-300 rounded-lg overflow-hidden">
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 hover:bg-gray-100 font-bold">-</button>
                        <div className="flex-1 text-center font-bold">{quantity}</div>
                        <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 hover:bg-gray-100 font-bold">+</button>
                    </div>
                </div>
            </div>

            {/* BOTONES DE ACCIÓN */}
            <div className="flex gap-4 mt-auto">
                <button onClick={handleAddToCart} className="flex-1 bg-[#4a1d96] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#3a1578] shadow-xl transition transform active:scale-95">
                    Agregar al Carrito 🛒
                </button>
                <button className="p-4 border-2 border-gray-200 rounded-xl hover:bg-gray-50 text-gray-500">
                    ❤️
                </button>
            </div>
            
            <div className="mt-6 flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">✅ Envío Gratis</span>
                <span className="flex items-center gap-1">🛡️ Compra Segura</span>
            </div>

        </div>
        </div>
    )
    }