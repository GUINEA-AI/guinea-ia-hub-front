import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fallbackChoices } from "@/core/meta/choices";
import { mockSiteSettings } from "@/core/site/mock";
import { renderWithProviders } from "@/test/render";
import { submitContactAction, submitPartnershipAction } from "../actions";
import { ContactForm, PartnershipForm } from "./contact-forms";
import {
  ContactDetails,
  ContactDetailsLoader,
  ContactForms,
  ContactFormsSkeleton,
  contactHref,
  parseContactRequest,
} from "./contact-page";

vi.mock("../actions", () => ({ submitContactAction: vi.fn(), submitPartnershipAction: vi.fn() }));
vi.mock("@/core/meta/choices", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/core/meta/choices")>();
  return { ...actual, loadChoices: vi.fn(async () => actual.fallbackChoices) };
});
vi.mock("@/core/site/api", async () => {
  const { mockSiteSettings: settings } = await import("@/core/site/mock");
  return { loadSiteSettings: vi.fn(async () => settings) };
});

async function choose(user: ReturnType<typeof userEvent.setup>, field: RegExp, option: string) {
  await user.click(screen.getByRole("combobox", { name: field }));
  await user.click(await screen.findByRole("option", { name: option }));
}

describe("formulaires de la page Contact", () => {
  beforeEach(() => vi.resetAllMocks());

  it("envoie une question", async () => {
    vi.mocked(submitContactAction).mockResolvedValue({ ok: true, message: "Bien envoyé." });
    const user = userEvent.setup();
    renderWithProviders(<ContactForm choices={fallbackChoices} />);

    await user.type(screen.getByRole("textbox", { name: /Nom complet/ }), "Mamadou Bah");
    await user.type(screen.getByRole("textbox", { name: /Adresse e-mail/ }), "m@example.org");
    await choose(user, /Sujet/, "Formation");
    await user.type(
      screen.getByRole("textbox", { name: /Votre message/ }),
      "Une question précise.",
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() =>
      expect(submitContactAction).toHaveBeenCalledWith(
        "fr",
        expect.objectContaining({ subject: "Formation", fullName: "Mamadou Bah" }),
      ),
    );
    expect(await screen.findByText("Bien envoyé.")).toBeInTheDocument();
  });

  it("envoie une proposition de partenariat", async () => {
    vi.mocked(submitPartnershipAction).mockResolvedValue({ ok: true, message: "Reçue." });
    const user = userEvent.setup();
    renderWithProviders(<PartnershipForm choices={fallbackChoices} />);

    await user.type(screen.getByRole("textbox", { name: /Organisation/ }), "Orange Guinée");
    await user.type(screen.getByRole("textbox", { name: /Nom complet/ }), "Fatou Sow");
    await user.type(screen.getByRole("textbox", { name: /Fonction/ }), "Responsable RSE");
    await user.type(screen.getByRole("textbox", { name: /Adresse e-mail/ }), "f@example.org");
    await choose(user, /Type de partenariat/, "Partenariat académique");
    await user.type(
      screen.getByRole("textbox", { name: /Votre message/ }),
      "Soutenir vos ateliers.",
    );
    await user.click(screen.getByRole("button", { name: "Envoyer la proposition" }));

    await waitFor(() =>
      expect(submitPartnershipAction).toHaveBeenCalledWith(
        "fr",
        expect.objectContaining({
          organization: "Orange Guinée",
          partnershipType: "Partenariat académique",
        }),
      ),
    );
  });
});

describe("page Contact", () => {
  it("lit le type de demande dans l'URL", () => {
    expect(parseContactRequest({ demande: "partenariat" })).toBe("partnership");
    expect(parseContactRequest({ demande: "autre" })).toBe("contact");
    expect(contactHref("partnership")).toBe("/contact?demande=partenariat");
    expect(contactHref("contact")).toBe("/contact");
  });

  it("montre l'onglet choisi et son formulaire", async () => {
    renderWithProviders(
      await ContactForms({ searchParams: Promise.resolve({ demande: "partenariat" }) }),
    );

    expect(screen.getByRole("link", { name: "Un partenariat" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Une question" })).toHaveAttribute(
      "href",
      "/fr/contact",
    );
    expect(screen.getByRole("button", { name: "Envoyer la proposition" })).toBeInTheDocument();
  });

  it("ouvre le formulaire de contact par défaut", async () => {
    renderWithProviders(await ContactForms({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("textbox", { name: /Nom complet/ })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /Organisation/ })).not.toBeInTheDocument();
  });

  it("affiche les coordonnées du site", async () => {
    renderWithProviders(await ContactDetailsLoader());
    expect(screen.getByRole("link", { name: mockSiteSettings.contactEmail })).toHaveAttribute(
      "href",
      `mailto:${mockSiteSettings.contactEmail}`,
    );
  });

  it("se passe du téléphone et de l'adresse absents", () => {
    renderWithProviders(
      <ContactDetails
        settings={{ ...mockSiteSettings, contactPhone: "+224 620 00 00 00", address: null }}
      />,
    );
    expect(screen.getByRole("link", { name: "+224 620 00 00 00" })).toHaveAttribute(
      "href",
      "tel:+224620000000",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("a un squelette pendant le chargement", () => {
    const { container } = renderWithProviders(<ContactFormsSkeleton />);
    expect(container.querySelector("[aria-hidden]")).toBeInTheDocument();
  });
});
