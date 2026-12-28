const Leave = require("../models/Leave");
const Employee = require("../models/Employee");
const handleError = require("../utils/handleError");
const { countDays } = require("../utils/dates");

/* GET /api/leaves?status=&type=&employee= : toutes les demandes */
const getAllLeaves = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.employee) filter.employee = req.query.employee;

    const leaves = await Leave.find(filter)
      .populate("employee", "firstName lastName position")
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: leaves });
  } catch (error) {
    return handleError(res, error, "getAllLeaves");
  }
};

/* GET /api/leaves/me : les demandes saisies par l'utilisateur connecté */
const getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ createdBy: req.user._id })
      .populate("employee", "firstName lastName position")
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: leaves });
  } catch (error) {
    return handleError(res, error, "getMyLeaves");
  }
};

/* GET /api/leaves/summary : nombre de demandes par statut */
const getSummary = async (req, res) => {
  try {
    const pending = await Leave.countDocuments({ status: "pending" });
    const approved = await Leave.countDocuments({ status: "approved" });
    const rejected = await Leave.countDocuments({ status: "rejected" });

    return res.status(200).json({ data: { pending, approved, rejected } });
  } catch (error) {
    return handleError(res, error, "getSummary");
  }
};

/* POST /api/leaves */
const createLeave = async (req, res) => {
  try {
    const { employee, type, startDate, endDate, reason } = req.body;

    if (!employee || !type || !startDate || !endDate) {
      return res.status(400).json({ message: "Employé, type et dates sont obligatoires." });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({ message: "La date de fin doit être après la date de début." });
    }

    const employeeExists = await Employee.findById(employee);
    if (!employeeExists) {
      return res.status(404).json({ message: "Employé introuvable." });
    }

    const leave = await Leave.create({
      employee: employee,
      type: type,
      startDate: startDate,
      endDate: endDate,
      days: countDays(startDate, endDate),
      reason: reason,
      createdBy: req.user._id,
    });

    return res.status(201).json({ data: leave, message: "Demande de congé enregistrée." });
  } catch (error) {
    return handleError(res, error, "createLeave");
  }
};

/* PATCH /api/leaves/:id/approve */
const approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Demande introuvable." });
    }
    if (leave.status !== "pending") {
      return res.status(409).json({ message: "Cette demande a déjà été traitée." });
    }

    leave.status = "approved";
    await leave.save();

    return res.status(200).json({ data: leave, message: "Demande approuvée." });
  } catch (error) {
    return handleError(res, error, "approveLeave");
  }
};

/* PATCH /api/leaves/:id/reject   body : { reason } */
const rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Demande introuvable." });
    }
    if (leave.status !== "pending") {
      return res.status(409).json({ message: "Cette demande a déjà été traitée." });
    }

    leave.status = "rejected";
    leave.rejectReason = req.body.reason || "";
    await leave.save();

    return res.status(200).json({ data: leave, message: "Demande refusée." });
  } catch (error) {
    return handleError(res, error, "rejectLeave");
  }
};

/* DELETE /api/leaves/:id : annuler une demande en attente */
const deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Demande introuvable." });
    }
    if (leave.status !== "pending") {
      return res.status(409).json({ message: "Seules les demandes en attente peuvent être annulées." });
    }

    await Leave.findByIdAndDelete(leave._id);

    return res.status(200).json({ message: "Demande annulée." });
  } catch (error) {
    return handleError(res, error, "deleteLeave");
  }
};

module.exports = {
  getAllLeaves,
  getMyLeaves,
  getSummary,
  createLeave,
  approveLeave,
  rejectLeave,
  deleteLeave,
};
