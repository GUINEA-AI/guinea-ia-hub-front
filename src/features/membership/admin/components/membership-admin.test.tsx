import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeUser } from "@/test/auth";
import { makeMembershipPayload } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { membershipRequestSchema, type MembershipRequest } from "../../schema";
import { updateMembershipAction } from "../actions";
import { parseAdminMembershipQuery } from "../query";
import { AdminMemberships } from "./admin-memberships";
import { MembershipDetail } from "./membership-detail";

vi.mock("../actions", () => ({ updateMembershipAction: vi.fn() }));

const request = (overrides: Parameters<typeof makeMembershipPayload>[0] = {}): MembershipRequest =>
  membershipRequestSchema.parse(makeMembershipPayload(overrides));

function renderList(
  permissions: string[],
  params: Record<string, string> = {},
  items: MembershipRequest[] = [],
) {
  const query = parseAdminMembershipQuery(params);
  renderWithProviders(
    <AdminMemberships
      user={makeUser({ permissions })}
      query={query}
      requests={{ items, total: items.length, page: query.page, pageSize: 20 }}
    />,
  );
}

describe("AdminMemberships", () => {
  it("liste les demandes avec leur ville, leur niveau, leur date et leur statut", () => {
    renderList(["membership:read", "personal-data:export"], {}, [
      request({ id: "adh-1", status: "Acceptée", city: "Labé" }),
    ]);

    const table = within(screen.getByRole("table", { name: "Demandes d'adhésion, page 1" }));
    expect(table.getByRole("link", { name: "Awa Camara" })).toHaveAttribute(
      "href",
      "/fr/admin/adhesions/adh-1",
    );
    expect(table.getByText("Labé")).toBeInTheDocument();
    expect(table.getByText("24 décembre 2026")).toBeInTheDocument();
    expect(table.getByText("Acceptée")).toBeInTheDocument();
    expect(screen.getByText("1 demande")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Exporter en CSV" })).toHaveAttribute(
      "href",
      "/fr/admin/adhesions/export",
    );
  });

  it("garde le filtre dans l'export et les liens, et réserve l'export", () => {
    renderList(["membership:read", "personal-data:export"], { statut: "nouvelle", q: "awa" });

    expect(screen.getByRole("link", { name: "Exporter en CSV" })).toHaveAttribute(
      "href",
      "/fr/admin/adhesions/export?statut=nouvelle",
    );
    expect(screen.getByRole("link", { name: "Nouvelles" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Refusées" })).toHaveAttribute(
      "href",
      "/fr/admin/adhesions?statut=refusee&q=awa",
    );
    expect(screen.getByText("Aucune demande pour ces filtres.")).toBeInTheDocument();
  });

  it("n'offre pas l'export sans personal-data:export", () => {
    renderList(["membership:read"]);
    expect(screen.queryByRole("link", { name: "Exporter en CSV" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Aucune demande pour le moment.")[0]).toBeInTheDocument();
  });
});

describe("MembershipDetail", () => {
  beforeEach(() => vi.mocked(updateMembershipAction).mockReset());

  it("montre la demande et enregistre son traitement", async () => {
    vi.mocked(updateMembershipAction).mockResolvedValue({
      ok: true,
      message: "Modifications enregistrées.",
    });
    const user = userEvent.setup();
    renderWithProviders(
      <MembershipDetail
        request={request({ id: "adh-1", skills: "Python", phone: "+224 620 12 34 56" })}
        canManage
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Awa Camara" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "awa.camara@example.org" })).toHaveAttribute(
      "href",
      "mailto:awa.camara@example.org",
    );
    expect(screen.getByRole("link", { name: "+224 620 12 34 56" })).toHaveAttribute(
      "href",
      "tel:+224620123456",
    );
    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Reçue le 24 décembre 2026 à 12h41")).toBeInTheDocument();

    await user.click(screen.getByRole("combobox", { name: /Statut/ }));
    await user.click(await screen.findByRole("option", { name: "Acceptée" }));
    await user.type(screen.getByRole("textbox", { name: /Note interne/ }), "Profil solide.");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(updateMembershipAction).toHaveBeenCalledWith("fr", "adh-1", {
        values: { status: "accepted", internalNote: "Profil solide." },
        dirty: ["status", "internalNote"],
      }),
    );
    expect(await screen.findByText("Modifications enregistrées.")).toBeInTheDocument();
  });

  it("reste en lecture seule sans membership:manage", () => {
    renderWithProviders(<MembershipDetail request={request({ phone: null })} canManage={false} />);

    expect(screen.getByRole("textbox", { name: /Note interne/ })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Enregistrer" })).not.toBeInTheDocument();
    expect(screen.queryByText("Compétences")).not.toBeInTheDocument();
  });
});
