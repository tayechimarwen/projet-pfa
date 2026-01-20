import { useEffect, useState } from "react";
import api from "../../api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // NEW: normalize role for list (if API doesn't return role) [file:1]
  const getUserRole = (u) => {
    if (!u) return "-";
    if (u.role) return u.role;
    if (u.is_admin === true || u.is_admin === 1) return "admin";
    if (u.isAdmin === true || u.isAdmin === 1) return "admin";
    return "user";
  };

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/users"); // admin [file:1]
      setUsers(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur chargement users.");
    } finally {
      setLoading(false);
    }
  };

  const loadUser = async (id) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/admin/users/${id}`); // admin [file:1]
      setSelected(data);
      setSelectedId(id);
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur chargement user.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: "0 auto", color: "white" }}>
      <h2>Admin - Users</h2>

      {error && <div style={{ color: "#fecaca", marginBottom: 12 }}>{error}</div>}
      {loading && <div style={{ marginBottom: 12 }}>Loading...</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 0.6fr", gap: 12 }}>
        <div
          style={{
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 12,
            padding: 12,
            background: "rgba(255,255,255,.06)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontWeight: 800 }}>Users</div>
            <button onClick={loadUsers} disabled={loading}>
              Refresh
            </button>
          </div>

          <table width="100%" border="1" cellPadding="10" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th width="70">ID</th>
                <th>Name</th>
                <th>Email</th>
                <th width="120">Role</th>
                <th width="120">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  style={{
                    background: selectedId === u.id ? "rgba(99,102,241,.18)" : "transparent",
                  }}
                >
                  <td>{u.id}</td>
                  <td>{u.name ?? "-"}</td>
                  <td>{u.email ?? "-"}</td>
                  <td>{getUserRole(u)}</td>
                  <td>
                    <button onClick={() => loadUser(u.id)} disabled={loading}>
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5" align="center">
                    No users
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            border: "1px solid rgba(255,255,255,.12)",
            borderRadius: 12,
            padding: 12,
            background: "rgba(255,255,255,.06)",
            minHeight: 200,
          }}
        >
          <div style={{ fontWeight: 800, marginBottom: 10 }}>Details</div>

          {!selected && <div style={{ opacity: 0.8 }}>Select a user.</div>}

          {selected && (
            <div style={{ display: "grid", gap: 8 }}>
              <div>
                <span style={{ opacity: 0.75 }}>ID: </span>
                {selected.id}
              </div>
              <div>
                <span style={{ opacity: 0.75 }}>Name: </span>
                {selected.name ?? "-"}
              </div>
              <div>
                <span style={{ opacity: 0.75 }}>Email: </span>
                {selected.email ?? "-"}
              </div>
              <div>
                <span style={{ opacity: 0.75 }}>Role: </span>
                {selected.role ?? getUserRole(selected)}
              </div>
              <div>
                <span style={{ opacity: 0.75 }}>Created: </span>
                {selected.created_at ?? "-"}
              </div>

              <hr style={{ borderColor: "rgba(255,255,255,.12)", margin: "8px 0" }} />

              <div style={{ fontWeight: 800 }}>Orders</div>

              {Array.isArray(selected.orders) && selected.orders.length > 0 ? (
                <div style={{ display: "grid", gap: 6 }}>
                  {selected.orders.map((o) => (
                    <div
                      key={o.id}
                      style={{
                        border: "1px solid rgba(255,255,255,.12)",
                        borderRadius: 10,
                        padding: 10,
                        background: "rgba(255,255,255,.04)",
                      }}
                    >
                      <div>
                        <span style={{ opacity: 0.75 }}>Order # </span>
                        {o.id}
                      </div>
                      <div>
                        <span style={{ opacity: 0.75 }}>Status: </span>
                        {o.status ?? "-"}
                      </div>
                      <div>
                        <span style={{ opacity: 0.75 }}>Total: </span>
                        {o.total ?? "-"}
                      </div>
                      <div>
                        <span style={{ opacity: 0.75 }}>Date: </span>
                        {o.created_at ?? "-"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ opacity: 0.8 }}>No orders (or API not returning orders).</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
