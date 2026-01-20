import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext.jsx";

export default function Catalogue() {
  const navigate = useNavigate();
  const { state, dispatch } = useCart();

  const BASE_URL = "http://localhost:8000";

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cartCount = (state.items || []).reduce(
    (sum, it) => sum + (Number(it.quantity) || 0),
    0
  );

  // NEW: resolve image url from backend fields [file:1]
  const getImageUrl = (p) => {
    if (!p) return null;
    if (p.image_url) return p.image_url; // upload endpoint may return this [file:1]
    if (p.image) return `${BASE_URL}/storage/${p.image}`; // stored in public disk [file:1]
    return null;
  };

  const load = async ({ p = 1, s = search, c = categoryId } = {}) => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/products`, {
        headers: { Accept: "application/json" },
        params: {
          page: p,
          ...(s ? { search: s } : {}),
          ...(c ? { category_id: c } : {}),
        },
      });

      setItems(res.data?.data ?? []);
      setPage(res.data?.current_page ?? p);
      setLastPage(res.data?.last_page ?? 1);
    } catch (e) {
      setError(e.response?.data?.message || "Erreur chargement produits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load({ p: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      load({ p: 1, s: search, c: categoryId });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, categoryId]);

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    load({ p: 1, s: "", c: "" });
  };

  return (
    <div style={{ padding: 20, color: "white" }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <button onClick={() => navigate("/")}>Home</button>
        <button onClick={() => navigate(-1)}>Back</button>
        <button onClick={() => navigate("/cart")}>Panier ({cartCount})</button>
      </div>

      <h2>Catalogue</h2>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "12px 0" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search (ex: iphone)"
          style={{
            padding: 10,
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,.2)",
            minWidth: 220,
          }}
        />

        <input
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          placeholder="Category ID (ex: 1)"
          style={{
            padding: 10,
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,.2)",
            width: 180,
          }}
        />

        <button onClick={clearFilters} disabled={loading}>
          Clear
        </button>
      </div>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: "#fecaca" }}>{error}</p>}

      <div
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        }}
      >
        {items.map((p) => {
          const img = getImageUrl(p);

          return (
            <div
              key={p.id}
              onClick={() => navigate(`/products/${p.id}`)}
              style={{
                border: "1px solid rgba(255,255,255,.12)",
                borderRadius: 12,
                padding: 12,
                background: "rgba(255,255,255,.06)",
                cursor: "pointer",
              }}
            >
              {/* NEW: image in catalogue card */}
              {img && (
                <img
                  src={img}
                  alt={p.name}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: "100%",
                    height: 140,
                    objectFit: "cover",
                    borderRadius: 12,
                    marginBottom: 10,
                    border: "1px solid rgba(255,255,255,.12)",
                  }}
                />
              )}

              <div style={{ fontWeight: 800 }}>{p.name}</div>
              <div style={{ opacity: 0.85, marginTop: 6 }}>{p.description}</div>
              <div style={{ marginTop: 8 }}>Prix: {p.price}</div>
              <div>Stock: {p.stock}</div>
              <div style={{ marginTop: 8, opacity: 0.85 }}>
                Catégorie: {p.category?.name ?? "-"}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({
                    type: "ADD_ITEM",
                    payload: {
                      id: p.id,
                      name: p.name,
                      price: p.price,
                      // store full image URL for cart display if needed
                      image: img ?? null,
                    },
                  });
                }}
                style={{ marginTop: 10 }}
              >
                Ajouter au panier
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center" }}>
        <button
          disabled={page <= 1 || loading}
          onClick={() => load({ p: page - 1, s: search, c: categoryId })}
        >
          Prev
        </button>

        <span>
          Page {page} / {lastPage}
        </span>

        <button
          disabled={page >= lastPage || loading}
          onClick={() => load({ p: page + 1, s: search, c: categoryId })}
        >
          Next
        </button>
      </div>
    </div>
  );
}
