    export default function TestimonialsSection({ testimonials }: { testimonials: any[] }) {
    if (!testimonials || testimonials.length === 0) return null

    return (
        <section className="bg-white py-16 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
            Lo que dicen nuestros clientes ❤️
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
                <div key={t.id} className="bg-gray-50 p-8 rounded-2xl relative hover:shadow-lg transition duration-300">
                <div className="text-4xl absolute -top-4 left-6">❝</div>
                
                <div className="flex text-yellow-400 text-lg mb-4">
                    {'★'.repeat(t.rating)}
                    <span className="text-gray-200">{'★'.repeat(5 - t.rating)}</span>
                </div>
                
                <p className="text-slate-600 italic mb-6 leading-relaxed">
                    "{t.comment}"
                </p>
                
                <div className="flex items-center gap-3 border-t border-gray-200 pt-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600 text-sm">
                    {t.client_name.charAt(0)}
                    </div>
                    <div>
                    <p className="font-bold text-slate-900 text-sm">{t.client_name}</p>
                    <p className="text-slate-400 text-xs">Cliente verificado</p>
                    </div>
                </div>
                </div>
            ))}
            </div>
        </div>
        </section>
    )
    }