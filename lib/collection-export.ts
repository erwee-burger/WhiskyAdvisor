import type { CollectionViewItem } from "@/lib/types";

/** One flat row of a shareable collection export. */
export interface CollectionExportRow {
  name: string;
  distillery: string;
  age: string;
  abv: string;
  rating: string;
}

const EXPORT_HEADERS: Array<{ key: keyof CollectionExportRow; label: string }> = [
  { key: "name", label: "Whisky" },
  { key: "distillery", label: "Distillery" },
  { key: "age", label: "Age" },
  { key: "abv", label: "ABV" },
  { key: "rating", label: "Rating" }
];

function formatAge(ageStatement: number | undefined, tags: string[]): string {
  if (ageStatement !== undefined) return `${ageStatement} yo`;
  return tags.includes("nas") ? "NAS" : "";
}

function formatAbv(abv: number | undefined): string {
  return abv === undefined ? "" : `${Number(abv.toFixed(1))}%`;
}

function formatRating(rating: 1 | 2 | 3 | undefined, isFavorite: boolean | undefined): string {
  if (!rating) return "";
  return `${"★".repeat(rating)}${isFavorite ? " ♥" : ""}`;
}

export function toExportRows(entries: CollectionViewItem[]): CollectionExportRow[] {
  return [...entries]
    .sort((a, b) => a.expression.name.localeCompare(b.expression.name))
    .map(({ expression, item }) => ({
      name: expression.name,
      distillery: expression.distilleryName ?? expression.brand ?? "",
      age: formatAge(expression.ageStatement, expression.tags),
      abv: formatAbv(expression.abv),
      rating: formatRating(item.rating, item.isFavorite)
    }));
}

function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

const BOM = "\uFEFF";

/** CSV with a UTF-8 BOM so Excel renders the ★ characters correctly. */
export function toCsv(rows: CollectionExportRow[]): string {
  const lines = [
    EXPORT_HEADERS.map((h) => csvCell(h.label)).join(","),
    ...rows.map((row) => EXPORT_HEADERS.map((h) => csvCell(row[h.key])).join(","))
  ];
  return `${BOM}${lines.join("\r\n")}\r\n`;
}

/** Plain-text list suited to pasting into a chat or email. */
export function toShareText(rows: CollectionExportRow[]): string {
  const lines = rows.map((row) => {
    const details = [row.distillery, row.age, row.abv].filter(Boolean).join(" · ");
    const parts = [`• ${row.name}`];
    if (details) parts.push(`(${details})`);
    if (row.rating) parts.push(row.rating);
    return parts.join(" ");
  });
  return [`My whisky collection (${rows.length} bottles)`, "", ...lines].join("\n");
}
