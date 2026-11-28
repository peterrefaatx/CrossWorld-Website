import React, { createContext, useContext, useState, useEffect } from "react";

const AdminThemeContext = createContext();

export function AdminThemeProvider({ children }) {
  const [adminTheme, setAdminTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("cw_admin_theme");
      if (saved === "zinc") return "zinc";
      return "dark";
    } catch {
      return "dark";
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

    const isTeam = window.location.pathname.startsWith('/team') || window.location.pathname.startsWith('/datacenter');
    const darkBg = isTeam ? '#202124' : '#151518';
    const lightBg = isTeam ? '#F5F6F8' : '#F4F4F5';

    if (isDark) {
      if (!root.classList.contains("dark")) root.classList.add("dark");
      root.style.colorScheme = "dark";
      if (root.style.backgroundColor !== darkBg) root.style.backgroundColor = darkBg;
      if (body.style.backgroundColor !== darkBg) body.style.backgroundColor = darkBg;
      setMetaThemeColor(darkBg);
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
      if (root.style.backgroundColor !== lightBg) root.style.backgroundColor = lightBg;
      if (body.style.backgroundColor !== lightBg) body.style.backgroundColor = lightBg;
      setMetaThemeColor(isTeam ? "#F5F6F8" : "#FFFFFF");
    }

    return () => {
      // Clean up styles ONLY when truly navigating away from admin / team / datacenter routes
      const nextPath = window.location.pathname;
      if (!nextPath.startsWith('/islamworld') && !nextPath.startsWith('/team') && !nextPath.startsWith('/datacenter')) {
        root.style.colorScheme = "";
        root.style.backgroundColor = "";
        body.style.backgroundColor = "";
      }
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
    return { adminTheme: "zinc", setAdminTheme: () => { }, isDark: false };
  }
  return context;
}
