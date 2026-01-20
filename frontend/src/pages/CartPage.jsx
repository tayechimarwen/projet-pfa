import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function CartPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useCart();

  const items = state.items || [];

  const total = items.reduce(
    (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0),
    0
  );

  return (
    <div style={{ padding: 20, color: "white" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => navigate("/catalogue")}>Catalogue</button>
        <button onClick={() => navigate(-1)}>Back</button>
      </div>

      <h2>Panier</h2>

      {items.length === 0 ? (
        <div>
          <p>Panier vide.</p>
          <button onClick={() => navigate("/catalogue")}>Aller au catalogue</button>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gap: 12, maxWidth: 800 }}>
            {items.map((it) => {
              const lineTotal = Number(it.price || 0) * Number(it.quantity || 0);

              return (
                <div
                  key={it.id}
                  style={{
                    border: "1px solid rgba(255,255,255,.12)",
                    borderRadius: 12,
                    padding: 12,
                    background: "rgba(255,255,255,.06)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ minWidth: 220 }}>
                    <div style={{ fontWeight: 800 }}>{it.name}</div>
                    <div style={{ opacity: 0.85, marginTop: 6 }}>Prix: {it.price}</div>
                    <div style={{ opacity: 0.85, marginTop: 6 }}>
                      Sous-total: {lineTotal.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      onClick={() =>
                        dispatch({
                          type: "UPDATE_QTY",
                          payload: { id: it.id, quantity: Math.max(1, Number(it.quantity || 1) - 1) },
                        })
                      }
                    >
                      -
                    </button>

                    <span style={{ minWidth: 28, textAlign: "center" }}>{it.quantity}</span>

                    <button
                      onClick={() =>
                        dispatch({
                          type: "UPDATE_QTY",
                          payload: { id: it.id, quantity: Number(it.quantity || 0) + 1 },
                        })
                      }
                    >
                      +
                    </button>

                    <button
                      onClick={() => dispatch({ type: "REMOVE_ITEM", payload: it.id })}
                      style={{ marginLeft: 10 }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <h3 style={{ marginTop: 16 }}>Total: {total.toFixed(2)}</h3>

          <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={() => navigate("/checkout")}>Passer au checkout</button>
            <button onClick={() => dispatch({ type: "CLEAR_CART" })}>Vider le panier</button>
          </div>
        </>
      )}
    </div>
  );
}
