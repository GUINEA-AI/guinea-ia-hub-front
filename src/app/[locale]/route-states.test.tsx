import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import PublicError from "./(public)/error";
import Loading from "./(public)/loading";
import AdminSpaceError from "./admin/(espace)/error";
import ArticleNotFound from "./admin/(espace)/actualites/[id]/not-found";
import MembershipNotFound from "./admin/(espace)/adhesions/[id]/not-found";
import MessageNotFound from "./admin/(espace)/messages/[id]/not-found";
import EventNotFound from "./admin/(espace)/evenements/[id]/not-found";
import AdminLoading from "./admin/(espace)/loading";
import AdminRootError from "./admin/error";
import NotFound from "./not-found";

describe("Loading", () => {
  it("annonce le chargement et masque les squelettes", () => {
    const { container } = renderWithProviders(<Loading />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(container.querySelectorAll("[aria-hidden=true] [data-slot=skeleton]")).toHaveLength(6);
  });
});

describe("AdminLoading", () => {
  it("annonce le chargement avec le squelette d'un tableau", () => {
    const { container } = renderWithProviders(<AdminLoading />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(container.querySelectorAll("[aria-hidden=true] [data-slot=skeleton]")).toHaveLength(7);
  });
});

describe.each([
  ["PublicError", PublicError],
  ["AdminSpaceError", AdminSpaceError],
  ["AdminRootError", AdminRootError],
])("%s", (_name, ErrorPage) => {
  it("journalise l'erreur et propose de réessayer", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const retry = vi.fn();
    const error = new Error("API injoignable");
    renderWithProviders(<ErrorPage error={error} retry={retry} />);

    expect(screen.getByText("Une erreur est survenue")).toBeVisible();
    expect(consoleError).toHaveBeenCalledWith(error);

    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(retry).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });
});

describe("NotFound", () => {
  it("garde l'habillage du site et renvoie vers l'accueil", () => {
    renderWithProviders(<NotFound />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Page introuvable" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Retour à l'accueil" })).toHaveAttribute("href", "/fr");
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});

describe("EventNotFound", () => {
  it("reste dans le back-office et renvoie vers la liste", () => {
    renderWithProviders(<EventNotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Événement introuvable." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Tous les événements" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements",
    );
  });
});

describe("ArticleNotFound", () => {
  it("reste dans le back-office et renvoie vers la liste", () => {
    renderWithProviders(<ArticleNotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Article introuvable." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Tous les articles" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites",
    );
  });
});

describe("MembershipNotFound", () => {
  it("reste dans le back-office et renvoie vers la liste", () => {
    renderWithProviders(<MembershipNotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Demande introuvable." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Toutes les demandes" })).toHaveAttribute(
      "href",
      "/fr/admin/adhesions",
    );
  });
});

describe("MessageNotFound", () => {
  it("reste dans le back-office et renvoie vers la liste", () => {
    renderWithProviders(<MessageNotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "Message introuvable." })).toBeVisible();
    expect(screen.getByRole("link", { name: "Tous les messages" })).toHaveAttribute(
      "href",
      "/fr/admin/messages",
    );
  });
});
