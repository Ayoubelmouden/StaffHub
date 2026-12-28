// Données de démonstration : npm run seed
// Ne fait rien si des employés existent déjà.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Employee = require("./models/Employee");
const Department = require("./models/Department");
const Leave = require("./models/Leave");
const Salary = require("./models/Salary");
const Setting = require("./models/Setting");
const { countDays } = require("./utils/dates");

// Date "AAAA-MM-JJ" située n jours avant ou après aujourd'hui
const dayFromToday = (n) => {
  return new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
};

const departmentsData = [
  { name: "Ingénierie", description: "Développement, infrastructure et qualité logicielle." },
  { name: "Produit & Design", description: "Conception produit, UX et recherche utilisateur." },
  { name: "Commercial", description: "Ventes, développement des comptes et relation client." },
  { name: "Marketing", description: "Marque, communication et acquisition." },
  { name: "Ressources Humaines", description: "Recrutement, paie et vie des équipes." },
  { name: "Finance", description: "Comptabilité, contrôle de gestion et trésorerie." },
];

const employeesData = [
  ["Lucas", "Moreau", "Développeur Full-Stack", "Ingénierie", 4500, "CDI", "active", "homme", "2024-03-14"],
  ["Emma", "Petit", "Product Designer", "Produit & Design", 4100, "CDI", "active", "femme", "2025-06-02"],
  ["Sarah", "Benali", "Chargée de recrutement", "Ressources Humaines", 3600, "CDI", "pending", "femme", "2026-12-01"],
  ["Thomas", "Girard", "Account Executive", "Commercial", 3900, "CDI", "active", "homme", "2023-09-22"],
  ["Antoine", "Lefèvre", "Contrôleur de gestion", "Finance", 4300, "CDI", "inactive", "homme", "2022-02-03"],
  ["Camille", "Roux", "Développeuse Front-End", "Ingénierie", 4200, "CDI", "active", "femme", "2024-09-09"],
  ["Nicolas", "Fontaine", "DevOps Engineer", "Ingénierie", 4800, "CDI", "active", "homme", "2023-01-16"],
  ["Julie", "Mercier", "Responsable Marketing", "Marketing", 4400, "CDI", "active", "femme", "2022-11-07"],
  ["Hugo", "Lambert", "Commercial Terrain", "Commercial", 3300, "CDD", "active", "homme", "2026-02-02"],
  ["Léa", "Garnier", "UX Researcher", "Produit & Design", 3700, "CDD", "active", "femme", "2026-04-13"],
  ["Maxime", "Dubois", "Comptable", "Finance", 3500, "CDI", "active", "homme", "2024-05-20"],
  ["Inès", "Chevalier", "Chargée de communication", "Marketing", 3200, "Alternance", "active", "femme", "2025-09-01"],
  ["Paul", "Robin", "Stagiaire développement", "Ingénierie", 1200, "Stage", "active", "homme", "2026-09-07"],
  ["Chloé", "Bernard", "Responsable RH", "Ressources Humaines", 4600, "CDI", "active", "femme", "2021-04-12"],
];

const removeAccents = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const run = async () => {
  await connectDB();

  const existing = await Employee.countDocuments();
  if (existing > 0) {
    console.log("Des employés existent déjà : les données de démonstration ne sont pas ajoutées.");
    await mongoose.disconnect();
    return;
  }

  // ----- Utilisateurs -----
  if (!(await User.findOne({ email: "admin@staffhub.fr" }))) {
    await User.create({ name: "Administrateur", email: "admin@staffhub.fr", password: "admin123", role: "admin" });
  }
  if (!(await User.findOne({ email: "rh@staffhub.fr" }))) {
    await User.create({ name: "Camille Laurent", email: "rh@staffhub.fr", password: "rh1234", role: "rh" });
  }

  // ----- Entreprise -----
  if (!(await Setting.findOne())) await Setting.create({});

  // ----- Départements -----
  const departments = await Department.insertMany(departmentsData);
  const deptByName = {};
  for (let i = 0; i < departments.length; i++) {
    deptByName[departments[i].name] = departments[i];
  }

  // ----- Employés -----
  const employees = [];
  for (let i = 0; i < employeesData.length; i++) {
    const row = employeesData[i];
    const employee = await Employee.create({
      firstName: row[0],
      lastName: row[1],
      email: removeAccents(row[0]) + "." + removeAccents(row[1]) + "@staffhub.fr",
      phone: "06 " + (10 + i) + " 22 " + (30 + i) + " 4" + (i % 10),
      position: row[2],
      department: deptByName[row[3]]._id,
      salary: row[4],
      contractType: row[5],
      status: row[6],
      gender: row[7],
      hireDate: row[8],
    });
    employees.push(employee);
  }

  // Le premier employé de chaque département devient responsable
  for (let i = 0; i < departments.length; i++) {
    for (let j = 0; j < employees.length; j++) {
      if (String(employees[j].department) === String(departments[i]._id)) {
        departments[i].head = employees[j]._id;
        await departments[i].save();
        break;
      }
    }
  }

  // ----- Congés -----
  const admin = await User.findOne({ email: "admin@staffhub.fr" });
  const leavesData = [
    [0, "annual", 7, 11, "Vacances de fin d'année", "pending"],
    [2, "sick", -3, -2, "Arrêt médical", "approved"],
    [1, "maternity", 30, 110, "Congé légal maternité", "approved"],
    [3, "unpaid", 14, 18, "Projet personnel", "rejected"],
    [7, "annual", 2, 4, "Pont de fin de mois", "pending"],
    [8, "annual", -10, -6, "Congés d'hiver", "approved"],
    [6, "sick", 1, 1, "Rendez-vous médical", "pending"],
  ];
  for (let i = 0; i < leavesData.length; i++) {
    const l = leavesData[i];
    const start = dayFromToday(l[2]);
    const end = dayFromToday(l[3]);
    await Leave.create({
      employee: employees[l[0]]._id,
      type: l[1],
      startDate: start,
      endDate: end,
      days: countDays(start, end),
      reason: l[4],
      status: l[5],
      createdBy: admin._id,
    });
  }

  // ----- Salaires du mois en cours -----
  const now = new Date();
  let paid = 0;
  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    if (emp.status !== "active") continue;

    const bonuses = i % 3 === 0 ? 200 : 0;
    const deductions = Math.round(emp.salary * 0.22);
    await Salary.create({
      employee: emp._id,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      baseSalary: emp.salary,
      bonuses: bonuses,
      deductions: deductions,
      netSalary: emp.salary + bonuses - deductions,
      status: paid < 7 ? "paid" : "pending",
      paidAt: paid < 7 ? new Date() : null,
    });
    paid = paid + 1;
  }

  console.log("Données de démonstration ajoutées.");
  console.log("  admin@staffhub.fr / admin123  (administrateur)");
  console.log("  rh@staffhub.fr    / rh1234    (responsable RH)");
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
