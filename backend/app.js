const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const passport = require("passport");
require("./config/google.strategy");

const authRoutes = require("./routes/v1/auth.routes");
const testRoutes = require("./routes/v1/test.routes");
const taskRoutes = require("./routes/v1/task.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();

// =======================
// CORE MIDDLEWARE
// =======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(helmet());
app.use(morgan("dev"));

// =======================
// PASSPORT INIT (IMPORTANT)
// =======================
app.use(passport.initialize());

// =======================
// HEALTH CHECK
// =======================
app.get("/", (req, res) => {
  res.send("API is running...");
});

// =======================
// ROUTES
// =======================
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/test", testRoutes);
app.use("/api/v1/tasks", taskRoutes);

// Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// =======================
// GLOBAL ERROR HANDLER
// =======================
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.message);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

module.exports = app;