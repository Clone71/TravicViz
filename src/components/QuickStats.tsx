import React, { useMemo } from "react";
import { Flame, Clock, CloudRain, AlertTriangle } from "lucide-react";
import type { ParsedDataset } from "@/lib/dataUtils";
import { getValueCounts } from "@/lib/dataUtils";

interface QuickStatsProps {
  dataset: ParsedDataset;
}

const QuickStats: React.FC<QuickStatsProps> = ({ dataset }) => {
  const stats = useMemo(() => {
    const result: { label: string; value: string; sub: string; icon: React.ReactNode; color: string }[] = [];

    result.push({
      label: "Total Kecelakaan",
      value: dataset.rowCount.toLocaleString(),
      sub: dataset.fileName,
      icon: <AlertTriangle className="w-5 h-5" />,
      color: "text-destructive",
    });

    // Peak hour
    const hourCol = dataset.columns.find((c) => c.name.toLowerCase().includes("hour"));
    if (hourCol) {
      const hours = getValueCounts(dataset.data, hourCol.name, 1);
      if (hours.length > 0) {
        result.push({
          label: "Jam Puncak",
          value: `${hours[0].name}:00`,
          sub: `${hours[0].count.toLocaleString()} kejadian`,
          icon: <Clock className="w-5 h-5" />,
          color: "text-primary",
        });
      }
    }

    // Top weather
    const weatherCol = dataset.columns.find((c) => c.name.toLowerCase().includes("weather"));
    if (weatherCol) {
      const weathers = getValueCounts(dataset.data, weatherCol.name, 1);
      if (weathers.length > 0) {
        result.push({
          label: "Cuaca Terbanyak",
          value: weathers[0].name,
          sub: `${weathers[0].count.toLocaleString()} kejadian`,
          icon: <CloudRain className="w-5 h-5" />,
          color: "text-accent",
        });
      }
    }

    // Most severe
    const sevCol = dataset.columns.find((c) => c.name.toLowerCase().includes("severe") || c.name.toLowerCase().includes("injury"));
    if (sevCol) {
      const sevs = getValueCounts(dataset.data, sevCol.name, 1);
      if (sevs.length > 0) {
        result.push({
          label: "Cedera Terbanyak",
          value: sevs[0].name,
          sub: `${sevs[0].count.toLocaleString()} kejadian`,
          icon: <Flame className="w-5 h-5" />,
          color: "text-destructive",
        });
      }
    }

    return result;
  }, [dataset]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="glass-card rounded-xl p-4">
          <div className={`${stat.color} mb-2`}>{stat.icon}</div>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
          <p className="text-lg font-bold text-foreground truncate">{stat.value}</p>
          <p className="text-xs text-muted-foreground truncate">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
};

export default QuickStats;
