const express = require("express");
const {
  updateProfile,
  changePassword,
  getCompany,
  updateCompany,
  getUsers,
  createUser,
  deleteUser,
} = require("../controllers/settingsController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// Pour tous les utilisateurs connectés
router.put("/profile", updateProfile);
router.put("/password", changePassword);
router.get("/company", getCompany);

// Réservé à l'administrateur
router.put("/company", authorize("admin"), updateCompany);
router.get("/users", authorize("admin"), getUsers);
router.post("/users", authorize("admin"), createUser);
router.delete("/users/:id", authorize("admin"), deleteUser);

module.exports = router;
