export default function Navbar() {
  return (
    <div style={styles.nav}>
      <div>Multi-Tenant Task System</div>

      <div style={styles.right}>
        <select style={styles.select}>
          <option>Org A</option>
          <option>Org B</option>
        </select>

        <div style={styles.user}>👤 User</div>
      </div>
    </div>
  );
}

const styles = {
  nav: {
    height: "60px",
    background: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },
  right: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
  },
  select: {
    padding: "6px",
  },
  user: {
    padding: "6px 10px",
    background: "#f1f5f9",
    borderRadius: "6px",
  },
};