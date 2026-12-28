const mongoose = require("mongoose");

// Connexion à MongoDB : seule l'URI du fichier .env est nécessaire
const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGO_URL;

  if (!uri) {
    console.error("Erreur : MONGO_URI est absent du fichier backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("MongoDB connecté");
  } catch (error) {
    console.error("Erreur de connexion MongoDB :", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
