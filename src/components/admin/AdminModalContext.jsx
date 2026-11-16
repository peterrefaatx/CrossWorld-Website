import React, { createContext, useContext } from "react";

export const AdminModalContext = createContext({
  inModal: false,
});

export const useAdminModal = () => useContext(AdminModalContext);
