const User = require("../models/User");
const Setting = require("../models/Setting");
const handleError = require("../utils/handleError");

/* PUT /api/settings/profile   body : { name, email } */
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Nom et e-mail obligatoires." });
    }

    // L'e-mail ne doit pas appartenir à un autre utilisateur
    const other = await User.findOne({ email: email.toLowerCase().trim() });
    if (other && String(other._id) !== String(req.user._id)) {
      return res.status(409).json({ message: "Cet e-mail est déjà utilisé." });
    }

    const user = await User.findById(req.user._id);
    user.name = name;
    user.email = email;
    await user.save();

    return res.status(200).json({
      data: { id: user._id, name: user.name, email: user.email, role: user.role },
      message: "Profil mis à jour.",
    });
  } catch (error) {
    return handleError(res, error, "updateProfile");
  }
};

/* PUT /api/settings/password   body : { currentPassword, newPassword } */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Ancien et nouveau mot de passe obligatoires." });
    }

    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "L'ancien mot de passe est incorrect." });
    }

    user.password = newPassword; // sera hashé automatiquement
    await user.save();

    return res.status(200).json({ message: "Mot de passe modifié avec succès." });
  } catch (error) {
    return handleError(res, error, "changePassword");
  }
};

/* GET /api/settings/company */
const getCompany = async (req, res) => {
  try {
    let setting = await Setting.findOne();
    if (!setting) setting = await Setting.create({});

    return res.status(200).json({ data: setting });
  } catch (error) {
    return handleError(res, error, "getCompany");
  }
};

/* PUT /api/settings/company (admin) */
const updateCompany = async (req, res) => {
  try {
    let setting = await Setting.findOne();
    if (!setting) setting = await Setting.create({});

    const { companyName, address, siret, email, phone, deductionRate } = req.body;
    if (companyName !== undefined) setting.companyName = companyName;
    if (address !== undefined) setting.address = address;
    if (siret !== undefined) setting.siret = siret;
    if (email !== undefined) setting.email = email;
    if (phone !== undefined) setting.phone = phone;
    if (deductionRate !== undefined) setting.deductionRate = deductionRate;

    await setting.save();

    return res.status(200).json({ data: setting, message: "Informations de l'entreprise enregistrées." });
  } catch (error) {
    return handleError(res, error, "updateCompany");
  }
};

/* GET /api/settings/users (admin) */
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    return res.status(200).json({ data: users });
  } catch (error) {
    return handleError(res, error, "getUsers");
  }
};

/* POST /api/settings/users (admin)   body : { name, email, password, role } */
const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Nom, e-mail et mot de passe obligatoires." });
    }

    const user = await User.create({ name, email, password, role });

    return res.status(201).json({
      data: { id: user._id, name: user.name, email: user.email, role: user.role },
      message: "Utilisateur créé avec succès.",
    });
  } catch (error) {
    return handleError(res, error, "createUser");
  }
};

/* DELETE /api/settings/users/:id (admin) */
const deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte." });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    return res.status(200).json({ message: "Utilisateur supprimé." });
  } catch (error) {
    return handleError(res, error, "deleteUser");
  }
};

module.exports = {
  updateProfile,
  changePassword,
  getCompany,
  updateCompany,
  getUsers,
  createUser,
  deleteUser,
};
