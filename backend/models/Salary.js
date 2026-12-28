const mongoose = require("mongoose");

const salarySchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },

    // Période : mois (1 à 12) et année
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },

    baseSalary: { type: Number, required: true, min: 0 }, // salaire de base
    bonuses: { type: Number, default: 0, min: 0 },        // primes
    deductions: { type: Number, default: 0, min: 0 },     // retenues (cotisations...)
    netSalary: { type: Number, required: true },          // base + primes - retenues

    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Une seule fiche de paie par employé et par mois
salarySchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("Salary", salarySchema);
