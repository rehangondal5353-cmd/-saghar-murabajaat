"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { CartItem } from "@/lib/types";
import { getShipping } from "@/lib/utils";

const STORAGE_KEY = "saghar-cart-v1";

type State = { items: CartItem[] };

type Action =
  | { type: "HYDRATE"; items: CartItem[] }
  | { type: "ADD"; item: CartItem }
  | { type: "REMOVE"; variantId: string }
  | { type: "SET_QTY"; variantId: string; quantity: number }
  | { type: "CLEAR" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "HYDRATE":
      return { items: action.items };
    case "ADD": {
      const existing = state.items.find(
        (i) => i.variantId === action.item.variantId
      );
      if (existing) {
        const quantity = Math.min(
          existing.quantity + action.item.quantity,
          existing.maxStock || 99
        );
        return {
          items: state.items.map((i) =>
            i.variantId === action.item.variantId ? { ...i, quantity } : i
          ),
        };
      }
      return { items: [...state.items, action.item] };
    }
    case "REMOVE":
      return {
        items: state.items.filter((i) => i.variantId !== action.variantId),
      };
    case "SET_QTY": {
      if (action.quantity <= 0) {
        return {
          items: state.items.filter((i) => i.variantId !== action.variantId),
        };
      }
      return {
        items: state.items.map((i) =>
          i.variantId === action.variantId
            ? {
                ...i,
                quantity: Math.min(action.quantity, i.maxStock || 99),
              }
            : i
        ),
      };
    }
    case "CLEAR":
      return { items: [] };
    default:
      return state;
  }
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem, openDrawer?: boolean) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) dispatch({ type: "HYDRATE", items: parsed });
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true);
  }, []);

  // Persist on change (after hydration to avoid clobbering)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // storage full / unavailable — non-fatal
    }
  }, [state.items, hydrated]);

  const subtotal = useMemo(
    () => state.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [state.items]
  );
  const count = useMemo(
    () => state.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.items]
  );
  const shipping = useMemo(() => getShipping(subtotal), [subtotal]);

  const value: CartContextValue = {
    items: state.items,
    count,
    subtotal,
    shipping,
    total: subtotal + shipping,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem: (item, openDrawer = true) => {
      dispatch({ type: "ADD", item });
      if (openDrawer) setIsOpen(true);
    },
    removeItem: (variantId) => dispatch({ type: "REMOVE", variantId }),
    setQuantity: (variantId, quantity) =>
      dispatch({ type: "SET_QTY", variantId, quantity }),
    clear: () => dispatch({ type: "CLEAR" }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
