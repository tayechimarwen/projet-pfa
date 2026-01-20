import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const BASE_URL = "http://localhost:8000";

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setError("");
      setLoading(true);
      try {
        const res = await axios.get(`${BASE_URL}/api/products/${id}`, {
          headers: { Accept: "application/json" },
        });
        setItem(res.data);
      } catch (e) {
        setError(e.response?.data?.message || "Erreur chargement produit.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  return (
    <div style={{ padding: 20, color: "white" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => navigate("/catalogue")}>Back to Catalogue</button>
        <button onClick={() => navigate("/")}>Home</button>
      </div>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "#fecaca" }}>{error}</p>}

      {item && (
        <div
          style={{
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 12,
            padding: 16,
            background: "rgba(255,255,255,.06)",
            maxWidth: 700,
          }}
        >
          <h2 style={{ marginTop: 0 }}>{item.name}</h2>
          <p style={{ opacity: 0.85 }}>{item.description}</p>
          <div>Prix: {item.price}</div>
          <div>Stock: {item.stock}</div>
          <div style={{ marginTop: 8, opacity: 0.9 }}>
            Catégorie: {item.category?.name ?? "-"}
          </div>
        </div>
      )}
    </div>
  );
}
