const express = require("express");
const {
  getAllSalaries,
  getSummary,
  generateSalaries,
  updateSalary,
  markAsPaid,
  downloadPayslip,
} = require("../controllers/salaryController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// La paie est réservée à l'admin et aux RH
router.use(protect);
router.use(authorize("admin", "rh"));

router.get("/", getAllSalaries);
router.get("/summary", getSummary); // avant /:id
router.post("/generate", generateSalaries);
router.put("/:id", updateSalary);
router.patch("/:id/pay", markAsPaid);
router.get("/:id/payslip", downloadPayslip);

module.exports = router;
