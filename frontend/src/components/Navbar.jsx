import { useNavigate } from "react-router-dom";
import api, { setAuthToken } from "../api";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role"); 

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

  const btn = {
    padding: "8px 14px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,.15)",
    background: "rgba(15,23,42,.9)",
    color: "#e5e7eb",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  };

  const primary = {
    ...btn,
    background: "#6366f1",
    borderColor: "transparent",
  };

  const danger = {
    ...btn,
    background: "#ef4444",
    borderColor: "transparent",
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        borderBottom: "1px solid rgba(148,163,184,.25)",
        background:
          "linear-gradient(90deg, rgba(15,23,42,.96), rgba(15,23,42,.92))",
        backdropFilter: "blur(16px)",
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "10px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        {/* Logo / Title */}
        <div
          onClick={() => navigate(token ? "/catalogue" : "/login")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 12,
              background:
                "radial-gradient(circle at 0 0,#4f46e5,#0ea5e9)",
            }}
          />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontWeight: 800, color: "white", fontSize: 16 }}>
              MagazinElAmroui
            </div>
            <div style={{ fontSize: 11, color: "rgba(148,163,184,1)" }}>
              E-commerce
            </div>
          </div>
        </div>

        {/* Links */}
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {token ? (
            <>
              <button style={btn} onClick={() => navigate("/catalogue")}>
                Catalogue
              </button>
              <button style={btn} onClick={() => navigate("/cart")}>
                Panier
              </button>
              <button style={btn} onClick={() => navigate("/orders")}>
                Mes commandes
              </button>

              {role === "admin" && (
                <>
                  <span
                    style={{
                      width: 1,
                      height: 20,
                      background: "rgba(148,163,184,.45)",
                      marginInline: 4,
                    }}
                  />

                  <button style={btn} onClick={() => navigate("/admin")}>
                    Admin
                  </button>
                  <button style={btn} onClick={() => navigate("/admin/orders")}>
                    Admin Orders
                  </button>
                  <button
                    style={btn}
                    onClick={() => navigate("/admin/categories")}
                  >
                    Admin Categories
                  </button>
                  <button
                    style={btn}
                    onClick={() => navigate("/admin/products")}
                  >
                    Admin Products
                  </button>
                  <button
                    style={btn}
                    onClick={() => navigate("/admin/users")}
                  >
                    Admin Users
                  </button>
                </>
              )}

              <button style={danger} onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button style={btn} onClick={() => navigate("/login")}>
                Login
              </button>
              <button style={primary} onClick={() => navigate("/register")}>
                Register
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
