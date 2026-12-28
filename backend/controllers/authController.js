const jwt = require("jsonwebtoken");
const User = require("../models/User");
const handleError = require("../utils/handleError");

// Création du token JWT
const createToken = (user, remember) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: remember ? "7d" : "1d",
  });
};

// Options du cookie qui contient le token
const cookieOptions = (remember) => {
  const options = {
    httpOnly: true, // le JavaScript du navigateur ne peut pas lire le cookie
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true", // mettre true si le site est en HTTPS
  };
  if (remember) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 jours
  }
  return options; // sans maxAge, le cookie disparaît à la fermeture du navigateur
};

/* POST /api/auth/login */
const login = async (req, res) => {
  try {
    const { email, password, remember } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "E-mail et mot de passe obligatoires." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Adresse e-mail ou mot de passe incorrect." });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Adresse e-mail ou mot de passe incorrect." });
    }

    const token = createToken(user, remember);
    res.cookie("token", token, cookieOptions(remember));

    return res.status(200).json({
      data: { id: user._id, name: user.name, email: user.email, role: user.role },
      message: "Connexion réussie.",
    });
  } catch (error) {
    return handleError(res, error, "login");
  }
};

/* GET /api/auth/me : renvoie l'utilisateur connecté */
const me = async (req, res) => {
  return res.status(200).json({
    data: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
  });
};

/* POST /api/auth/logout */
const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
  });
  return res.status(200).json({ message: "Déconnexion réussie." });
};

module.exports = { login, me, logout };
