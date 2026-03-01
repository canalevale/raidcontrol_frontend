"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useImportCyclists } from "@/hooks/use-admin-api";
import { Upload } from "lucide-react";

export function CsvImportDialog() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState("upsert");
  const fileRef = useRef<HTMLInputElement>(null);
  const importMutation = useImportCyclists();

  const handleImport = async () => {
    if (!file) return;
    try {
      await importMutation.mutateAsync({ file, mode });
    } catch {
      // error handled via mutation state
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFile(null);
    setMode("upsert");
    importMutation.reset();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : handleClose())}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="mr-2 h-4 w-4" />
          Importar CSV
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importar ciclistas desde CSV</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-[#1d2f79] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#1d2f79]/90"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Modo</label>
            <Select value={mode} onValueChange={setMode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upsert">
                  Actualizar existentes (upsert)
                </SelectItem>
                <SelectItem value="replace">
                  Reemplazar todo (replace)
                </SelectItem>
              </SelectContent>
            </Select>
            {mode === "replace" && (
              <p className="mt-1 text-xs text-[#ce1d1a] font-medium">
                Atencion: esto eliminara todos los ciclistas existentes antes de
                importar.
              </p>
            )}
          </div>

          {importMutation.isSuccess && importMutation.data && (
            <div className="rounded-md bg-green-50 p-3 text-sm">
              <p className="font-medium text-green-800">
                {importMutation.data.message}
              </p>
              <p className="text-green-700">
                Exitosos: {importMutation.data.success_count} / Fallidos:{" "}
                {importMutation.data.failed_count} / Total:{" "}
                {importMutation.data.total_processed}
              </p>
            </div>
          )}

          {importMutation.isError && (
            <p className="text-sm text-[#ce1d1a]">
              Error al importar. Verifica el formato del CSV.
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose}>
              Cerrar
            </Button>
            <Button
              onClick={handleImport}
              disabled={!file || importMutation.isPending}
              className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
            >
              {importMutation.isPending ? "Importando..." : "Importar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
