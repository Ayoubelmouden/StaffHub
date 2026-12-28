// Gestion des erreurs partagée par tous les contrôleurs
const handleError = (res, error, label) => {
  console.error("Erreur " + label + " :", error);

  // Valeur unique déjà utilisée (e-mail, nom de département...)
  if (error.code === 11000) {
    return res.status(409).json({ message: "Cette valeur existe déjà (e-mail ou nom déjà utilisé)." });
  }

  // Champs invalides ou manquants
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(" ") });
  }

  // Identifiant invalide (ex : /employees/abc)
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Identifiant ou valeur invalide." });
  }

  return res.status(500).json({ message: "Erreur serveur." });
};

module.exports = handleError;
