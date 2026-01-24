import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api, { setAuthToken } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (location.state?.success) {
      setSuccess(location.state.success);
      // Nettoyer le state pour éviter de réafficher le message après un rechargement
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1) login -> token
      const res = await api.post("/login", { email, password });
      const token = res.data?.access_token;

      if (!token) {
        throw new Error("Le access_token n’a pas été renvoyé par le backend.");
      }

      // 2) store token + set Authorization header globally (Bearer)
      localStorage.setItem("token", token);
      setAuthToken(token); // sets api.defaults.headers.common.Authorization [web:673]

      // 3) fetch current user -> role (admin/user)
      let role = "user";
      try {
        const meRes = await api.get("/me"); // protected route [file:1]
        role = meRes.data?.role || "user";
      } catch (e2) {
        role = "user";
      }
      localStorage.setItem("role", role);

      // 4) redirect
      if (role === "admin") navigate("/admin/dashboard");
      else navigate("/catalogue");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        (err?.response?.status === 401
          ? "Email ou mot de passe incorrect."
          : "Échec de la connexion.");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Login</h2>
        <p style={styles.sub}>Entrez votre email et votre mot de passe.</p>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={onSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              value={email}
              placeholder="ex : user@mail.com"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <input
              style={styles.input}
              type="password"
              value={password}
              placeholder="********"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button style={styles.btn} disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div style={styles.row}>
          <span style={styles.muted}>Vous n’avez pas de compte ?</span>
          <Link to="/register" style={styles.link}>
            S’inscrire
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    background:
      "radial-gradient(900px 450px at 15% 20%, #1d4ed8 0%, transparent 55%), radial-gradient(900px 450px at 85% 30%, #7c3aed 0%, transparent 55%), linear-gradient(180deg, #0b1220 0%, #060a12 100%)",
  },
  card: {
    width: "min(420px, 100%)",
    background: "rgba(255,255,255,.06)",
    border: "1px solid rgba(255,255,255,.12)",
    borderRadius: 16,
    padding: 22,
    color: "#e5e7eb",
    boxShadow: "0 10px 30px rgba(0,0,0,.35)",
    backdropFilter: "blur(10px)",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
  },
  title: { margin: "0 0 6px", fontWeight: 800 },
  sub: { margin: "0 0 16px", color: "#9ca3af", fontSize: 14 },
  field: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 },
  label: { fontSize: 13, color: "#9ca3af" },
  input: {
    height: 42,
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,.12)",
    background: "rgba(0,0,0,.25)",
    color: "#e5e7eb",
    padding: "0 12px",
    outline: "none",
  },
  btn: {
    width: "100%",
    height: 44,
    borderRadius: 12,
    border: "none",
    background: "#6366f1",
    color: "white",
    fontWeight: 800,
    cursor: "pointer",
    marginTop: 6,
  },
  success: {
    background: "rgba(34,197,94,.14)",
    border: "1px solid rgba(34,197,94,.30)",
    color: "#86efac",
    padding: "10px 12px",
    borderRadius: 12,
    marginBottom: 12,
    fontSize: 14,
  },
  error: {
    background: "rgba(239,68,68,.14)",
    border: "1px solid rgba(239,68,68,.30)",
    color: "#fecaca",
    padding: "10px 12px",
    borderRadius: 12,
    marginBottom: 12,
    fontSize: 14,
  },
  row: { display: "flex", justifyContent: "space-between", marginTop: 12 },
  muted: { color: "#9ca3af", fontSize: 14 },
  link: { color: "#c7d2fe", textDecoration: "none", fontWeight: 700 },
};
