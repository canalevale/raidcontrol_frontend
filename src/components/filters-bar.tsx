"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFilters } from "@/hooks/use-api";
import { Search, SlidersHorizontal } from "lucide-react";

interface FiltersBarProps {
  checkpointId: string;
  category: string;
  distanceLabel: string;
  genero: string;
  search: string;
  onCheckpointChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onDistanceLabelChange: (value: string) => void;
  onGeneroChange: (value: string) => void;
  onSearchChange: (value: string) => void;
}

export function FiltersBar({
  checkpointId,
  category,
  distanceLabel,
  genero,
  search,
  onCheckpointChange,
  onCategoryChange,
  onDistanceLabelChange,
  onGeneroChange,
  onSearchChange,
}: FiltersBarProps) {
  const { data: filters } = useFilters();

  return (
    <div className="rounded-2xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        <div className="flex items-center gap-2 text-slate-400 sm:mr-1">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wider hidden sm:inline">Filtros</span>
        </div>

        <Select value={checkpointId} onValueChange={onCheckpointChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Checkpoint" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los checkpoints</SelectItem>
            {filters?.checkpoints.map((cp) => (
              <SelectItem key={cp.checkpoint_id} value={cp.checkpoint_id}>
                {cp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={category} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {filters?.categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={distanceLabel} onValueChange={onDistanceLabelChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Circuito" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los circuitos</SelectItem>
            {filters?.distances.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {filters?.genders && filters.genders.length > 0 && (
          <Select value={genero} onValueChange={onGeneroChange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Género" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los géneros</SelectItem>
              {filters.genders.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o número..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
    </div>
  );
}
