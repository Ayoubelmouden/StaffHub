const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    type: {
      type: String,
      enum: ["annual", "sick", "maternity", "unpaid"], // annuel, maladie, maternité, sans solde
      required: [true, "Le type de congé est obligatoire"],
    },
    startDate: { type: Date, required: [true, "La date de début est obligatoire"] },
    endDate: { type: Date, required: [true, "La date de fin est obligatoire"] },
    days: { type: Number, default: 1 },
    reason: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectReason: { type: String, trim: true, default: "" },
    // Utilisateur qui a saisi la demande (pour l'onglet "Mes congés")
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Leave", leaveSchema);
