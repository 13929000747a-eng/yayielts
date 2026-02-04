import { useEffect, useState } from "react";
import ResetPassword from "../pages/reset-password";

interface SimpleRouterProps {
  children: React.ReactNode;
}

export function SimpleRouter({ children }: SimpleRouterProps) {
  const [currentPage, setCurrentPage] = useState<string>("");

  useEffect(() => {
    const path = window.location.pathname;
    setCurrentPage(path);
  }, []);

  if (currentPage === "/reset-password") {
    return <ResetPassword />;
  }

  return <>{children}</>;
}