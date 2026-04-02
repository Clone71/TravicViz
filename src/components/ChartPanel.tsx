import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { BarChart3, PieChart as PieIcon, TrendingUp, Activity } from "lucide-react";
import type { ParsedDataset, DatasetColumn } from "@/lib/dataUtils";
import {
  getValueCounts,
  getHistogramData,
  getTrendData,
  CHART_COLORS,
} from "@/lib/dataUtils";

type ChartType = "bar" | "pie" | "histogram" | "trend";

interface ChartPanelProps {
  dataset: ParsedDataset;
}

const chartTypeOptions: { value: ChartType; label: string; icon: React.ReactNode }[] = [
  { value: "bar", label: "Bar Chart", icon: <BarChart3 className="w-4 h-4" /> },
  { value: "pie", label: "Pie Chart", icon: <PieIcon className="w-4 h-4" /> },
  { value: "histogram", label: "Histogram", icon: <Activity className="w-4 h-4" /> },
  { value: "trend", label: "Tren Waktu", icon: <TrendingUp className="w-4 h-4" /> },
];

const ChartPanel: React.FC<ChartPanelProps> = ({ dataset }) => {
  const categoricalCols = dataset.columns.filter((c) => c.type === "categorical");
  const numericalCols = dataset.columns.filter((c) => c.type === "numerical");
  const dateCols = dataset.columns.filter((c) => c.type === "datetime");

  const [chartType, setChartType] = useState<ChartType>("bar");
  const [selectedCol, setSelectedCol] = useState<string>(
    categoricalCols[0]?.name || numericalCols[0]?.name || dataset.columns[0]?.name || ""
  );
  const [trendGroup, setTrendGroup] = useState<"day" | "month" | "year">("month");

  const availableColumns = useMemo((): DatasetColumn[] => {
    if (chartType === "bar" || chartType === "pie") return categoricalCols;
    if (chartType === "histogram") return numericalCols;
    if (chartType === "trend") return dateCols;
    return dataset.columns;
  }, [chartType, categoricalCols, numericalCols, dateCols, dataset.columns]);

  // Auto-select first available column when chart type changes
  React.useEffect(() => {
    if (availableColumns.length > 0 && !availableColumns.find((c) => c.name === selectedCol)) {
      setSelectedCol(availableColumns[0].name);
    }
  }, [availableColumns, selectedCol]);

  const chartData = useMemo(() => {
    if (!selectedCol) return [];
    if (chartType === "bar" || chartType === "pie")
      return getValueCounts(dataset.data, selectedCol);
    if (chartType === "histogram")
      return getHistogramData(dataset.data, selectedCol);
    if (chartType === "trend")
      return getTrendData(dataset.data, selectedCol, trendGroup);
    return [];
  }, [chartType, selectedCol, dataset.data, trendGroup]);

  const interpretation = useMemo(() => {
    if (chartData.length === 0) return "";
    if (chartType === "bar" || chartType === "pie") {
      const top = (chartData as { name: string; count: number }[])[0];
      const total = (chartData as { name: string; count: number }[]).reduce((s, d) => s + d.count, 0);
      const pct = ((top.count / total) * 100).toFixed(1);
      return `"${top.name}" mendominasi dengan ${top.count.toLocaleString()} kejadian (${pct}% dari total).`;
    }
    if (chartType === "histogram") {
      const sorted = [...(chartData as { range: string; count: number }[])].sort((a, b) => b.count - a.count);
      return `Puncak distribusi berada di kisaran ${sorted[0].range} dengan ${sorted[0].count.toLocaleString()} kejadian.`;
    }
    if (chartType === "trend") {
      const d = chartData as { period: string; count: number }[];
      const maxP = d.reduce((m, c) => (c.count > m.count ? c : m), d[0]);
      return `Periode tertinggi: ${maxP.period} dengan ${maxP.count.toLocaleString()} kecelakaan.`;
    }
    return "";
  }, [chartData, chartType]);

  return (
    <div className="glass-card rounded-xl p-5 space-y-5">
      {/* Chart type selector */}
      <div className="flex flex-wrap gap-2">
        {chartTypeOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setChartType(opt.value)}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${
                chartType === opt.value
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted"
              }
            `}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>

      {/* Column selector */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-muted-foreground">Variabel:</label>
        <select
          value={selectedCol}
          onChange={(e) => setSelectedCol(e.target.value)}
          className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {availableColumns.map((col) => (
            <option key={col.name} value={col.name}>
              {col.name}
            </option>
          ))}
        </select>
        {chartType === "trend" && (
          <select
            value={trendGroup}
            onChange={(e) => setTrendGroup(e.target.value as "day" | "month" | "year")}
            className="bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="day">Per Hari</option>
            <option value="month">Per Bulan</option>
            <option value="year">Per Tahun</option>
          </select>
        )}
      </div>

      {availableColumns.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Tidak ada kolom yang sesuai untuk jenis chart ini.
        </div>
      ) : (
        <>
          {/* Chart */}
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "bar" ? (
                <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 60, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    angle={-35}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              ) : chartType === "pie" ? (
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={140}
                    innerRadius={60}
                    paddingAngle={2}
                    label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(0)}%)`
                    }
                    labelLine={{ stroke: "hsl(var(--muted-foreground))" }}
                  >
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend />
                </PieChart>
              ) : chartType === "histogram" ? (
                <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="range"
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(215, 90%, 52%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="period"
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(215, 90%, 52%)"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "hsl(215, 90%, 52%)" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Interpretation */}
          {interpretation && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <p className="text-sm font-medium text-primary mb-1">💡 Interpretasi</p>
              <p className="text-sm text-foreground">{interpretation}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChartPanel;
