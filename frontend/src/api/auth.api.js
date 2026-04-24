import axios from "./axiosInstance";

// ✅ Auth API wrapper (default export)
const authApi = {
  // Login user
  login: (data) => {
    return axios.post("/auth/login", data);
  },

  // Register user + organization
  register: (data) => {
    return axios.post("/auth/register", data);
  },

  // Google OAuth redirect (optional helper)
  googleLogin: () => {
    window.location.href =
      "http://localhost:5000/api/v1/auth/google";
  },

  // Logout (optional if you implement backend route later)
  logout: () => {
    localStorage.removeItem("token");
    return Promise.resolve();
  },
};

export default authApi;