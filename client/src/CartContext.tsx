import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { CartItem } from "./types";

const STORAGE_KEY = "mini-checkout-cart";

type CartContextValue = {
  items: CartItem[];
  totalUnits: number;
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  isPlacingOrder: boolean;
  setIsPlacingOrder: (isPlacingOrder: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function isPositiveInteger(value: unknown) {
  return Number.isInteger(value) && Number(value) > 0;
}

function loadCart(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    const isValid = saved.every(
      (item: CartItem) =>
        isPositiveInteger(item.productId) && isPositiveInteger(item.quantity),
    );

    return isValid ? saved : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(loadCart);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addItem(productId: number) {
    setItems((current) => {
      if (current.some((item) => item.productId === productId)) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...current, { productId, quantity: 1 }];
    });
  }

  function removeItem(productId: number) {
    setItems((current) =>
      current.filter((item) => item.productId !== productId),
    );
  }

  function updateQuantity(productId: number, quantity: number) {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext
      value={{
        items,
        totalUnits,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isPlacingOrder,
        setIsPlacingOrder,
      }}
    >
      {children}
    </CartContext>
  );
}

export function useCart() {
  const cart = useContext(CartContext);

  if (!cart) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return cart;
}
