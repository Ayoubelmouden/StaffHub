const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, "Le prénom est obligatoire"], trim: true },
    lastName: { type: String, required: [true, "Le nom est obligatoire"], trim: true },
    email: {
      type: String,
      required: [true, "L'e-mail est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true, default: "" },
    birthDate: { type: Date, default: null },
    gender: { type: String, enum: ["homme", "femme", "autre"], default: "autre" },

    position: { type: String, required: [true, "Le poste est obligatoire"], trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
    contractType: { type: String, enum: ["CDI", "CDD", "Alternance", "Stage"], default: "CDI" },
    salary: { type: Number, min: [0, "Le salaire doit être positif"], default: 0 }, // salaire brut mensuel
    hireDate: { type: Date, default: Date.now },
    status: { type: String, enum: ["active", "pending", "inactive"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
