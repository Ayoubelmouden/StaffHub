const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Un utilisateur = un compte qui peut se connecter à l'application
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Le nom est obligatoire"], trim: true },
    email: {
      type: String,
      required: [true, "L'e-mail est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
      minlength: [6, "Le mot de passe doit contenir au moins 6 caractères"],
      select: false, // jamais renvoyé par défaut
    },
    role: { type: String, enum: ["admin", "rh"], default: "rh" },
  },
  { timestamps: true }
);

// Hasher le mot de passe avant l'enregistrement
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Comparer le mot de passe saisi avec le hash
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
