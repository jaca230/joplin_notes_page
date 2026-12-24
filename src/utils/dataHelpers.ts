const ensureTrailingSlash = (value: string) =>
  value.endsWith("/") ? value : `${value}/`;

export const withBasePath = (path: string) => {
  const base = ensureTrailingSlash(import.meta.env.BASE_URL ?? "/");
  const sanitized = path.replace(/^\/+/, "");
  return `${base}${sanitized}`;
};

export const buildCsv = (
  headers: string[],
  rows: (string | number | undefined)[][],
) => {
  const lines = [headers, ...rows]
    .map((cells) =>
      cells
        .map((cell) => {
          const safe = cell ?? "";
          const needsQuotes = /[",\n]/.test(String(safe));
          const escaped = String(safe).replace(/"/g, '""');
          return needsQuotes ? `"${escaped}"` : escaped;
        })
        .join(","),
    )
    .join("\n");

  return lines;
};

export const triggerCsvDownload = (filename: string, csvContent: string) => {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
