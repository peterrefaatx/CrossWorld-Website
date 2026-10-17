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

  // Sync theme with documentElement, body background, and Safari iOS status bar
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    const setMetaThemeColor = (color) => {
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      if (metas.length === 0) {
        const meta = document.createElement("meta");
        meta.setAttribute("name", "theme-color");
        meta.setAttribute("content", color);
        document.head.appendChild(meta);
      } else {
        metas.forEach((m) => m.setAttribute("content", color));
      }
    };

    if (isDark) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
      root.style.backgroundColor = "#151518";
      body.style.backgroundColor = "#151518";
      setMetaThemeColor("#18181c"); // Seamlessly matches topbar & bottom nav in Safari
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
      root.style.backgroundColor = "#F9F9FA";
      body.style.backgroundColor = "#F9F9FA";
      setMetaThemeColor("#ffffff");
    }

    return () => {
      // Clean up styles when navigating away from the admin panel
      root.style.colorScheme = "";
      root.style.backgroundColor = "";
      body.style.backgroundColor = "";
    };
  }, [isDark]);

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
