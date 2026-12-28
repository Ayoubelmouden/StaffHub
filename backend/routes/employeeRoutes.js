const express = require("express");
const {
  getAllEmployees,
  getEmployeeOptions,
  getPositions,
  getEmployeeById,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  exportCSV,
} = require("../controllers/employeeController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", getAllEmployees);

// IMPORTANT : ces routes fixes doivent être AVANT /:id
router.get("/options", getEmployeeOptions);
router.get("/positions", getPositions);
router.get("/export", exportCSV);

router.get("/:id", getEmployeeById);
router.post("/", addEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", authorize("admin"), deleteEmployee); // suppression : admin seulement

module.exports = router;
