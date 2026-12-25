import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeContactMessagePayload } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { contactMessageSchema, type ContactMessage } from "../../schema";
import { updateMessageAction } from "../actions";
import { parseAdminMessagesQuery } from "../query";
import { AdminMessages } from "./admin-messages";
import { MessageDetail } from "./message-detail";

vi.mock("../actions", () => ({ updateMessageAction: vi.fn() }));

const message = (overrides: Parameters<typeof makeContactMessagePayload>[0] = {}): ContactMessage =>
  contactMessageSchema.parse(makeContactMessagePayload(overrides));
const PARTNERSHIP = {
  kind: "Partenariat",
  organization: "Orange Guinée",
  fullName: "Fatou Sow",
  jobTitle: "Responsable RSE",
  subject: null,
  partnershipType: "Partenariat académique",
} as const;

function renderList(params: Record<string, string>, items: ContactMessage[]) {
  const query = parseAdminMessagesQuery(params);
  renderWithProviders(
    <AdminMessages
      query={query}
      messages={{ items, total: items.length, page: 1, pageSize: 20 }}
    />,
  );
}

describe("AdminMessages", () => {
  it("liste les messages et les propositions de partenariat", () => {
    renderList({}, [
      message({ id: "msg-1" }),
      message({ id: "msg-2", ...PARTNERSHIP, status: "En cours" }),
    ]);

    const table = within(screen.getByRole("table", { name: "Messages, page 1" }));
    expect(table.getByRole("link", { name: "Mamadou Bah" })).toHaveAttribute(
      "href",
      "/fr/admin/messages/msg-1",
    );
    expect(table.getByRole("link", { name: "Orange Guinée" })).toBeInTheDocument();
    expect(table.getByText("Partenariat académique")).toBeInTheDocument();
    expect(table.getAllByText("En cours")).toHaveLength(1);
    expect(screen.getByText("2 messages")).toBeInTheDocument();
  });

  it("garde les filtres dans les liens et propose de les effacer", () => {
    renderList({ type: "partenariat", q: "orange" }, []);

    expect(screen.getByRole("link", { name: "Traités" })).toHaveAttribute(
      "href",
      "/fr/admin/messages?type=partenariat&statut=traite&q=orange",
    );
    expect(screen.getByRole("link", { name: "Partenariat" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Effacer les filtres" })).toHaveAttribute(
      "href",
      "/fr/admin/messages",
    );
  });
});

describe("MessageDetail", () => {
  it("montre une proposition de partenariat et enregistre son traitement", async () => {
    vi.mocked(updateMessageAction).mockResolvedValue({ ok: true, message: "Enregistré." });
    const user = userEvent.setup();
    renderWithProviders(
      <MessageDetail message={message({ id: "msg-2", ...PARTNERSHIP })} canManage />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Orange Guinée" })).toBeInTheDocument();
    expect(screen.getByText("Fatou Sow")).toBeInTheDocument();
    expect(screen.getByText("Responsable RSE")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: /Statut/ }));
    await user.click(await screen.findByRole("option", { name: "Traité" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() =>
      expect(updateMessageAction).toHaveBeenCalledWith("fr", "msg-2", {
        values: { status: "done", internalNote: "" },
        dirty: ["status"],
      }),
    );
  });

  it("montre un message de contact sans les champs du partenariat", () => {
    renderWithProviders(<MessageDetail message={message()} canManage={false} />);

    expect(screen.getByRole("heading", { level: 1, name: "Mamadou Bah" })).toBeInTheDocument();
    expect(screen.queryByText("Fonction")).not.toBeInTheDocument();
    expect(screen.getByText("Formation")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Note interne/ })).toBeDisabled();
  });
});
