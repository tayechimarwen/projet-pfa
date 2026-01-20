import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { setAuthToken } from "../api";
import { useCart } from "../context/CartContext.jsx";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { state, dispatch } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const items = state.items || [];

  const total = items.reduce(
    (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0),
    0
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) return setError("Panier vide.");
    if (!fullName.trim() || !phone.trim() || !address.trim() || !city.trim())
      return setError("Champs requis.");

    // نضمنو التوكن موجودة (في حالة refresh وما تعملتش setAuthToken)
    const token = localStorage.getItem("token");
    if (!token) return setError("Token manquant. Reconnecte-toi.");
    setAuthToken(token);

    setLoading(true);
    try {
      const res = await api.post("/orders", {
        full_name: fullName,
        phone,
        address,
        city,
        items: items.map((it) => ({
          product_id: it.id,
          quantity: it.quantity,
        })),
      });

      dispatch({ type: "CLEAR_CART" });

      alert(`Commande validée ✅ (Order #${res.data?.id ?? ""})`);
      navigate("/catalogue");
    } catch (e2) {
      // إذا Unauthenticated، غالبًا token منتهية/غلط → رجّعو للّوجين
      if (e2.response?.status === 401) {
        setAuthToken(null);
        localStorage.removeItem("token");
        setError("Session expirée. Reconnecte-toi.");
        return;
      }

      setError(e2.response?.data?.message || "Erreur validation commande.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, color: "white", maxWidth: 800 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => navigate("/cart")}>Back to Panier</button>
        <button onClick={() => navigate("/catalogue")}>Catalogue</button>
      </div>

      <h2>Checkout</h2>

      {items.length === 0 ? (
        <div>
          <p>Panier vide.</p>
          <button onClick={() => navigate("/catalogue")}>
            Aller au catalogue
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              border: "1px solid rgba(255,255,255,.12)",
              borderRadius: 12,
              padding: 12,
              background: "rgba(255,255,255,.06)",
              marginTop: 10,
            }}
          >
            <h3 style={{ marginTop: 0 }}>Résumé commande</h3>

            <div style={{ display: "grid", gap: 8 }}>
              {items.map((it) => {
                const lineTotal =
                  Number(it.price || 0) * Number(it.quantity || 0);
                return (
                  <div
                    key={it.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      flexWrap: "wrap",
                      opacity: 0.95,
                    }}
                  >
                    <span>
                      {it.name} × {it.quantity}
                    </span>
                    <span>{lineTotal.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,.12)",
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 800,
              }}
            >
              <span>Total</span>
              <span>{total.toFixed(2)}</span>
            </div>
          </div>

          {error && <p style={{ color: "#fecaca", marginTop: 10 }}>{error}</p>}

          <form
            onSubmit={onSubmit}
            style={{ display: "grid", gap: 10, marginTop: 12 }}
          >
            <input
              placeholder="Nom & Prénom"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              placeholder="Téléphone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              placeholder="Adresse"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <input
              placeholder="Ville"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Validation..." : "Valider commande"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
