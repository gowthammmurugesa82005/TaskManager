import { useState } from "react";
import { useNavigate } from "react-router-dom";
import authApi from "../api/auth.api";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    role: "MEMBER", // ✅ DEFAULT ROLE
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authApi.register(form); // ✅ role included
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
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
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Start managing your work easily</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            name="organizationName"
            placeholder="Organization Name"
            onChange={handleChange}
            required
            style={styles.input}
          />

          <input
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
            required
            style={styles.input}
          />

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

          {/* ✅ ROLE SELECTION */}
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="MEMBER">Member</option>
            <option value="MANAGER">Manager</option>
            <option value="ADMIN">Admin</option>
          </select>

          <button type="submit" style={styles.primaryBtn}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <div style={styles.divider}>OR</div>

        <button style={styles.googleBtn} onClick={handleGoogleAuth}>
          Continue with Google
        </button>

        <p style={styles.footer}>
          Already have an account?{" "}
          <span style={styles.link} onClick={() => navigate("/login")}>
            Sign in
          </span>
        </p>
      </div>
    </div>
  );
}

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
    width: "380px",
    padding: "30px",
    borderRadius: "14px",
    background: "#fff",
    boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
    textAlign: "center",
  },

  title: {
    fontSize: "22px",
    fontWeight: "700",
    marginBottom: "5px",
  },

  subtitle: {
    fontSize: "13px",
    color: "#666",
    marginBottom: "18px",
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
    fontSize: "14px",
  },

  primaryBtn: {
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    background: "#111",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },

  googleBtn: {
    padding: "12px",
    width: "100%",
    borderRadius: "8px",
    border: "1px solid #ddd",
    background: "#fff",
    cursor: "pointer",
  },

  divider: {
    margin: "15px 0",
    fontSize: "12px",
    color: "#999",
  },

  footer: {
    marginTop: "12px",
    fontSize: "13px",
  },

  link: {
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: "500",
  },
};