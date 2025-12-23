    'use client'
    import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
    import { supabase } from '@/app/lib/supabaseClient'

    type CartItem = {
    id: string; name: string; price: number; quantity: number; 
    variant?: string; image_url?: string; product_id?: string; variant_id?: string
    }

    type CartContextType = {
    items: CartItem[]; addToCart: (p: any, v?: any) => void; removeFromCart: (id: string) => void
    total: number; count: number; clearCart: () => void; isCartOpen: boolean; toggleCart: () => void
    createOrder: (data: any) => Promise<boolean>
    }

    const CartContext = createContext<CartContextType | undefined>(undefined)

    export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [isCartOpen, setIsCartOpen] = useState(false)

    useEffect(() => {
        const saved = localStorage.getItem('shopping-cart')
        if (saved) setItems(JSON.parse(saved))
    }, [])

    useEffect(() => {
        localStorage.setItem('shopping-cart', JSON.stringify(items))
    }, [items])

    const addToCart = (product: any, variant: any = null) => {
        const variantName = variant ? `${variant.size} / ${variant.color}` : null
        const finalPrice = variant?.price || product.price
        const finalId = variant ? `${product.id}-${variant.id}` : product.id

        setItems(prev => {
        const existing = prev.find(i => i.id === finalId)
        if (existing) return prev.map(i => i.id === finalId ? { ...i, quantity: i.quantity + 1 } : i)
        return [...prev, {
            id: finalId, product_id: product.id, variant_id: variant?.id || null,
            name: product.name, price: finalPrice, image_url: product.image_url,
            variant: variantName || '', quantity: 1
        }]
        })
        setIsCartOpen(true)
    }

    const removeFromCart = (id: string) => setItems(prev => prev.filter(i => i.id !== id))
    const clearCart = () => setItems([])
    const toggleCart = () => setIsCartOpen(!isCartOpen)

    // --- AQUÍ ESTÁ LA CORRECCIÓN CLAVE ---
    const createOrder = async (clientData: { name: string, phone: string, site_id: string }) => {
        try {
        // Generamos el ID nosotros mismos para no tener que pedirselo a la DB
        const orderId = crypto.randomUUID() 
        const totalAmount = items.reduce((sum, i) => sum + (i.price * i.quantity), 0)

        // 1. Guardar Cabecera (Sin .select() al final)
        const { error: orderError } = await supabase.from('orders').insert({
            id: orderId,
            site_id: clientData.site_id,
            customer_name: clientData.name,
            customer_phone: clientData.phone,
            total_amount: totalAmount,
            status: 'pending',
            payment_method: 'whatsapp'
        })
        if (orderError) { console.error('Error orden:', orderError); return false }

        // 2. Guardar Items
        const orderItems = items.map(item => ({
            order_id: orderId,
            product_id: item.product_id,
            variant_id: item.variant_id,
            product_name_snapshot: item.name,
            variant_name_snapshot: item.variant,
            quantity: item.quantity,
            price_at_purchase: item.price
        }))

        const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
        if (itemsError) { console.error('Error items:', itemsError); return false }

        return true
        } catch (error) {
        console.error('Error FATAL:', error)
        return false
        }
    }

    const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0)
    const count = items.reduce((sum, i) => sum + i.quantity, 0)

    return (
        <CartContext.Provider value={{ items, addToCart, removeFromCart, total, count, clearCart, isCartOpen, toggleCart, createOrder }}>
        {children}
        </CartContext.Provider>
    )
    }

    export const useCart = () => {
    const context = useContext(CartContext)
    if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
    return context
    }