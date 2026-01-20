import { useEffect, useState } from "react";
import api from "../../api";

const emptyForm = {
  category_id: "",
  name: "",
  description: "",
  price: "",
  stock: "",
};

export default function AdminProductsPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1 });
  const [page, setPage] = useState(1);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // store selected file per product id
  const [files, setFiles] = useState({});

  const loadCategories = async () => {
    const { data } = await api.get("/categories"); // public [file:1]
    setCategories(data);
  };

  const loadProducts = async (p = page) => {
    const { data } = await api.get("/products", { params: { page: p, per_page: 10 } }); // public pagination [file:1]
    setProducts(data?.data || []);
    setMeta({
      current_page: data?.current_page || 1,
      last_page: data?.last_page || 1,
    });
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts(page);
  }, [page]);

  const onChange = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      category_id: p.category_id ?? p.category?.id ?? "",
      name: p.name ?? "",
      description: p.description ?? "",
      price: p.price ?? "",
      stock: p.stock ?? "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        category_id: Number(form.category_id),
        name: form.name,
        description: form.description || null,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload); // admin [file:1]
      } else {
        await api.post("/products", payload); // admin [file:1]
      }

      resetForm();
      await loadProducts(page);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.name?.[0] ||
        err?.response?.data?.errors?.category_id?.[0] ||
        err?.response?.data?.errors?.price?.[0] ||
        err?.response?.data?.errors?.stock?.[0] ||
        "Erreur.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this product?")) return;
    setError("");
    try {
      await api.delete(`/products/${id}`); // admin [file:1]
      await loadProducts(page);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur suppression.");
    }
  };

  const uploadImage = async (productId) => {
    const file = files[productId];
    if (!file) return alert("Choisir une image d'abord.");

    setError("");
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("image", file); // backend expects "image" [file:1]

      await api.post(`/products/${productId}/image`, fd); // admin upload [file:1]

      setFiles((m) => ({ ...m, [productId]: null }));
      await loadProducts(page);
      alert("Image uploaded ✅");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.image?.[0] ||
        "Upload error.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const imageUrl = (p) => {
    // uploadImage يرجّع image_url، لكن list products يرجّع غالبًا image path
    if (p.image_url) return p.image_url;
    if (p.image) return `http://localhost:8000/storage/${p.image}`;
    return null;
  };

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto" }}>
      <h2>Admin - Products</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 10, maxWidth: 520 }}>
        <select
          value={form.category_id}
          onChange={(e) => onChange("category_id", e.target.value)}
          required
          style={{ height: 42 }}
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          value={form.name}
          onChange={(e) => onChange("name", e.target.value)}
          placeholder="Name"
          required
          style={{ height: 42, padding: "0 10px" }}
        />

        <textarea
          value={form.description}
          onChange={(e) => onChange("description", e.target.value)}
          placeholder="Description"
          rows={3}
          style={{ padding: 10 }}
        />

        <input
          value={form.price}
          onChange={(e) => onChange("price", e.target.value)}
          placeholder="Price"
          type="number"
          min="0"
          step="0.01"
          required
          style={{ height: 42, padding: "0 10px" }}
        />

        <input
          value={form.stock}
          onChange={(e) => onChange("stock", e.target.value)}
          placeholder="Stock"
          type="number"
          min="0"
          step="1"
          required
          style={{ height: 42, padding: "0 10px" }}
        />

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={loading}>
            {editingId ? "Update" : "Create"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm} disabled={loading}>
              Cancel
            </button>
          )}
        </div>

        {error && <div style={{ color: "crimson" }}>{error}</div>}
      </form>

      <hr style={{ margin: "16px 0" }} />

      <table width="100%" border="1" cellPadding="10" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th width="70">ID</th>
            <th>Name</th>
            <th>Category</th>
            <th width="110">Price</th>
            <th width="90">Stock</th>
            <th width="260">Image</th>
            <th width="220">Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.category?.name || p.category_id}</td>
              <td>{p.price}</td>
              <td>{p.stock}</td>

              <td>
                {imageUrl(p) ? (
                  <a href={imageUrl(p)} target="_blank" rel="noreferrer">
                    View
                  </a>
                ) : (
                  "—"
                )}

                <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setFiles((m) => ({ ...m, [p.id]: e.target.files?.[0] || null }))
                    }
                  />
                  <button type="button" onClick={() => uploadImage(p.id)} disabled={loading}>
                    Upload
                  </button>
                </div>
              </td>

              <td style={{ display: "flex", gap: 8 }}>
                <button onClick={() => startEdit(p)} disabled={loading}>
                  Edit
                </button>
                <button onClick={() => remove(p.id)} disabled={loading}>
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td colSpan="7" align="center">
                No products
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
        <button disabled={meta.current_page <= 1} onClick={() => setPage((x) => x - 1)}>
          Prev
        </button>
        <span>
          Page {meta.current_page} / {meta.last_page}
        </span>
        <button
          disabled={meta.current_page >= meta.last_page}
          onClick={() => setPage((x) => x + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
