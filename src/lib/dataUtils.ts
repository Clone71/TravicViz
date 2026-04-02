import Papa from "papaparse";

export interface DatasetColumn {
  name: string;
  type: "categorical" | "numerical" | "datetime";
  uniqueValues?: number;
  sampleValues?: string[];
}

export interface ParsedDataset {
  columns: DatasetColumn[];
  data: Record<string, string | number>[];
  rowCount: number;
  fileName: string;
}

function detectColumnType(values: string[]): DatasetColumn["type"] {
  const sample = values.filter((v) => v !== "" && v != null).slice(0, 100);
  if (sample.length === 0) return "categorical";

  // Check datetime
  const datePatterns = [/^\d{2}\/\d{2}\/\d{4}/, /^\d{4}-\d{2}-\d{2}/];
  const isDate = sample.every((v) =>
    datePatterns.some((p) => p.test(v.toString()))
  );
  if (isDate) return "datetime";

  // Check numerical
  const numericCount = sample.filter((v) => !isNaN(Number(v))).length;
  if (numericCount / sample.length > 0.8) return "numerical";

  return "categorical";
}

export function parseCSV(file: File): Promise<ParsedDataset> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rawData = results.data as Record<string, string>[];
        const headers = results.meta.fields || [];

        const columns: DatasetColumn[] = headers.map((name) => {
          const values = rawData.map((row) => row[name]);
          const type = detectColumnType(values);
          const unique = new Set(values.filter(Boolean));
          return {
            name,
            type,
            uniqueValues: unique.size,
            sampleValues: Array.from(unique).slice(0, 5),
          };
        });

        const data = rawData.map((row) => {
          const parsed: Record<string, string | number> = {};
          columns.forEach((col) => {
            const val = row[col.name];
            if (col.type === "numerical" && val !== "" && !isNaN(Number(val))) {
              parsed[col.name] = Number(val);
            } else {
              parsed[col.name] = val;
            }
          });
          return parsed;
        });

        resolve({
          columns,
          data,
          rowCount: data.length,
          fileName: file.name,
        });
      },
      error: (err) => reject(err),
    });
  });
}

export function getValueCounts(
  data: Record<string, string | number>[],
  column: string,
  limit = 15
): { name: string; count: number }[] {
  const counts: Record<string, number> = {};
  data.forEach((row) => {
    const val = String(row[column] ?? "Unknown");
    counts[val] = (counts[val] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getHistogramData(
  data: Record<string, string | number>[],
  column: string,
  bins = 20
): { range: string; count: number }[] {
  const values = data
    .map((row) => Number(row[column]))
    .filter((v) => !isNaN(v));
  if (values.length === 0) return [];

  let min = values[0];
  let max = values[0];
  for (let i = 1; i < values.length; i++) {
    if (values[i] < min) min = values[i];
    if (values[i] > max) max = values[i];
  }
  const binWidth = (max - min) / bins || 1;

  const histogram: { range: string; count: number }[] = [];
  for (let i = 0; i < bins; i++) {
    const lo = min + i * binWidth;
    const hi = lo + binWidth;
    const count = values.filter(
      (v) => v >= lo && (i === bins - 1 ? v <= hi : v < hi)
    ).length;
    histogram.push({
      range: `${lo.toFixed(1)}`,
      count,
    });
  }
  return histogram;
}

export function getTrendData(
  data: Record<string, string | number>[],
  dateColumn: string,
  groupBy: "day" | "month" | "year" = "month"
): { period: string; count: number }[] {
  const counts: Record<string, number> = {};
  data.forEach((row) => {
    const dateStr = String(row[dateColumn]);
    let key = dateStr;
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        if (groupBy === "day") key = d.toISOString().split("T")[0];
        else if (groupBy === "month")
          key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        else key = String(d.getFullYear());
      }
    } catch {
      /* keep original */
    }
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([period, count]) => ({ period, count }))
    .sort((a, b) => a.period.localeCompare(b.period));
}

export const CHART_COLORS = [
  "hsl(215, 90%, 52%)",
  "hsl(160, 70%, 42%)",
  "hsl(35, 92%, 55%)",
  "hsl(280, 65%, 58%)",
  "hsl(0, 72%, 55%)",
  "hsl(190, 80%, 45%)",
  "hsl(45, 95%, 50%)",
  "hsl(320, 70%, 55%)",
];
