import { useNavigate } from "react-router-dom";
import api, { setAuthToken } from "../api";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); // "admin" أو "user"

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch (e) {
      // ignore
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      setAuthToken(null);
      navigate("/login");
    }
  };

  return (
    <div style={{ display: "flex", gap: 10, padding: 12, flexWrap: "wrap" }}>
      {token ? (
        <>
          <button onClick={() => navigate("/catalogue")}>Catalogue</button>
          <button onClick={() => navigate("/cart")}>Panier</button>
          <button onClick={() => navigate("/orders")}>Mes commandes</button>

          {role === "admin" && (
            <>
              <button onClick={() => navigate("/admin")}>Admin</button>
              <button onClick={() => navigate("/admin/orders")}>Admin Orders</button>

              {/* FE18 */}
              <button onClick={() => navigate("/admin/categories")}>Admin Categories</button>
              <button onClick={() => navigate("/admin/products")}>Admin Products</button>

              {/* FE19 (كي تكملها) */}
              <button onClick={() => navigate("/admin/users")}>Admin Users</button>
            </>
          )}

          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <button onClick={() => navigate("/login")}>Login</button>
          <button onClick={() => navigate("/register")}>Register</button>
        </>
      )}
    </div>
  );
}
