import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const BASE_URL = "http://localhost:8000";

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== passwordConfirmation) {
      setError("La confirmation du mot de passe est différente.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${BASE_URL}/api/register`,
        {
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        },
        { headers: { Accept: "application/json" } }
      );

      // Envoyer un message de succès vers la page Login
      navigate("/login", {
        state: { success: "Compte créé avec succès. Veuillez vous connecter." },
      });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Échec de l’inscription. Vérifiez les champs.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Register</h2>
        <p style={styles.sub}>Créez un nouveau compte.</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={onSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Nom</label>
            <input
              style={styles.input}
              type="text"
              value={name}
              placeholder="Votre nom"
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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

          <div style={styles.field}>
            <label style={styles.label}>Confirmer le mot de passe</label>
            <input
              style={styles.input}
              type="password"
              value={passwordConfirmation}
              placeholder="********"
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              required
            />
          </div>

          <button style={styles.btn} disabled={loading}>
            {loading ? "Création..." : "S’inscrire"}
          </button>
        </form>

        <div style={styles.row}>
          <span style={styles.muted}>Vous avez déjà un compte ?</span>
          <Link to="/login" style={styles.link}>
            Login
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
      "radial-gradient(900px 450px at 15% 20%, #22c55e 0%, transparent 55%), radial-gradient(900px 450px at 85% 30%, #7c3aed 0%, transparent 55%), linear-gradient(180deg, #0b1220 0%, #060a12 100%)",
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
