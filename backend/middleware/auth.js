const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Vérifie le token JWT présent dans le cookie "token"
const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ message: "Non connecté." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "Utilisateur introuvable." });
    }

    req.user = user; // disponible dans les contrôleurs
    next();
  } catch (error) {
    return res.status(401).json({ message: "Session expirée, veuillez vous reconnecter." });
  }
};

// Restreint une route à certains rôles : authorize("admin")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé : droits insuffisants." });
    }
    next();
  };
};

module.exports = { protect, authorize };
