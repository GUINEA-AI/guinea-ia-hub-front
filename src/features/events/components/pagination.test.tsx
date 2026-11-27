import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Pagination } from "./pagination";

const hrefFor = (page: number) => `/evenements?page=${page}`;

describe("Pagination", () => {
  it("n'affiche rien s'il n'y a qu'une page", () => {
    renderWithProviders(<Pagination page={1} totalPages={1} hrefFor={hrefFor} />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("indique la page courante et mène aux pages voisines", () => {
    renderWithProviders(<Pagination page={2} totalPages={3} hrefFor={hrefFor} />);

    expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent(
      "Page 2 sur 3",
    );
    expect(screen.getByRole("link", { name: "Page précédente" })).toHaveAttribute(
      "href",
      "/fr/evenements?page=1",
    );
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/evenements?page=3",
    );
  });

  it("ne propose pas de page avant la première ni après la dernière", () => {
    const { rerender } = renderWithProviders(
      <Pagination page={1} totalPages={2} hrefFor={hrefFor} />,
    );
    expect(screen.queryByRole("link", { name: "Page précédente" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Page suivante" })).toBeVisible();

    rerender(<Pagination page={2} totalPages={2} hrefFor={hrefFor} />);
    expect(screen.getByRole("link", { name: "Page précédente" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Page suivante" })).not.toBeInTheDocument();
  });
});
