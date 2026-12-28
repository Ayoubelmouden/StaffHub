const express = require("express");
const {
  getAllDepartments,
  getDepartmentEmployees,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", getAllDepartments);
router.get("/:id/employees", getDepartmentEmployees);
router.post("/", createDepartment);
router.put("/:id", updateDepartment);
router.delete("/:id", authorize("admin"), deleteDepartment); // suppression : admin seulement

module.exports = router;
