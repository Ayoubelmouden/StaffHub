import axios from "axios";

// Toutes les requêtes passent par /api (le proxy de Vite les envoie au backend)
// withCredentials : le navigateur envoie le cookie qui contient le token
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 20000,
});

// Si la session a expiré (401), on renvoie vers la page de connexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;
    const url = error.config ? error.config.url : "";
    const isAuthRoute = url.includes("/auth/");

    if (status === 401 && !isAuthRoute && window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

/* ----------------------------- Authentification ----------------------------- */
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

/* ------------------------------- Dashboard ---------------------------------- */
export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
};

/* -------------------------------- Employés ---------------------------------- */
export const employeeAPI = {
  getAll: (params) => api.get("/employees", { params }),
  getOptions: () => api.get("/employees/options"),
  getPositions: () => api.get("/employees/positions"),
  create: (data) => api.post("/employees", data),
  update: (id, data) => api.put("/employees/" + id, data),
  remove: (id) => api.delete("/employees/" + id),
  exportCSV: (params) => api.get("/employees/export", { params, responseType: "blob" }),
};

/* ------------------------------- Départements ------------------------------- */
export const departmentAPI = {
  getAll: () => api.get("/departments"),
  getEmployees: (id) => api.get("/departments/" + id + "/employees"),
  create: (data) => api.post("/departments", data),
  update: (id, data) => api.put("/departments/" + id, data),
  remove: (id) => api.delete("/departments/" + id),
};

/* ---------------------------------- Congés ---------------------------------- */
export const leaveAPI = {
  getAll: (params) => api.get("/leaves", { params }),
  getMine: () => api.get("/leaves/me"),
  getSummary: () => api.get("/leaves/summary"),
  create: (data) => api.post("/leaves", data),
  approve: (id) => api.patch("/leaves/" + id + "/approve"),
  reject: (id, reason) => api.patch("/leaves/" + id + "/reject", { reason }),
  remove: (id) => api.delete("/leaves/" + id),
};

/* --------------------------------- Salaires --------------------------------- */
export const salaryAPI = {
  getAll: (params) => api.get("/salaries", { params }),
  getSummary: (params) => api.get("/salaries/summary", { params }),
  generate: (data) => api.post("/salaries/generate", data),
  update: (id, data) => api.put("/salaries/" + id, data),
  markAsPaid: (id) => api.patch("/salaries/" + id + "/pay"),
  downloadPayslip: (id) => api.get("/salaries/" + id + "/payslip", { responseType: "blob" }),
};

/* -------------------------------- Paramètres -------------------------------- */
export const settingsAPI = {
  updateProfile: (data) => api.put("/settings/profile", data),
  changePassword: (data) => api.put("/settings/password", data),
  getCompany: () => api.get("/settings/company"),
  updateCompany: (data) => api.put("/settings/company", data),
  getUsers: () => api.get("/settings/users"),
  createUser: (data) => api.post("/settings/users", data),
  deleteUser: (id) => api.delete("/settings/users/" + id),
};

/* -------------------------------- Utilitaires ------------------------------- */

// Message d'erreur lisible à afficher à l'utilisateur
export const getErrorMessage = (error) => {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.code === "ERR_NETWORK") {
    return "Impossible de joindre le serveur. Vérifiez que le backend est démarré.";
  }
  return "Une erreur est survenue.";
};

// Télécharge un fichier reçu de l'API (PDF, CSV...)
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export default api;
