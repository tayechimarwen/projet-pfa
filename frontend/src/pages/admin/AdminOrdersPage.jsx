import { useEffect, useState } from "react";
import api, { setAuthToken } from "../../api";

const STATUS_OPTIONS = ["en attente", "en_cours", "expédier", "livre"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get("/admin/orders");
      setOrders(res.data || []);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur lors du chargement des commandes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setAuthToken(token);
    fetchOrders();
  }, []);

  const changeStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      // Rafraîchir la liste des commandes (solution simple et fiable)
      fetchOrders();
    } catch (e) {
      alert(e.response?.data?.message || "Erreur lors de la mise à jour du statut.");
    }
  };

  return (
    <div style={{ padding: 20, color: "white", maxWidth: 1100 }}>
      <h2>Commandes (Admin)</h2>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "#fecaca" }}>{error}</p>}

      {!loading && !error && (
        <div style={{ display: "grid", gap: 12 }}>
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
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ fontWeight: 900 }}>Commande #{o.id}</div>
                  <div style={{ color: "#9ca3af", fontSize: 13 }}>
                    ID Utilisateur : {o.user_id}
                  </div>
                  <div style={{ color: "#9ca3af", fontSize: 13 }}>
                    Total : {o.total}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ color: "#9ca3af" }}>Statut</span>
                  <select
                    value={o.status}
                    onChange={(e) => changeStatus(o.id, e.target.value)}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 10,
                      background: "rgba(0,0,0,.25)",
                      color: "white",
                      border: "1px solid rgba(255,255,255,.15)",
                      outline: "none",
                    }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} style={{ color: "black" }}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <div
                  style={{
                    color: "#9ca3af",
                    fontSize: 13,
                    marginBottom: 6,
                  }}
                >
                  Articles
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  {(o.items || []).map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "8px 10px",
                        borderRadius: 10,
                        background: "rgba(0,0,0,.20)",
                        border: "1px solid rgba(255,255,255,.08)",
                      }}
                    >
                      <span>
                        {it.product?.name} × {it.quantity}
                      </span>
                      <span>{it.subtotal}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {orders.length === 0 && <p>Aucune commande.</p>}
        </div>
      )}
    </div>
  );
}
