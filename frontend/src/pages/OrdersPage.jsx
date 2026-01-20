import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { setAuthToken } from "../api";

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setAuthToken(token);

    (async () => {
      try {
        const res = await api.get("/orders");
        setOrders(res.data || []);
      } catch (e) {
        setError(e.response?.data?.message || "Erreur chargement commandes.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  return (
    <div style={{ padding: 20, color: "white", maxWidth: 900 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => navigate("/catalogue")}>Catalogue</button>
        <button onClick={() => navigate("/cart")}>Panier</button>
      </div>

      <h2>Mes commandes</h2>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "#fecaca" }}>{error}</p>}

      {!loading && !error && orders.length === 0 && <p>Aucune commande.</p>}

      {!loading && !error && orders.length > 0 && (
        <div style={{ display: "grid", gap: 10 }}>
          {orders.map((o) => (
            <div
              key={o.id}
              style={{
                border: "1px solid rgba(255,255,255,.12)",
                borderRadius: 12,
                padding: 12,
                background: "rgba(255,255,255,.06)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <b>Order #{o.id}</b>
                <span>Status: {o.status}</span>
              </div>

              <div style={{ marginTop: 6, opacity: 0.9 }}>
                Total: {Number(o.total || 0).toFixed(2)}
              </div>

              {Array.isArray(o.items) && o.items.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontWeight: 700, marginBottom: 6 }}>Articles</div>
                  <div style={{ display: "grid", gap: 6 }}>
                    {o.items.map((it) => (
                      <div key={it.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <span>{it.product?.name} × {it.quantity}</span>
                        <span>{Number(it.subtotal || 0).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
