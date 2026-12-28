const Employee = require("../models/Employee");
const Department = require("../models/Department");
const Leave = require("../models/Leave");
const Salary = require("../models/Salary");
const handleError = require("../utils/handleError");

/* ------------------------------------------------------------------ */
/* Fonctions utiles                                                    */
/* ------------------------------------------------------------------ */

// Protège la recherche contre les caractères spéciaux (ex : "(" )
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Construit le filtre MongoDB à partir de ?search=&department=&status=&position=
const buildFilter = (query) => {
  const filter = {};

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { position: regex },
    ];
  }
  if (query.department) filter.department = query.department;
  if (query.status) filter.status = query.status;
  if (query.position) filter.position = query.position;

  return filter;
};

// Garde uniquement les champs autorisés envoyés par le formulaire
const getEmployeeData = (body) => {
  return {
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    phone: body.phone,
    birthDate: body.birthDate || null,
    gender: body.gender,
    position: body.position,
    department: body.department || null,
    contractType: body.contractType,
    salary: body.salary,
    hireDate: body.hireDate || undefined,
    status: body.status,
  };
};

/* ------------------------------------------------------------------ */
/* GET /api/employees?page=1&limit=10&search=&department=&status=      */
/* ------------------------------------------------------------------ */
const getAllEmployees = async (req, res) => {
  try {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 100) limit = 100;

    const filter = buildFilter(req.query);

    const employees = await Employee.find(filter)
      .populate("department", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Employee.countDocuments(filter);

    return res.status(200).json({
      data: employees,
      pagination: { total: total, page: page, limit: limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleError(res, error, "getAllEmployees");
  }
};

/* ------------------------------------------------------------------ */
/* GET /api/employees/options : liste légère pour les menus déroulants */
/* ------------------------------------------------------------------ */
const getEmployeeOptions = async (req, res) => {
  try {
    const employees = await Employee.find({ status: { $ne: "inactive" } })
      .select("firstName lastName position")
      .sort({ lastName: 1 });

    return res.status(200).json({ data: employees });
  } catch (error) {
    return handleError(res, error, "getEmployeeOptions");
  }
};

/* ------------------------------------------------------------------ */
/* GET /api/employees/positions : liste des postes (filtre)            */
/* ------------------------------------------------------------------ */
const getPositions = async (req, res) => {
  try {
    const positions = await Employee.distinct("position");
    positions.sort();
    return res.status(200).json({ data: positions });
  } catch (error) {
    return handleError(res, error, "getPositions");
  }
};

/* ------------------------------------------------------------------ */
/* GET /api/employees/:id                                              */
/* ------------------------------------------------------------------ */
const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate("department", "name");

    if (!employee) {
      return res.status(404).json({ message: "Employé introuvable." });
    }

    return res.status(200).json({ data: employee });
  } catch (error) {
    return handleError(res, error, "getEmployeeById");
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/employees                                                 */
/* ------------------------------------------------------------------ */
const addEmployee = async (req, res) => {
  try {
    const data = getEmployeeData(req.body);

    if (!data.firstName || !data.lastName || !data.email || !data.position) {
      return res
        .status(400)
        .json({ message: "Prénom, nom, e-mail et poste sont obligatoires." });
    }

    const employee = await Employee.create(data);

    return res.status(201).json({ data: employee, message: "Employé créé avec succès." });
  } catch (error) {
    return handleError(res, error, "addEmployee");
  }
};

/* ------------------------------------------------------------------ */
/* PUT /api/employees/:id                                              */
/* ------------------------------------------------------------------ */
const updateEmployee = async (req, res) => {
  try {
    const data = getEmployeeData(req.body);

    const employee = await Employee.findByIdAndUpdate(req.params.id, data, {
      new: true, // renvoie la version modifiée
      runValidators: true, // applique les règles du modèle
    });

    if (!employee) {
      return res.status(404).json({ message: "Employé introuvable." });
    }

    return res.status(200).json({ data: employee, message: "Employé modifié avec succès." });
  } catch (error) {
    return handleError(res, error, "updateEmployee");
  }
};

/* ------------------------------------------------------------------ */
/* DELETE /api/employees/:id                                           */
/* ------------------------------------------------------------------ */
const deleteEmployee = async (req, res) => {
  try {
    const id = req.params.id;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: "Employé introuvable." });
    }

    // On nettoie les données liées à cet employé
    await Leave.deleteMany({ employee: id });
    await Salary.deleteMany({ employee: id });
    await Department.updateMany({ head: id }, { head: null });

    await Employee.findByIdAndDelete(id);

    return res.status(200).json({ message: "Employé supprimé avec succès." });
  } catch (error) {
    return handleError(res, error, "deleteEmployee");
  }
};

/* ------------------------------------------------------------------ */
/* GET /api/employees/export : fichier CSV (mêmes filtres que la liste)*/
/* ------------------------------------------------------------------ */
const cleanCSV = (value) => {
  let text = value === undefined || value === null ? "" : String(value);
  // Évite l'injection de formules dans Excel
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  // Met entre guillemets si le texte contient ; " ou un retour à la ligne
  if (/[;"\n\r]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"';
  return text;
};

const exportCSV = async (req, res) => {
  try {
    const employees = await Employee.find(buildFilter(req.query))
      .populate("department", "name")
      .sort({ lastName: 1 });

    const statusLabels = { active: "Actif", pending: "En attente", inactive: "Inactif" };

    const lines = [];
    lines.push(
      ["Prénom", "Nom", "E-mail", "Téléphone", "Poste", "Département", "Contrat", "Salaire brut", "Date d'embauche", "Statut"].join(";")
    );

    for (let i = 0; i < employees.length; i++) {
      const e = employees[i];
      const row = [
        e.firstName,
        e.lastName,
        e.email,
        e.phone,
        e.position,
        e.department ? e.department.name : "",
        e.contractType,
        e.salary,
        e.hireDate ? e.hireDate.toISOString().slice(0, 10) : "",
        statusLabels[e.status],
      ];
      lines.push(row.map(cleanCSV).join(";"));
    }

    // \uFEFF = BOM : permet à Excel d'afficher correctement les accents
    const csv = "\uFEFF" + lines.join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="employes.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    return handleError(res, error, "exportCSV");
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeOptions,
  getPositions,
  getEmployeeById,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  exportCSV,
};
