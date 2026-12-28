const PDFDocument = require("pdfkit");
const Salary = require("../models/Salary");
const Employee = require("../models/Employee");
const Setting = require("../models/Setting");
const handleError = require("../utils/handleError");

const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

// Mois et année demandés (mois en cours par défaut)
const getPeriod = (source) => {
  const now = new Date();
  const month = Number(source.month) || now.getMonth() + 1;
  const year = Number(source.year) || now.getFullYear();
  return { month: month, year: year };
};

/* GET /api/salaries?month=12&year=2026&status=pending */
const getAllSalaries = async (req, res) => {
  try {
    const period = getPeriod(req.query);
    const filter = { month: period.month, year: period.year };
    if (req.query.status) filter.status = req.query.status;

    const salaries = await Salary.find(filter)
      .populate("employee", "firstName lastName position")
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: salaries });
  } catch (error) {
    return handleError(res, error, "getAllSalaries");
  }
};

/* GET /api/salaries/summary?month=12&year=2026 : les 4 cartes de la page */
const getSummary = async (req, res) => {
  try {
    const period = getPeriod(req.query);
    const salaries = await Salary.find({ month: period.month, year: period.year });

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    let paidCount = 0;

    for (let i = 0; i < salaries.length; i++) {
      const s = salaries[i];
      totalGross = totalGross + s.baseSalary + s.bonuses;
      totalDeductions = totalDeductions + s.deductions;
      totalNet = totalNet + s.netSalary;
      if (s.status === "paid") paidCount = paidCount + 1;
    }

    return res.status(200).json({
      data: {
        totalGross: totalGross,
        totalDeductions: totalDeductions,
        totalNet: totalNet,
        paidCount: paidCount,
        totalCount: salaries.length,
      },
    });
  } catch (error) {
    return handleError(res, error, "getSummary");
  }
};

/* POST /api/salaries/generate   body : { month, year } */
const generateSalaries = async (req, res) => {
  try {
    const month = Number(req.body.month);
    const year = Number(req.body.year);

    if (!month || month < 1 || month > 12 || !year) {
      return res.status(400).json({ message: "Mois (1 à 12) et année obligatoires." });
    }

    const employees = await Employee.find({ status: "active" });
    if (employees.length === 0) {
      return res.status(404).json({ message: "Aucun employé actif." });
    }

    // Taux de retenues défini dans les paramètres de l'entreprise
    let setting = await Setting.findOne();
    if (!setting) setting = await Setting.create({});
    const rate = setting.deductionRate;

    let created = 0;
    let skipped = 0;

    for (let i = 0; i < employees.length; i++) {
      const emp = employees[i];

      // Si la fiche du mois existe déjà, on ne la recrée pas
      const exists = await Salary.findOne({ employee: emp._id, month: month, year: year });
      if (exists) {
        skipped = skipped + 1;
        continue;
      }

      const deductions = Math.round((emp.salary * rate) / 100);

      await Salary.create({
        employee: emp._id,
        month: month,
        year: year,
        baseSalary: emp.salary,
        bonuses: 0,
        deductions: deductions,
        netSalary: emp.salary - deductions,
      });
      created = created + 1;
    }

    return res.status(201).json({
      data: { created: created, skipped: skipped },
      message: created + " fiche(s) créée(s), " + skipped + " déjà existante(s).",
    });
  } catch (error) {
    return handleError(res, error, "generateSalaries");
  }
};

/* PUT /api/salaries/:id   body : { bonuses, deductions } */
const updateSalary = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id);
    if (!salary) {
      return res.status(404).json({ message: "Fiche de paie introuvable." });
    }
    if (salary.status === "paid") {
      return res.status(409).json({ message: "Cette fiche est déjà payée, elle ne peut plus être modifiée." });
    }

    let bonuses = salary.bonuses;
    let deductions = salary.deductions;
    if (req.body.bonuses !== undefined) bonuses = Number(req.body.bonuses);
    if (req.body.deductions !== undefined) deductions = Number(req.body.deductions);

    if (isNaN(bonuses) || isNaN(deductions) || bonuses < 0 || deductions < 0) {
      return res.status(400).json({ message: "Les montants doivent être des nombres positifs." });
    }

    const netSalary = salary.baseSalary + bonuses - deductions;
    if (netSalary < 0) {
      return res.status(400).json({ message: "Les retenues dépassent le salaire." });
    }

    salary.bonuses = bonuses;
    salary.deductions = deductions;
    salary.netSalary = netSalary;
    await salary.save();

    return res.status(200).json({ data: salary, message: "Fiche de paie modifiée." });
  } catch (error) {
    return handleError(res, error, "updateSalary");
  }
};

