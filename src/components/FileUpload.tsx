import React, { useCallback, useState } from "react";
import { Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import { parseCSV, type ParsedDataset } from "@/lib/dataUtils";

interface FileUploadProps {
  onDataLoaded: (dataset: ParsedDataset) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".csv")) {
        setError("Hanya file CSV yang didukung.");
        return;
      }
      setError(null);
      setIsLoading(true);
      try {
        const dataset = await parseCSV(file);
        onDataLoaded(dataset);
      } catch {
        setError("Gagal membaca file. Pastikan format CSV valid.");
      } finally {
        setIsLoading(false);
      }
    },
    [onDataLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="text-center mb-8">
        <img
          src="/logo.png"
          alt="TrafficViz logo"
          className="mx-auto mb-4 h-20 w-20 rounded-2xl object-contain shadow-lg shadow-primary/10"
        />
        <h1 className="text-4xl md:text-5xl font-bold mb-3">
          <span className="gradient-text">TrafficViz</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Visualisasi Data Kecelakaan Lalu Lintas — Upload dataset CSV untuk
          menganalisis tren dan pola kecelakaan
        </p>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          relative cursor-pointer w-full max-w-lg p-12 rounded-2xl border-2 border-dashed transition-all duration-300
          flex flex-col items-center gap-4 text-center
          ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
          }
          ${isLoading ? "pointer-events-none opacity-60" : ""}
        `}
      >
        <input
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="hidden"
        />
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          {isLoading ? (
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className="w-8 h-8 text-primary" />
          )}
        </div>
        <div>
          <p className="font-semibold text-foreground">
            {isLoading ? "Memproses data..." : "Drop file CSV di sini"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            atau klik untuk memilih file
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileSpreadsheet className="w-4 h-4" />
          <span>Mendukung file .csv</span>
        </div>
      </label>

      {error && (
        <div className="mt-4 flex items-center gap-2 text-destructive text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
