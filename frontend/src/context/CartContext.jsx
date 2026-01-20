import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";

const CART_KEY = "cart_v1";

const CartContext = createContext(null);

const initialState = { items: [] };

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : initialState;
  } catch {
    return initialState;
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const p = action.payload; // {id,name,price,image}
      const found = state.items.find((it) => it.id === p.id);

      if (found) {
        return {
          ...state,
          items: state.items.map((it) =>
            it.id === p.id ? { ...it, quantity: it.quantity + 1 } : it
          ),
        };
      }

      return {
        ...state,
        items: [...state.items, { ...p, quantity: 1 }],
      };
    }

    case "REMOVE_ITEM":
      return { ...state, items: state.items.filter((it) => it.id !== action.payload) };

    case "UPDATE_QTY": {
      const { id, quantity } = action.payload;
      const q = Math.max(1, Number(quantity || 1));
      return {
        ...state,
        items: state.items.map((it) => (it.id === id ? { ...it, quantity: q } : it)),
      };
    }

    case "CLEAR_CART":
      return initialState;

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
