import { useCallback, useRef, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminActionContext } from "@/components/admin/admin-action-context";

export function AdminActionProvider({ children }: { children: ReactNode }) {
  const activeAction = useRef(false);
  const [label, setLabel] = useState<string | null>(null);

  const runAction = useCallback(async <T,>(actionLabel: string, action: () => Promise<T>) => {
    if (activeAction.current) return undefined;

    activeAction.current = true;
    setLabel(actionLabel);
    try {
      return await action();
    } finally {
      activeAction.current = false;
      setLabel(null);
    }
  }, []);

  const isBusy = label !== null;

  return (
    <AdminActionContext.Provider value={{ isBusy, runAction }}>
      {children}
      <Dialog open={isBusy} onOpenChange={() => undefined}>
        <DialogContent
          showCloseButton={false}
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-sm text-center"
        >
          <DialogHeader className="items-center gap-3">
            <Loader2 className="h-9 w-9 animate-spin text-primary" aria-hidden="true" />
            <DialogTitle role="status" aria-live="assertive">
              {label ?? "Traitement en cours…"}
            </DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </AdminActionContext.Provider>
  );
}
