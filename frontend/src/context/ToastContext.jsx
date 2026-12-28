import { createContext, useContext, useState, useRef } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";

const ToastContext = createContext(null);

// Petit message qui apparaît en bas à droite : showToast("Enregistré"), showToast("Erreur", "error")
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 4000);
  };

  const isError = toast && toast.type === "error";

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-[60] max-w-sm flex items-start gap-sm px-md py-3 rounded border shadow-lg font-body text-body-md ${
            isError
              ? "bg-error-container text-on-error-container border-error/20"
              : "bg-success-container text-on-success-container border-success/20"
          }`}
        >
          {isError ? <CircleAlert size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
