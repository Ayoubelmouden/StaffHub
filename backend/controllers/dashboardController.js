const Employee = require("../models/Employee");
const Department = require("../models/Department");
const Leave = require("../models/Leave");
const handleError = require("../utils/handleError");

// Pourcentage arrondi à 1 décimale
const percent = (value, total) => {
  if (total === 0) return 0;
  return Math.round((value / total) * 1000) / 10;
};

/* GET /api/dashboard/stats : toutes les données du tableau de bord */
const getStats = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate("department", "name")
      .sort({ createdAt: -1 });
    const departments = await Department.find();

    const totalEmployees = employees.length;
    const pendingLeaves = await Leave.countDocuments({ status: "pending" });

    // ----- Masse salariale (employés actifs) -----
    let payrollTotal = 0;
    let payrollHighest = 0;
    let activeCount = 0;
    for (let i = 0; i < employees.length; i++) {
      if (employees[i].status === "active") {
        activeCount = activeCount + 1;
        payrollTotal = payrollTotal + employees[i].salary;
        if (employees[i].salary > payrollHighest) payrollHighest = employees[i].salary;
      }
    }
    const payrollAverage = activeCount === 0 ? 0 : Math.round(payrollTotal / activeCount);

    // ----- Employés par département -----
    const counts = {};
    for (let i = 0; i < departments.length; i++) {
      counts[departments[i].name] = 0;
    }
    for (let i = 0; i < employees.length; i++) {
      const name = employees[i].department ? employees[i].department.name : "Sans département";
      counts[name] = (counts[name] || 0) + 1;
    }
    const byDepartment = [];
    const names = Object.keys(counts);
    for (let i = 0; i < names.length; i++) {
      byDepartment.push({
        name: names[i],
        count: counts[names[i]],
        percent: percent(counts[names[i]], totalEmployees),
      });
    }
    byDepartment.sort((a, b) => b.count - a.count);

    // ----- Types de contrat -----
    const contractTypes = ["CDI", "CDD", "Alternance", "Stage"];
    const byContract = [];
    for (let i = 0; i < contractTypes.length; i++) {
      let count = 0;
      for (let j = 0; j < employees.length; j++) {
        if (employees[j].contractType === contractTypes[i]) count = count + 1;
      }
      byContract.push({ type: contractTypes[i], count: count, percent: percent(count, totalEmployees) });
    }

    // ----- Parité hommes / femmes -----
    let men = 0;
    let women = 0;
    for (let i = 0; i < employees.length; i++) {
      if (employees[i].gender === "homme") men = men + 1;
      if (employees[i].gender === "femme") women = women + 1;
    }

    // ----- Dernières demandes de congés -----
    const recentLeaves = await Leave.find()
      .populate("employee", "firstName lastName")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      data: {
        totalEmployees: totalEmployees,
        activeEmployees: activeCount,
        totalDepartments: departments.length,
        pendingLeaves: pendingLeaves,
        payroll: {
          total: payrollTotal,
          average: payrollAverage,
          highest: payrollHighest,
          yearly: payrollTotal * 12,
        },
        byDepartment: byDepartment,
        byContract: byContract,
        gender: { men: percent(men, men + women), women: percent(women, men + women) },
        recentEmployees: employees.slice(0, 5),
        recentLeaves: recentLeaves,
      },
    });
  } catch (error) {
    return handleError(res, error, "getStats");
  }
};

module.exports = { getStats };
