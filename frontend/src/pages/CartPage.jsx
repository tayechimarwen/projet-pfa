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
    <div style={{ padding: 20, color: "white", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
        <button
          style={{
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,.15)",
            background: "rgba(15,23,42,.9)",
            color: "#e5e7eb",
            cursor: "pointer",
          }}
          onClick={() => navigate("/catalogue")}
        >
          Catalogue
        </button>
        <button
          style={{
            padding: "8px 14px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,.15)",
            background: "rgba(15,23,42,.9)",
            color: "#e5e7eb",
            cursor: "pointer",
          }}
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>

      <h2>Panier</h2>

      {items.length === 0 ? (
        <div
          style={{
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 12,
            padding: 16,
            background: "rgba(255,255,255,.06)",
            marginTop: 12,
          }}
        >
          <p>Panier vide.</p>
          <button
            style={{
              marginTop: 8,
              padding: "10px 20px",
              borderRadius: 12,
              background: "#6366f1",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => navigate("/catalogue")}
          >
            Aller au catalogue
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {items.map((it) => {
              const lineTotal =
                Number(it.price || 0) * Number(it.quantity || 0);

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
                  {it.image && (
                    <div
                      style={{
                        width: 120,
                        height: 110,
                        borderRadius: 12,
                        overflow: "hidden",
                        border: "1px solid rgba(255,255,255,.12)",
                        background: "rgba(15,23,42,.9)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <img
                        src={it.image}
                        alt={it.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          padding: 8,
                        }}
                      />
                    </div>
                  )}

                  <div style={{ minWidth: 220, flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{it.name}</div>
                    <div style={{ opacity: 0.85, marginTop: 4 }}>
                      Prix: {it.price}
                    </div>
                    <div style={{ opacity: 0.85, marginTop: 4 }}>
                      Sous-total: {lineTotal.toFixed(2)}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      style={{
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid rgba(255,255,255,.15)",
                        background: "rgba(15,23,42,.9)",
                        color: "#e5e7eb",
                        cursor: "pointer",
                        minWidth: 32,
                      }}
                      onClick={() =>
                        dispatch({
                          type: "UPDATE_QTY",
                          payload: {
                            id: it.id,
                            quantity: Math.max(
                              1,
                              Number(it.quantity || 1) - 1
                            ),
                          },
                        })
                      }
                    >
                      -
                    </button>

                    <span
                      style={{
                        minWidth: 32,
                        textAlign: "center",
                        fontWeight: 600,
                      }}
                    >
                      {it.quantity}
                    </span>

                    <button
                      style={{
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid rgba(255,255,255,.15)",
                        background: "rgba(15,23,42,.9)",
                        color: "#e5e7eb",
                        cursor: "pointer",
                        minWidth: 32,
                      }}
                      onClick={() =>
                        dispatch({
                          type: "UPDATE_QTY",
                          payload: {
                            id: it.id,
                            quantity: Number(it.quantity || 0) + 1,
                          },
                        })
                      }
                    >
                      +
                    </button>

                    <button
                      style={{
                        padding: "8px 14px",
                        borderRadius: 999,
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                        marginLeft: 8,
                      }}
                      onClick={() =>
                        dispatch({ type: "REMOVE_ITEM", payload: it.id })
                      }
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 16 }}>
            <h3>Total: {total.toFixed(2)}</h3>

            <div
              style={{
                marginTop: 10,
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <button
                style={{
                  padding: "12px 24px",
                  borderRadius: 12,
                  background: "#6366f1",
                  color: "white",
                  border: "none",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: 14,
                }}
                onClick={() => navigate("/checkout")}
              >
                Passer au checkout
              </button>
              <button
                style={{
                  padding: "12px 24px",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,.15)",
                  background: "rgba(15,23,42,.9)",
                  color: "#e5e7eb",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: 14,
                }}
                onClick={() => dispatch({ type: "CLEAR_CART" })}
              >
                Vider le panier
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
