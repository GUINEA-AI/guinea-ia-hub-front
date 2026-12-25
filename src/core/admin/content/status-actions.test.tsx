import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Status } from "@/core/api/types";
import { renderWithProviders } from "@/test/render";
import type { ActionState } from "@/core/auth/admin-action";
import type { StatusAction } from "./status";
import { StatusActions } from "./status-actions";

const changeMock = vi.fn<(action: StatusAction) => Promise<ActionState>>();
const deleteMock = vi.fn<() => Promise<ActionState | undefined>>();

function renderActions(
  status: Status,
  { publishedAt = null as string | null, canPublish = true, canWrite = true } = {},
) {
  const onResult = vi.fn();
  const view = renderWithProviders(
    <StatusActions
      kind="event"
      item={{ status, publishedAt }}
      onChange={changeMock}
      onDelete={deleteMock}
      canPublish={canPublish}
      canWrite={canWrite}
      onResult={onResult}
    />,
  );
  return { ...view, onResult, user: userEvent.setup() };
}

const buttonNames = () => screen.queryAllByRole("button").map((button) => button.textContent);

describe("StatusActions", () => {
  beforeEach(() => {
    changeMock.mockReset();
    deleteMock.mockReset();
  });

  it.each<[Status, string | null, string[]]>([
    ["draft", null, ["Publier", "Archiver", "Supprimer"]],
    ["draft", "2026-11-02T09:00:00Z", ["Publier", "Archiver"]],
    ["published", "2026-11-02T09:00:00Z", ["Dépublier", "Archiver"]],
    ["unpublished", "2026-11-02T09:00:00Z", ["Publier", "Archiver"]],
    ["archived", "2026-11-02T09:00:00Z", ["Remettre en brouillon"]],
  ])("depuis le statut %s (publié le %s), propose %j", (status, publishedAt, expected) => {
    renderActions(status, { publishedAt });

    expect(screen.getByRole("group", { name: "Actions sur l'événement" })).toBeInTheDocument();
    expect(buttonNames()).toEqual(expected);
  });

  it("suit les droits : la suppression avec events:write, le reste avec events:publish", () => {
    renderActions("draft", { canPublish: false });
    expect(buttonNames()).toEqual(["Supprimer"]);
  });

  it("n'affiche rien sans aucune action permise", () => {
    renderActions("published", { canPublish: false, canWrite: false });
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("publie et transmet le résultat", async () => {
    changeMock.mockResolvedValue({ ok: true, message: "Événement publié : il est en ligne." });
    const { onResult, user } = renderActions("draft");

    await user.click(screen.getByRole("button", { name: "Publier" }));

    expect(changeMock).toHaveBeenCalledWith("publish");
    await waitFor(() =>
      expect(onResult).toHaveBeenCalledWith({
        ok: true,
        message: "Événement publié : il est en ligne.",
      }),
    );
  });

  it("demande confirmation avant d'archiver, le focus sur « Annuler »", async () => {
    changeMock.mockResolvedValue({ ok: true, message: "Événement archivé." });
    const { onResult, user } = renderActions("published", { publishedAt: "2026-11-02T09:00:00Z" });

    await user.click(screen.getByRole("button", { name: "Archiver" }));
    const dialog = await screen.findByRole("dialog", { name: "Archiver cet événement ?" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Annuler" })).toHaveFocus());

    await user.click(screen.getByRole("button", { name: "Annuler" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(changeMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Archiver" }));
    const confirm = await screen.findByRole("dialog");
    await user.click(within(confirm).getByRole("button", { name: "Archiver" }));

    expect(changeMock).toHaveBeenCalledWith("archive");
    await waitFor(() =>
      expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ ok: true })),
    );
  });

  it("supprime un brouillon jamais publié après confirmation", async () => {
    deleteMock.mockResolvedValue(undefined);
    const { onResult, user } = renderActions("draft");

    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(
      await screen.findByRole("dialog", { name: "Supprimer ce brouillon ?" }),
    ).toHaveTextContent("Cette action ne peut pas être annulée.");
    await user.click(screen.getByRole("button", { name: "Supprimer définitivement" }));

    expect(deleteMock).toHaveBeenCalled();
    // La suppression réussie redirige : aucun message à afficher.
    await waitFor(() => expect(deleteMock).toHaveResolved());
    expect(onResult).not.toHaveBeenCalled();
  });

  it("affiche l'échec d'une suppression", async () => {
    deleteMock.mockResolvedValue({ ok: false, message: "Un événement publié s'archive." });
    const { onResult, user } = renderActions("draft");

    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    await user.click(await screen.findByRole("button", { name: "Supprimer définitivement" }));

    await waitFor(() =>
      expect(onResult).toHaveBeenCalledWith({
        ok: false,
        message: "Un événement publié s'archive.",
      }),
    );
  });
});
