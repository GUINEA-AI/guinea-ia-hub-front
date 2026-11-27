import { describe, expect, it } from "vitest";
import { paginate } from "./paginate";

const letters = ["a", "b", "c", "d", "e"];

describe("paginate", () => {
  it("renvoie la page demandée et le total", () => {
    expect(paginate(letters, 2, 2)).toEqual({ items: ["c", "d"], page: 2, pageSize: 2, total: 5 });
  });

  it("renvoie une dernière page incomplète, puis vide au-delà", () => {
    expect(paginate(letters, 3, 2).items).toEqual(["e"]);
    expect(paginate(letters, 4, 2).items).toEqual([]);
  });

  it("prend la première page de 10 par défaut", () => {
    expect(paginate(letters)).toMatchObject({ page: 1, pageSize: 10, items: letters });
  });

  it.each([
    [0, 10],
    [1, 0],
    [1.5, 10],
  ])("refuse page %s, pageSize %s", (page, pageSize) => {
    expect(() => paginate(letters, page, pageSize)).toThrow(RangeError);
  });
});
