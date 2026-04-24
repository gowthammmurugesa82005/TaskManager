import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import authApi from "../api/auth.api";

export default function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [hoverBtn, setHoverBtn] = useState(false);
  const [hoverGoogle, setHoverGoogle] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authApi.login(form);
      localStorage.setItem("token", res.data.accessToken);
      navigate("/dashboard");
    } catch (err) {
      alert("Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    window.location.href = "/api/v1/auth/google";
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* 🔥 APP NAME SECTION */}
        <div style={styles.brandWrapper}>
          <p style={styles.welcome}>Welcome to</p>
          <h1 style={styles.appName}>
            Tasky<span style={styles.highlight}>Tracy</span>
          </h1>
        </div>

        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to continue</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <input
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
            style={styles.input}
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={handleChange}
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              transform: hoverBtn ? "translateY(-2px)" : "none",
              boxShadow: hoverBtn
                ? "0 8px 18px rgba(0,0,0,0.2)"
                : "none",
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            onMouseEnter={() => setHoverBtn(true)}
            onMouseLeave={() => setHoverBtn(false)}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={styles.divider}>OR</div>

        <button
          onClick={handleGoogleAuth}
          style={{
            ...styles.googleBtn,
            transform: hoverGoogle ? "translateY(-2px)" : "none",
            boxShadow: hoverGoogle
              ? "0 8px 18px rgba(0,0,0,0.15)"
              : "none",
          }}
          onMouseEnter={() => setHoverGoogle(true)}
          onMouseLeave={() => setHoverGoogle(false)}
        >
          Continue with Google
        </button>

        <p style={styles.footer}>
          New here?{" "}
          <span style={styles.link} onClick={() => navigate("/register")}>
            Create account
          </span>
        </p>
      </div>
    </div>
  );
}

/* ===== STYLES ===== */
const styles = {
  page: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    fontFamily: "Arial",
  },

  card: {
    width: "360px",
    padding: "30px",
    borderRadius: "14px",
    background: "#fff",
    boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
    textAlign: "center",
  },

  /* 🔥 BRAND STYLES */
  brandWrapper: {
    marginBottom: "10px",
  },

  welcome: {
    fontSize: "12px",
    color: "#64748b",
    marginBottom: "4px",
  },

  appName: {
    fontSize: "26px",
    fontWeight: "800",
    margin: 0,
    background: "linear-gradient(90deg, #2563eb, #7c3aed)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  highlight: {
    background: "linear-gradient(90deg, #22c55e, #06b6d4)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  title: {
    marginTop: "10px",
    marginBottom: "6px",
    fontSize: "20px",
    fontWeight: "700",
  },

  subtitle: {
    marginBottom: "20px",
    fontSize: "13px",
    color: "#666",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  input: {
    padding: "11px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    outline: "none",
  },

  button: {
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    background: "#111",
    color: "#fff",
    fontWeight: "600",
    transition: "0.2s",
  },

  divider: {
    margin: "18px 0",
    fontSize: "12px",
    color: "#999",
  },

  googleBtn: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    background: "#fff",
    fontWeight: "500",
    transition: "0.2s",
  },

  footer: {
    marginTop: "14px",
    fontSize: "13px",
  },

  link: {
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: "500",
  },
};