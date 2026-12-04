import { describe, expect, it } from "vitest";
import { paginasVisiveis } from "./usePaginacao";

describe("paginasVisiveis", () => {
    it("mostra todas quando são poucas", () => {
        expect(paginasVisiveis(1, 3)).toEqual([1, 2, 3]);
    });

    it("troca as páginas distantes por reticências", () => {
        expect(paginasVisiveis(5, 10)).toEqual([1, "…", 4, 5, 6, "…", 10]);
    });

    it("no começo e no fim só há reticências de um lado", () => {
        expect(paginasVisiveis(1, 10)).toEqual([1, 2, "…", 10]);
        expect(paginasVisiveis(10, 10)).toEqual([1, "…", 9, 10]);
    });
});
