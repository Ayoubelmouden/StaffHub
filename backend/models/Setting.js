const mongoose = require("mongoose");

// Paramètres de l'entreprise (un seul document dans la base)
const settingSchema = new mongoose.Schema(
  {
    companyName: { type: String, trim: true, default: "StaffHub SAS" },
    address: { type: String, trim: true, default: "24 rue de la Paix, 75002 Paris" },
    siret: { type: String, trim: true, default: "842 190 345 00021" },
    email: { type: String, trim: true, default: "contact@staffhub.fr" },
    phone: { type: String, trim: true, default: "01 23 45 67 89" },
    // Pourcentage de retenues appliqué lors de la génération de la paie
    deductionRate: { type: Number, default: 22, min: 0, max: 100 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
