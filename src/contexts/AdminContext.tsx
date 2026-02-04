import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { adminService } from '../utils/supabase/services';

interface AdminContextType {
  isAdmin: boolean;
  isAdminLoading: boolean;
  checkAdminStatus: () => Promise<void>;
  loginAdmin: (adminKey: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(true);

  const checkAdminStatus = async () => {
    setIsAdminLoading(true);
    try {
      const result = await adminService.checkAdminSession();
      setIsAdmin(result.isAdmin);
    } catch (error) {
      console.error('Admin status check error:', error);
      setIsAdmin(false);
    } finally {
      setIsAdminLoading(false);
    }
  };

  const loginAdmin = async (adminKey: string) => {
    try {
      const result = await adminService.verifyAdminKey(adminKey);
      if (result.success) {
        setIsAdmin(true);
      }
      return result;
    } catch (error) {
      console.error('Admin login error:', error);
      return { success: false, error: 'Login failed' };
    }
  };

  const logoutAdmin = async () => {
    try {
      await adminService.logoutAdmin();
      setIsAdmin(false);
    } catch (error) {
      console.error('Admin logout error:', error);
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  return (
    <AdminContext.Provider value={{
      isAdmin,
      isAdminLoading,
      checkAdminStatus,
      loginAdmin,
      logoutAdmin
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}