const path = require("path");
const fs = require("fs");
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const User = require("./models/User");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// ----- Routes de l'API -----
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/employees", require("./routes/employeeRoutes"));
app.use("/api/departments", require("./routes/departmentRoutes"));
app.use("/api/leaves", require("./routes/leaveRoutes"));
app.use("/api/salaries", require("./routes/salaryRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));

// Route /api inconnue
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Route introuvable." });
});

// ----- Site React (après "npm run build" dans le dossier frontend) -----
const buildPath = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(buildPath, "index.html"));
  });
}

// Erreurs inattendues (ex : JSON invalide)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: "Requête invalide." });
});

const createDefaultAdmin = async () => {
  const count = await User.countDocuments();
  if (count === 0) {
    await User.create({
      name: "Administrateur",
      email: "admin@staffhub.fr",
      password: "admin123",
      role: "admin",
    });
  }    
  console.log("Compte administrateur créé : admin@staffhub.fr / admin123");

};

const start = async () => {
  await connectDB();
  await createDefaultAdmin();

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log("Serveur démarré sur http://localhost:" + port);
  });
};

start();
