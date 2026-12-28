const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom du département est obligatoire"],
      unique: true,
      trim: true,
      maxlength: [60, "Le nom ne doit pas dépasser 60 caractères"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [300, "La description ne doit pas dépasser 300 caractères"],
    },
    // Responsable du département (une fiche employé)
    head: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Department", departmentSchema);
