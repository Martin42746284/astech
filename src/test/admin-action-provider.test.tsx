import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminActionProvider } from "@/components/admin/AdminActionProvider";
import { useAdminAction } from "@/components/admin/admin-action-context";

function ActionHarness({ action }: { action: () => Promise<void> }) {
  const { isBusy, runAction } = useAdminAction();

  return (
    <div data-testid="admin-surface" inert={isBusy || undefined} aria-busy={isBusy}>
      <button onClick={() => void runAction("Enregistrement en cours…", action)}>
        Enregistrer
      </button>
      <button>Autre action</button>
    </div>
  );
}

describe("AdminActionProvider", () => {
  it("announces a running action and blocks the admin surface until it finishes", async () => {
    let finishAction: (() => void) | undefined;
    const action = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishAction = resolve;
        }),
    );
    const { getByTestId } = render(
      <AdminActionProvider>
        <ActionHarness action={action} />
      </AdminActionProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(await screen.findByText("Enregistrement en cours…")).toBeInTheDocument();
    expect(getByTestId("admin-surface")).toHaveAttribute("inert");
    expect(action).toHaveBeenCalledOnce();

    finishAction?.();
    await waitFor(() => expect(getByTestId("admin-surface")).not.toHaveAttribute("inert"));
    expect(screen.queryByText("Enregistrement en cours…")).not.toBeInTheDocument();
  });
});
