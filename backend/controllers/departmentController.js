const Department = require("../models/Department");
const Employee = require("../models/Employee");
const handleError = require("../utils/handleError");

/* GET /api/departments : liste avec le responsable et le nombre d'employés */
const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("head", "firstName lastName")
      .sort({ name: 1 });

    const result = [];
    for (let i = 0; i < departments.length; i++) {
      const dept = departments[i].toObject();
      dept.employeeCount = await Employee.countDocuments({ department: dept._id });
      result.push(dept);
    }

    return res.status(200).json({ data: result });
  } catch (error) {
    return handleError(res, error, "getAllDepartments");
  }
};

/* GET /api/departments/:id/employees : employés d'un département */
const getDepartmentEmployees = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: "Département introuvable." });
    }

    const employees = await Employee.find({ department: department._id })
      .select("firstName lastName position status email")
      .sort({ lastName: 1 });

    return res.status(200).json({ data: employees });
  } catch (error) {
    return handleError(res, error, "getDepartmentEmployees");
  }
};

/* POST /api/departments */
const createDepartment = async (req, res) => {
  try {
    const { name, description, head } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Le nom du département est obligatoire." });
    }

    const exists = await Department.findOne({ name: name.trim() });
    if (exists) {
      return res.status(409).json({ message: "Ce département existe déjà." });
    }

    const department = await Department.create({
      name: name,
      description: description,
      head: head || null,
    });

    return res.status(201).json({ data: department, message: "Département créé avec succès." });
  } catch (error) {
    return handleError(res, error, "createDepartment");
  }
};

/* PUT /api/departments/:id */
const updateDepartment = async (req, res) => {
  try {
    const { name, description, head } = req.body;

    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: "Département introuvable." });
    }

    // Si le nom change, on vérifie qu'il n'est pas déjà pris
    if (name && name.trim() !== department.name) {
      const exists = await Department.findOne({ name: name.trim() });
      if (exists) {
        return res.status(409).json({ message: "Ce nom est déjà utilisé." });
      }
      department.name = name;
    }

    if (description !== undefined) department.description = description;
    if (head !== undefined) department.head = head || null;

    await department.save();

    return res.status(200).json({ data: department, message: "Département modifié avec succès." });
  } catch (error) {
    return handleError(res, error, "updateDepartment");
  }
};

/* DELETE /api/departments/:id */
const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: "Département introuvable." });
    }

    // On refuse la suppression s'il reste des employés dedans
    const count = await Employee.countDocuments({ department: department._id });
    if (count > 0) {
      return res.status(409).json({
        message: "Impossible de supprimer : ce département contient encore " + count + " employé(s).",
      });
    }

    await Department.findByIdAndDelete(department._id);

    return res.status(200).json({ message: "Département supprimé avec succès." });
  } catch (error) {
    return handleError(res, error, "deleteDepartment");
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentEmployees,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
