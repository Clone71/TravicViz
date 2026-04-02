import React from "react";
import { Database, Rows3, Columns3, Hash, Type, Calendar } from "lucide-react";
import type { ParsedDataset } from "@/lib/dataUtils";

interface DatasetInfoProps {
  dataset: ParsedDataset;
}

const typeIcon = {
  numerical: <Hash className="w-3.5 h-3.5" />,
  categorical: <Type className="w-3.5 h-3.5" />,
  datetime: <Calendar className="w-3.5 h-3.5" />,
};

const typeLabel = {
  numerical: "Numerik",
  categorical: "Kategori",
  datetime: "Tanggal",
};

const DatasetInfo: React.FC<DatasetInfoProps> = ({ dataset }) => {
  return (
    <div className="glass-card rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Database className="w-5 h-5 text-primary" />
        <h2 className="font-semibold text-foreground">Info Dataset</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-1">
            <Rows3 className="w-3.5 h-3.5" /> Baris
          </div>
          <p className="font-bold text-lg text-foreground">
            {dataset.rowCount.toLocaleString()}
          </p>
        </div>
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-1">
            <Columns3 className="w-3.5 h-3.5" /> Kolom
          </div>
          <p className="font-bold text-lg text-foreground">
            {dataset.columns.length}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
        {dataset.columns.map((col) => (
          <div
            key={col.name}
            className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted/50 transition-colors"
          >
            <span className="text-sm text-foreground truncate mr-2 font-mono">
              {col.name}
            </span>
            <span
              className={`
                text-xs px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0
                ${col.type === "numerical" ? "bg-primary/10 text-primary" : ""}
                ${col.type === "categorical" ? "bg-accent/10 text-accent" : ""}
                ${col.type === "datetime" ? "bg-destructive/10 text-destructive" : ""}
              `}
            >
              {typeIcon[col.type]}
              {typeLabel[col.type]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DatasetInfo;
