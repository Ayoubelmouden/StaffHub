import { createContext, useContext, useState, useEffect } from "react";
import { authAPI, getErrorMessage } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au chargement de l'application, on demande au serveur qui est connecté
  // (le cookie est envoyé automatiquement par le navigateur)
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await authAPI.me();
        setUser(res.data.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  // Connexion : renvoie { success: true } ou { success: false, error: "message" }
  const login = async (email, password, remember) => {
    try {
      const res = await authAPI.login({ email, password, remember });
      setUser(res.data.data);
      return { success: true };
    } catch (error) {
      return { success: false, error: getErrorMessage(error) };
    }
  };

  // Déconnexion : le serveur supprime le cookie
  const logout = async () => {
    try {
      await authAPI.logout();
    } finally {
      setUser(null);
    }
  };

  // Met à jour l'utilisateur affiché (après modification du profil)
  const updateUser = (newData) => {
    setUser({ ...user, ...newData });
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: !!user && user.role === "admin",
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé dans un <AuthProvider>");
  }
  return context;
}
