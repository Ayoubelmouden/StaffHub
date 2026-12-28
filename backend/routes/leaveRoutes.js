const express = require("express");
const {
  getAllLeaves,
  getMyLeaves,
  getSummary,
  createLeave,
  approveLeave,
  rejectLeave,
  deleteLeave,
} = require("../controllers/leaveController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", getAllLeaves);

// IMPORTANT : /me et /summary doivent être AVANT /:id
router.get("/me", getMyLeaves);
router.get("/summary", getSummary);

router.post("/", createLeave);
router.patch("/:id/approve", approveLeave);
router.patch("/:id/reject", rejectLeave);
router.delete("/:id", deleteLeave);

module.exports = router;
