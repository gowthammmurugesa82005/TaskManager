import { useNavigate } from "react-router-dom";

export default function Sidebar({ activeTab, setActiveTab }) {
  const navigate = useNavigate();

  const menu = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Tasks", path: "/tasks" },
    { name: "My Tasks", path: "/my-tasks" },
    { name: "Admin", path: "/admin" },
  ];

  return (
    <div style={styles.sidebar}>
      <h3 style={styles.logo}>TaskFlow</h3>

      {menu.map((item) => (
        <div
          key={item.name}
          style={{
            ...styles.item,
            background: activeTab === item.name ? "#1e293b" : "transparent",
          }}
          onClick={() => {
            setActiveTab(item.name);
            navigate(item.path);
          }}
        >
          {item.name}
        </div>
      ))}
    </div>
  );
}

const styles = {
  sidebar: {
    width: "220px",
    background: "#0f172a",
    color: "#fff",
    padding: "20px",
  },
  logo: {
    marginBottom: "20px",
  },
  item: {
    padding: "10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginBottom: "8px",
    transition: "0.2s",
  },
};