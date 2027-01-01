import { useEffect, useState } from "react";
import { CartContext } from "./cart";

const CART_KEY = "kape_cart";

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(saved)
            ? saved.filter((i) => i?.variantId > 0 && i?.quantity > 0)
            : [];
    } catch {
        return [];
    }
}

export function CartProvider({ children }) {
    const [items, setItems] = useState(loadCart);

    useEffect(() => {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(items));
        } catch {
            // storage unavailable: the cart lasts for this tab only
        }
    }, [items]);

    function add(variantId) {
        setItems((current) => {
            const found = current.some((i) => i.variantId === variantId);
            if (!found) return [...current, { variantId, quantity: 1 }];
            return current.map((i) =>
                i.variantId === variantId
                    ? { ...i, quantity: Math.min(i.quantity + 1, 99) }
                    : i
            );
        });
    }

    function setQuantity(variantId, quantity) {
        setItems((current) =>
            current.map((i) => (i.variantId === variantId ? { ...i, quantity } : i))
        );
    }

    function remove(variantId) {
        setItems((current) => current.filter((i) => i.variantId !== variantId));
    }

    const count = items.reduce((sum, i) => sum + i.quantity, 0);

    return (
        <CartContext.Provider value={{ items, count, add, setQuantity, remove }}>
            {children}
        </CartContext.Provider>
    );
}