/* PATCH /api/salaries/:id/pay */
const markAsPaid = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id);
    if (!salary) {
      return res.status(404).json({ message: "Fiche de paie introuvable." });
    }
    if (salary.status === "paid") {
      return res.status(400).json({ message: "Cette fiche est déjà payée." });
    }

    salary.status = "paid";
    salary.paidAt = new Date();
    await salary.save();

    return res.status(200).json({ data: salary, message: "Fiche marquée comme payée." });
  } catch (error) {
    return handleError(res, error, "markAsPaid");
  }
};

/* GET /api/salaries/:id/payslip : fiche de paie en PDF */
const downloadPayslip = async (req, res) => {
  try {
    const salary = await Salary.findById(req.params.id).populate(
      "employee",
      "firstName lastName email position"
    );
    if (!salary || !salary.employee) {
      return res.status(404).json({ message: "Fiche de paie introuvable." });
    }

    let company = await Setting.findOne();
    if (!company) company = await Setting.create({});

    const emp = salary.employee;
    const period = MONTHS[salary.month - 1] + " " + salary.year;
    const gross = salary.baseSalary + salary.bonuses;
    const money = (amount) => amount.toFixed(2).replace(".", ",") + " €";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="fiche-de-paie-' + salary.year + "-" + salary.month + '.pdf"'
    );

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    doc.pipe(res);

    // En-tête de l'entreprise
    doc.rect(0, 0, doc.page.width, 95).fill("#4F46E5");
    doc.fillColor("#FFFFFF").fontSize(22).text(company.companyName, 50, 28);
    doc.fontSize(10).text(company.address + "  -  SIRET : " + company.siret, 50, 58);

    // Titre et employé
    doc.fillColor("#111827").fontSize(16).text("Fiche de paie - " + period, 50, 125);
    doc.fontSize(10).fillColor("#4B5563").text("Employé", 50, 160);
    doc.fontSize(13).fillColor("#111827").text(emp.firstName + " " + emp.lastName, 50, 175);
    doc.fontSize(10).fillColor("#4B5563").text(emp.position + "  -  " + emp.email, 50, 194);

    // Tableau des montants
    const addRow = (label, amount, y, color) => {
      doc.fontSize(11).fillColor("#111827").text(label, 50, y);
      doc.fillColor(color || "#111827").text(amount, 350, y, { width: 195, align: "right" });
      doc.moveTo(50, y + 20).lineTo(545, y + 20).strokeColor("#E5E7EB").stroke();
    };

    addRow("Salaire de base", money(salary.baseSalary), 240);
    addRow("Primes", money(salary.bonuses), 270);
    addRow("Salaire brut", money(gross), 300);
    addRow("Cotisations et retenues", "- " + money(salary.deductions), 330, "#B91C1C");

    // Net à payer
    doc.roundedRect(50, 380, 495, 56, 8).fill("#EEF2FF");
    doc.fillColor("#312E81").fontSize(13).text("Net à payer", 70, 400);
    doc.fontSize(18).text(money(salary.netSalary), 300, 397, { width: 225, align: "right" });

    // Statut
    const statusText = salary.status === "paid" ? "Statut : payé" : "Statut : en attente de paiement";
    doc.fillColor("#4B5563").fontSize(10).text(statusText, 50, 460);

    doc.end();
  } catch (error) {
    console.error("Erreur downloadPayslip :", error);
    if (!res.headersSent) {
      return handleError(res, error, "downloadPayslip");
    }
  }
};

module.exports = {
  getAllSalaries,
  getSummary,
  generateSalaries,
  updateSalary,
  markAsPaid,
  downloadPayslip,
};
