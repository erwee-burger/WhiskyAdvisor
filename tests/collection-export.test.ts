import { describe, expect, it } from "vitest";

import { toCsv, toExportRows, toShareText } from "@/lib/collection-export";
import type { CollectionViewItem } from "@/lib/types";

function makeEntry(overrides: {
  name: string;
  distilleryName?: string;
  brand?: string;
  abv?: number;
  ageStatement?: number;
  tags?: string[];
  rating?: 1 | 2 | 3;
  isFavorite?: boolean;
}): CollectionViewItem {
  return {
    item: {
      id: overrides.name,
      expressionId: overrides.name,
      status: "owned",
      fillState: "sealed",
      rating: overrides.rating,
      isFavorite: overrides.isFavorite,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z"
    },
    expression: {
      id: overrides.name,
      name: overrides.name,
      tags: overrides.tags ?? [],
      tastingNotes: [],
      brand: overrides.brand,
      distilleryName: overrides.distilleryName,
      abv: overrides.abv,
      ageStatement: overrides.ageStatement
    },
    images: []
  } as CollectionViewItem;
}

const entries = [
  makeEntry({ name: "Springbank 10", distilleryName: "Springbank", abv: 46, ageStatement: 10, rating: 2 }),
  makeEntry({ name: "Ardbeg Uigeadail", distilleryName: "Ardbeg", abv: 54.2, tags: ["nas"], rating: 3, isFavorite: true }),
  makeEntry({ name: "Mystery, \"Blend\"", brand: "Somebody" })
];

describe("toExportRows", () => {
  it("sorts by name and formats fields", () => {
    expect(toExportRows(entries)).toEqual([
      { name: "Ardbeg Uigeadail", distillery: "Ardbeg", age: "NAS", abv: "54.2%", rating: "★★★ ♥" },
      { name: "Mystery, \"Blend\"", distillery: "Somebody", age: "", abv: "", rating: "" },
      { name: "Springbank 10", distillery: "Springbank", age: "10 yo", abv: "46%", rating: "★★" }
    ]);
  });
});

describe("toCsv", () => {
  it("writes header, escapes cells and adds a BOM", () => {
    const csv = toCsv(toExportRows(entries));
    expect(csv.startsWith("﻿Whisky,Distillery,Age,ABV,Rating\r\n")).toBe(true);
    expect(csv).toContain('"Mystery, ""Blend""",Somebody,,,\r\n');
  });
});

describe("toShareText", () => {
  it("lists bottles with count and details", () => {
    const text = toShareText(toExportRows(entries));
    expect(text.split("\n")[0]).toBe("My whisky collection (3 bottles)");
    expect(text).toContain("• Ardbeg Uigeadail (Ardbeg · NAS · 54.2%) ★★★ ♥");
    expect(text).toContain("• Mystery, \"Blend\" (Somebody)");
  });
});
