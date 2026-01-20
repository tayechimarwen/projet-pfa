import { useEffect, useState } from "react";
import api from "../../api"; 

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const { data } = await api.get("/categories"); // public list [file:1]
    setCategories(data);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name }); // admin [file:1]
      } else {
        await api.post("/categories", { name }); // admin [file:1]
      }
      setName("");
      setEditingId(null);
      await load();
    } catch (err) {
      // Laravel validation يرجّع errors object عادة [file:1]
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.name?.[0] ||
        "Erreur.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setName(c.name);
    setError("");
  };

  const cancel = () => {
    setEditingId(null);
    setName("");
    setError("");
  };

  const remove = async (id) => {
    if (!confirm("Delete this category?")) return;
    setError("");
    try {
      await api.delete(`/categories/${id}`); // admin [file:1]
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur suppression.");
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <h2>Admin - Categories</h2>

      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          required
          style={{ flex: 1, height: 40, padding: "0 10px" }}
        />
        <button disabled={loading} type="submit">
          {editingId ? "Update" : "Create"}
        </button>
        {editingId && (
          <button type="button" onClick={cancel}>
            Cancel
          </button>
        )}
      </form>

      {error && (
        <div style={{ marginBottom: 12, color: "crimson" }}>
          {error}
        </div>
      )}

      <table width="100%" border="1" cellPadding="10" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th width="80">ID</th>
            <th>Name</th>
            <th width="220">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td style={{ display: "flex", gap: 8 }}>
                <button onClick={() => startEdit(c)}>Edit</button>
                <button onClick={() => remove(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {categories.length === 0 && (
            <tr>
              <td colSpan="3" align="center">
                No categories
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
