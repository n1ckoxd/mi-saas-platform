    'use client'
    import { useState, useEffect } from 'react'

    export default function HeroSlider({ banners, storeName }: any) {
    const [currentIndex, setCurrentIndex] = useState(0)

    // Si no hay banners, mostramos un diseño por defecto elegante
    if (!banners || banners.length === 0) {
        return (
        <div className="relative bg-slate-900 text-white py-24 text-center px-4 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-purple-900 opacity-50"></div>
            <div className="relative z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight">{storeName}</h1>
                <p className="text-slate-300 text-lg">Catálogo Oficial</p>
            </div>
        </div>
        )
    }

    // Cambio automático cada 5 segundos
    useEffect(() => {
        const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % banners.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [banners.length])

    return (
        <div className="relative w-full h-[300px] md:h-[400px] lg:h-[500px] bg-gray-100 overflow-hidden group">
        {/* IMÁGENES */}
        {banners.map((banner: any, index: number) => (
            <div
            key={banner.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
            >
            <img
                src={banner.image_url}
                alt={banner.title || 'Banner'}
                className="w-full h-full object-cover"
            />
            {/* Sombra oscura para leer texto */}
            <div className="absolute inset-0 bg-black/30"></div>
            
            {/* Texto sobre la imagen (si tiene) */}
            <div className="absolute inset-0 flex items-center justify-center text-center p-4">
                <div className={`transition-all duration-700 transform ${index === currentIndex ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                    {banner.title && (
                        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 drop-shadow-lg">
                            {banner.title}
                        </h2>
                    )}
                    {banner.link && banner.link !== '#' && (
                        <a href={banner.link} className="inline-block bg-white text-slate-900 px-6 py-3 rounded-full font-bold hover:bg-blue-50 transition shadow-xl">
                            {banner.button_text || 'Ver Más'}
                        </a>
                    )}
                </div>
            </div>
            </div>
        ))}

        {/* INDICADORES (PUNTITOS) */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3 z-20">
            {banners.map((_: any, idx: number) => (
            <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-3 h-3 rounded-full transition-all ${
                idx === currentIndex ? 'bg-white scale-110' : 'bg-white/50 hover:bg-white/80'
                }`}
            />
            ))}
        </div>
        </div>
    )
    }