import React, { useState } from "react";
import FileUpload from "@/components/FileUpload";
import DatasetInfo from "@/components/DatasetInfo";
import ChartPanel from "@/components/ChartPanel";
import QuickStats from "@/components/QuickStats";
import type { ParsedDataset } from "@/lib/dataUtils";
import { RotateCcw } from "lucide-react";

const Index = () => {
  const [dataset, setDataset] = useState<ParsedDataset | null>(null);

  if (!dataset) {
    return (
      <div className="min-h-screen bg-background">
        <FileUpload onDataLoaded={setDataset} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="TrafficViz logo"
              className="h-8 w-8 rounded-md object-contain"
            />
            <h1 className="text-xl font-bold">
              <span className="gradient-text">TrafficViz</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground font-mono">
              {dataset.fileName}
            </span>
            <button
              onClick={() => setDataset(null)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-muted/50 text-muted-foreground hover:bg-muted transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ganti Dataset
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container max-w-7xl mx-auto px-4 py-6 space-y-6">
        <QuickStats dataset={dataset} />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <DatasetInfo dataset={dataset} />
          </div>
          <div className="lg:col-span-3">
            <ChartPanel dataset={dataset} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
