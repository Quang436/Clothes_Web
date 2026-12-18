import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { CART_STORAGE_KEY } from "@/core/config/constant";
import { productService } from "@/core/services/product.service";
import type { CartItem, Product } from "@/types";

export interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  totalAmount: number;
  quantityFor: (productId: string, size?:string) => number;
  addToCart: (product: Product, size: string, quantity?: number) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;
  refreshCart: (signal: AbortSignal) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((item) =>
      typeof item?.product?._id === "string" && item.product._id && typeof item.product.name === "string" &&
      typeof item.product.image === "string" && Number.isFinite(item.product.quantity) &&
      Number.isFinite(item.product.price) && Array.isArray(item.product.sizes) &&
      typeof item.size === "string" && Number.isSafeInteger(item.quantity) && item.quantity > 0
    );
  } catch {
    return [];
  }
}

function countProduct(items: CartItem[], id: string, size?:string) {
  return items.reduce((sum, item) => sum + (item.product._id === id && (!size || item.size===size) ? item.quantity : 0), 0);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Giữ giỏ hàng trong bộ nhớ nếu trình duyệt không cho phép lưu.
    }
  }, [items]);

  const productIds = [...new Set(items.map((item) => item.product._id))].join(",");
  const refreshCart = useCallback(async (signal: AbortSignal) => {
    if (!productIds) return;
    const products = new Map<string, Product>();
    await Promise.all(productIds.split(",").map(async (id) => {
      try {
        const { data } = await productService.getById(id, signal);
        products.set(id, data);
      } catch (error) {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        if (status !== 400 && status !== 404) throw error;
      }
    }));
    if (signal.aborted) return;
    setItems((current) => current.map((item) => ({
      ...item,
      product: products.get(item.product._id) ?? { ...item.product, isDeleted: true, quantity: 0 },
    })));
  }, [productIds]);

  function addToCart(product: Product, size: string, quantity = 1) {
    if (product.isDeleted || !product.sizes.includes(size) || !Number.isSafeInteger(quantity) || quantity < 1) return;
    setItems((current) => {
      if (countProduct(current, product._id, product.sizeStock?size:undefined) + quantity > (product.sizeStock?.[size]??product.quantity)) return current;
      const existing = current.find((item) => item.product._id === product._id && item.size === size);
      const next = current.map((item) => item.product._id === product._id
        ? { ...item, product, quantity: item.quantity + (item === existing ? quantity : 0) }
        : item
      );
      return existing ? next : [...next, { product, size, quantity }];
    });
  }

  function removeFromCart(productId: string, size: string) {
    setItems((current) => current.filter((item) => item.product._id !== productId || item.size !== size));
  }

  function updateQuantity(productId: string, size: string, quantity: number) {
    if (!Number.isSafeInteger(quantity)) return;
    if (quantity <= 0) return removeFromCart(productId, size);
    setItems((current) => {
      const total = countProduct(current, productId);
      return current.map((item) => {
        if (item.product._id !== productId || item.size !== size) return item;
        if (quantity > item.quantity && (item.product.sizeStock ? quantity > (item.product.sizeStock[size]??0) : total - item.quantity + quantity > item.product.quantity)) return item;
        return { ...item, quantity };
      });
    });
  }

  return (
    <CartContext.Provider value={{
      items,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      quantityFor: (id,size) => countProduct(items, id,size),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart: () => setItems([]),
      refreshCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart cần được sử dụng trong CartProvider");
  return cart;
}
export default CartContext;

