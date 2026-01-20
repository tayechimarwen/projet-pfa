import { useEffect, useState } from "react";
import api, { setAuthToken } from "../../api";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) setAuthToken(token);

    (async () => {
      try {
        const res = await api.get("/admin/dashboard");
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || "Erreur lors du chargement du tableau de bord.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={{ padding: 20, color: "white", maxWidth: 1000 }}>
      <h2>Tableau de bord Administrateur</h2>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "#fecaca" }}>{error}</p>}

      {!loading && !error && data && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginTop: 12,
            }}
          >
            <Card title="Total des commandes" value={data.total_orders} />
            <Card title="Commandes en attente" value={data.pending_orders} />
            <Card title="Revenu total" value={data.total_revenue} />
            <Card title="Nombre total d’utilisateurs" value={data.total_users} />
          </div>

          <div
            style={{
              marginTop: 16,
              border: "1px solid rgba(255,255,255,.12)",
              borderRadius: 12,
              padding: 12,
              background: "rgba(255,255,255,.06)",
            }}
          >
            <h3 style={{ marginTop: 0 }}>Commandes par statut</h3>

            {Array.isArray(data.orders_by_status) && data.orders_by_status.length > 0 ? (
              <div style={{ display: "grid", gap: 8 }}>
                {data.orders_by_status.map((s, idx) => (
                  <div
                    key={idx}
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
                    <span>{s.status}</span>
                    <span style={{ fontWeight: 800 }}>{s.total}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p>Aucune donnée disponible.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,.12)",
        borderRadius: 12,
        padding: 12,
        background: "rgba(255,255,255,.06)",
      }}
    >
      <div style={{ color: "#9ca3af", fontSize: 13 }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 900, marginTop: 6 }}>
        {value ?? "-"}
      </div>
    </div>
  );
}
