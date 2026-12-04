import { createContext, useContext } from "react";

type AdminActionContextValue = {
  isBusy: boolean;
  runAction: <T>(label: string, action: () => Promise<T>) => Promise<T | undefined>;
};

export const AdminActionContext = createContext<AdminActionContextValue | null>(null);

export function useAdminAction() {
  const context = useContext(AdminActionContext);
  if (!context) throw new Error("useAdminAction must be used within AdminActionProvider");
  return context;
}
