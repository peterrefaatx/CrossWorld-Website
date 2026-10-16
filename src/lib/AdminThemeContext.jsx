import React, { createContext, useContext, useState, useEffect } from "react";

const AdminThemeContext = createContext();

export function AdminThemeProvider({ children }) {
  const [adminTheme, setAdminTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("cw_admin_theme");
      if (saved === "dark" || saved === "black") return "dark";
      return "zinc";
    } catch {
      return "zinc";
    }
  });

  const changeTheme = (newTheme) => {
    const valid = newTheme === "dark" || newTheme === "black" ? "dark" : "zinc";
    setAdminTheme(valid);
    try {
      localStorage.setItem("cw_admin_theme", valid);
    } catch (e) {
      console.warn("Could not save admin theme to localStorage", e);
    }
  };

  const isDark = adminTheme === "dark";

  // Admin theme must NEVER leak or affect documentElement or public website pages
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, []);

  return (
    <AdminThemeContext.Provider value={{ adminTheme, setAdminTheme: changeTheme, isDark }}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);
  if (!context) {
    return { adminTheme: "zinc", setAdminTheme: () => {}, isDark: false };
  }
  return context;
}
