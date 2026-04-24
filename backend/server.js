const app = require("./app");
require("dotenv").config();

const PORT = process.env.PORT || 5000;

// IMPORTANT: bind to all interfaces (fixes frontend access issues in some setups)
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});